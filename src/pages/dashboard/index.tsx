import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ChartLine, Trophy, ClipboardList, MapPin, Phone, CircleCheck, Calendar } from 'lucide-react-taro'
import { getSettings, getDaysRemaining, getTodayStr, getCurrentMonthStr, getVisibleCustomers, type Customer } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'
import QuickEntryFab from '@/components/quick-entry-fab'

export default function Dashboard() {
  const [rankType, setRankType] = useState<'month' | 'total'>('month')
  const settings = getSettings()
  const today = getTodayStr()
  const currentMonth = getCurrentMonthStr()

  // 按权限过滤可见客户
  const visibleCustomers = getVisibleCustomers()

  // 今日已送桶数 / 总余量 / 急需关注
  let todayDelivered = 0
  let totalRemaining = 0
  let urgentCount = 0
  const monthlyConsumption: Record<number, number> = {}
  visibleCustomers.forEach(c => {
    if (c.deliveryHistory) {
      c.deliveryHistory.forEach(h => {
        if (h.date.startsWith(today)) todayDelivered += h.actualBottles
        if (h.date.startsWith(currentMonth)) {
          if (!monthlyConsumption[c.id]) monthlyConsumption[c.id] = 0
          monthlyConsumption[c.id] += h.actualBottles
        }
      })
    }
    totalRemaining += c.balance
    if (c.balance <= settings.urgentBalance) urgentCount++
  })

  // 待办任务分组
  const urgentTasks: (Customer & { daysRemaining: number; status: string })[] = []
  const warningTasks: (Customer & { daysRemaining: number; status: string })[] = []
  const upcomingTasks: (Customer & { daysRemaining: number; status: string })[] = []
  visibleCustomers.forEach(c => {
    const daysRemaining = getDaysRemaining(c)
    if (daysRemaining <= 0) urgentTasks.push({ ...c, daysRemaining, status: 'urgent' })
    else if (daysRemaining <= 2) warningTasks.push({ ...c, daysRemaining, status: 'warning' })
    else if (daysRemaining <= 7) upcomingTasks.push({ ...c, daysRemaining, status: 'upcoming' })
  })
  urgentTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)
  warningTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)
  upcomingTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)
  const allTasks = [...urgentTasks, ...warningTasks]

  // 购水排行榜
  let rankData: (Customer & { rankValue: number })[] = []
  if (rankType === 'month') {
    rankData = visibleCustomers
      .map(c => ({ ...c, rankValue: monthlyConsumption[c.id] || 0 }))
      .filter(c => c.rankValue > 0)
      .sort((a, b) => b.rankValue - a.rankValue)
  } else {
    rankData = visibleCustomers
      .map(c => ({ ...c, rankValue: c.totalBottles }))
      .sort((a, b) => b.rankValue - a.rankValue)
  }
  const topCustomers = rankData.slice(0, 3)

  const rankNumColor = (i: number) => {
    if (i === 0) return '#FFD700'
    if (i === 1) return '#C0C0C0'
    if (i === 2) return '#CD7F32'
    return '#f0f0f0'
  }

  const goDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/customer-detail/index?id=${id}` })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <Text className="block text-lg font-bold text-center">工作台</Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 今日运营概览 */}
        <View className="rounded-xl p-5 mb-4" style={{ background: 'linear-gradient(135deg, #1890FF 0%, #36cfc9 100%)' }}>
          <View className="flex items-center gap-2 mb-3">
            <ChartLine size={14} color="#fff" />
            <Text className="text-sm text-white">今日运营概览</Text>
          </View>
          <View className="flex justify-around text-center">
            <View className="flex-1">
              <Text className="block text-2xl font-extrabold text-white">{todayDelivered}</Text>
              <Text className="block text-xs text-white opacity-90 mt-1">今日已送 (桶)</Text>
            </View>
            <View className="flex-1">
              <Text className="block text-2xl font-extrabold text-white">{totalRemaining}</Text>
              <Text className="block text-xs text-white opacity-90 mt-1">客户总余量</Text>
            </View>
            <View className="flex-1">
              <Text className="block text-2xl font-extrabold text-white">{urgentCount}</Text>
              <Text className="block text-xs text-white opacity-90 mt-1">急需关注</Text>
            </View>
          </View>
        </View>

        {/* 汇总卡片 */}
        <View className="flex gap-3 mb-4">
          <View className="flex-1 bg-white rounded-xl pt-1 overflow-hidden text-center">
            <View className="h-1 bg-red-500" />
            <View className="py-4">
              <Text className="block text-2xl font-extrabold text-gray-800">{urgentTasks.length}</Text>
              <Text className="block text-xs text-gray-500 mt-1">紧急断水</Text>
            </View>
          </View>
          <View className="flex-1 bg-white rounded-xl pt-1 overflow-hidden text-center">
            <View className="h-1 bg-amber-400" />
            <View className="py-4">
              <Text className="block text-2xl font-extrabold text-gray-800">{warningTasks.length}</Text>
              <Text className="block text-xs text-gray-500 mt-1">建议今日送</Text>
            </View>
          </View>
          <View className="flex-1 bg-white rounded-xl pt-1 overflow-hidden text-center">
            <View className="h-1 bg-blue-500" />
            <View className="py-4">
              <Text className="block text-2xl font-extrabold text-gray-800">{upcomingTasks.length}</Text>
              <Text className="block text-xs text-gray-500 mt-1">近期到期</Text>
            </View>
          </View>
        </View>

        {/* 购水排行榜 */}
        <View className="flex items-center justify-between mb-3 mt-4">
          <View className="flex items-center gap-2">
            <Trophy size={16} color="#1890FF" />
            <Text className="text-base font-bold">购水排行榜</Text>
          </View>
          <View className="flex bg-gray-100 rounded-md p-1">
            <View
              className={`px-3 py-1 rounded text-xs ${rankType === 'month' ? 'bg-white text-blue-500 font-bold shadow-sm' : 'text-gray-500'}`}
              onClick={() => setRankType('month')}
            >
              <Text className={`text-xs ${rankType === 'month' ? 'text-blue-500 font-bold' : 'text-gray-500'}`}>本月</Text>
            </View>
            <View
              className={`px-3 py-1 rounded text-xs ${rankType === 'total' ? 'bg-white text-blue-500 font-bold shadow-sm' : 'text-gray-500'}`}
              onClick={() => setRankType('total')}
            >
              <Text className={`text-xs ${rankType === 'total' ? 'text-blue-500 font-bold' : 'text-gray-500'}`}>累计</Text>
            </View>
          </View>
        </View>

        {topCustomers.length === 0 ? (
          <View className="bg-white rounded-xl py-5 text-center">
            <Text className="text-sm text-gray-400">暂无数据</Text>
          </View>
        ) : (
          <View className="bg-white rounded-xl px-3">
            {topCustomers.map((c, index) => {
              const unit = rankType === 'month' ? '桶 (本月)' : '桶 (累计)'
              return (
                <View key={c.id} className="flex items-center py-3 border-b border-gray-50 last:border-0" onClick={() => goDetail(c.id)}>
                  <View className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3" style={{ backgroundColor: rankNumColor(index), color: index <= 2 ? '#fff' : '#666' }}>
                    <Text className={`text-xs font-bold ${index <= 2 ? 'text-white' : 'text-gray-600'}`}>{index + 1}</Text>
                  </View>
                  <Text className="flex-1 text-sm font-medium">{c.name} <Text className="text-xs text-gray-400 font-normal"> {c.community}</Text></Text>
                  <Text className="text-sm font-bold text-blue-500">{c.rankValue} <Text className="text-xs text-gray-400 font-normal">{unit}</Text></Text>
                </View>
              )
            })}
          </View>
        )}

        {/* 今日待办 */}
        <View className="flex items-center gap-2 mt-5 mb-3">
          <ClipboardList size={16} color="#1890FF" />
          <Text className="text-base font-bold">今日待办 ({allTasks.length})</Text>
        </View>

        {allTasks.length === 0 ? (
          <View className="bg-white rounded-xl py-8 text-center">
            <CircleCheck size={40} color="#52C41A" className="mx-auto mb-2" />
            <Text className="block text-sm text-gray-400">太棒了！今天暂无紧急配送任务</Text>
          </View>
        ) : (
          <View>
            {allTasks.map(c => {
              const isUrgent = c.status === 'urgent'
              return (
                <View
                  key={c.id}
                  className={`bg-white rounded-lg p-3 mb-2 flex items-center justify-between ${isUrgent ? 'border-l-4 border-red-500 bg-red-50' : 'border-l-4 border-amber-400 bg-amber-50'}`}
                  onClick={() => goDetail(c.id)}
                >
                  <View className="flex-1 min-w-0 mr-2">
                    <View className="flex items-center gap-2 mb-1">
                      <Text className="text-sm font-bold">{c.name}</Text>
                      <View className={`px-2 py-1 rounded text-xs font-bold ${isUrgent ? 'bg-red-200 text-red-700' : 'bg-amber-200 text-amber-700'}`}>
                        <Text className={`text-xs font-bold ${isUrgent ? 'text-red-700' : 'text-amber-700'}`}>{isUrgent ? '紧急' : '建议'}</Text>
                      </View>
                    </View>
                    <View className="flex items-center mt-1">
                      <MapPin size={10} color="#888" className="mr-1 flex-shrink-0" />
                      <Text className="flex-1 text-xs text-gray-500">
                        {c.community} · 剩 {c.balance} 桶 (约 {Math.round(c.daysRemaining)} 天)
                        {c.deliveryPref ? <Text className="text-amber-700"> · {c.deliveryPref}</Text> : null}
                      </Text>
                    </View>
                  </View>
                  <View className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0" onClick={(e) => { e.stopPropagation(); Taro.makePhoneCall({ phoneNumber: c.phone }) }}>
                    <Phone size={14} color="#1890FF" />
                  </View>
                </View>
              )
            })}
          </View>
        )}

        {/* 近期到期提醒 */}
        {upcomingTasks.length > 0 && (
          <View>
            <View className="flex items-center gap-2 mt-5 mb-3">
              <Calendar size={16} color="#1890FF" />
              <Text className="text-base font-bold text-blue-500">近期到期提醒 (3-7天)</Text>
            </View>
            <View>
              {upcomingTasks.slice(0, 3).map(c => (
                <View
                  key={c.id}
                  className="bg-white rounded-lg p-3 mb-2 flex items-center justify-between border-l-4 border-blue-500 bg-blue-50"
                  onClick={() => goDetail(c.id)}
                >
                  <View className="flex-1 min-w-0 mr-2">
                    <Text className="block text-sm font-bold">{c.name}</Text>
                    <Text className="block text-xs text-gray-500 mt-1">预计 {Math.round(c.daysRemaining)} 天后喝完 · 剩 {c.balance} 桶</Text>
                  </View>
                  <View className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0" onClick={(e) => { e.stopPropagation(); Taro.makePhoneCall({ phoneNumber: c.phone }) }}>
                    <Phone size={14} color="#1890FF" />
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
        <View className="h-8" />
      </ScrollView>

      <QuickEntryFab />
    </View>
  )
}
