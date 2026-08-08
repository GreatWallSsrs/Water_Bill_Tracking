import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ChartBar, CircleAlert, Phone, Clock, Trophy, CircleCheck } from 'lucide-react-taro'
import { getCustomers, getSettings, getDaysRemaining, getTodayStr, getCurrentMonthStr } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function Dashboard() {
  const [rankTab, setRankTab] = useState<'month' | 'total'>('month')
  const customers = getCustomers()
  const settings = getSettings()
  const today = getTodayStr()
  const currentMonth = getCurrentMonthStr()

  // 计算统计数据
  const todayDelivered = customers.filter(c => {
    return c.deliveryHistory.some(h => h.date.startsWith(today))
  }).length

  const totalBalance = customers.reduce((sum, c) => sum + c.balance, 0)
  const urgentCount = customers.filter(c => {
    const days = getDaysRemaining(c)
    return days <= settings.criticalDays
  }).length

  // 紧急断水
  const urgentCustomers = customers.filter(c => c.balance <= settings.urgentBalance).sort((a, b) => a.balance - b.balance)

  // 建议今日送
  const suggestToday = customers.filter(c => {
    const days = getDaysRemaining(c)
    return days <= settings.warningDays && c.balance > settings.urgentBalance
  }).sort((a, b) => getDaysRemaining(a) - getDaysRemaining(b))

  // 购水排行
  const monthRanking = customers
    .map(c => {
      const monthBottles = c.deliveryHistory
        .filter(h => h.date.startsWith(currentMonth))
        .reduce((sum, h) => sum + h.actualBottles, 0)
      return { ...c, monthBottles }
    })
    .filter(c => c.monthBottles > 0)
    .sort((a, b) => b.monthBottles - a.monthBottles)
    .slice(0, 5)

  const totalRanking = [...customers]
    .sort((a, b) => b.totalBottles - a.totalBottles)
    .slice(0, 5)

  const ranking = rankTab === 'month' ? monthRanking : totalRanking
  const rankingValue = (c: { totalBottles: number; monthBottles?: number }) => rankTab === 'month' ? (c.monthBottles || 0) : c.totalBottles

  // 今日待办
  const todoList = customers
    .map(c => ({ ...c, daysRemaining: getDaysRemaining(c) }))
    .filter(c => c.daysRemaining <= settings.warningDays)
    .sort((a, b) => a.daysRemaining - b.daysRemaining)
    .slice(0, 8)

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
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <View className="flex items-center gap-2 mb-3">
            <ChartBar size={16} color="#1890FF" />
            <Text className="text-sm font-bold">今日运营概览</Text>
          </View>
          <View className="flex gap-3">
            <View className="flex-1 bg-blue-50 rounded-lg p-3 text-center">
              <Text className="block text-2xl font-extrabold text-blue-500">{todayDelivered}</Text>
              <Text className="text-xs text-gray-500">今日已送</Text>
            </View>
            <View className="flex-1 bg-green-50 rounded-lg p-3 text-center">
              <Text className="block text-2xl font-extrabold text-blue-500">{totalBalance}</Text>
              <Text className="text-xs text-gray-500">总余量</Text>
            </View>
            <View className="flex-1 bg-red-50 rounded-lg p-3 text-center">
              <Text className="block text-2xl font-extrabold text-red-500">{urgentCount}</Text>
              <Text className="text-xs text-gray-500">急需关注</Text>
            </View>
          </View>
        </View>

        {/* 紧急断水 */}
        {urgentCustomers.length > 0 && (
          <View className="bg-white rounded-xl p-4 shadow-sm mb-4 border-l-4 border-red-500">
            <View className="flex items-center gap-2 mb-2">
              <CircleAlert size={16} color="#F5222D" />
              <Text className="text-sm font-bold text-red-500">紧急断水</Text>
            </View>
            {urgentCustomers.slice(0, 3).map(c => (
              <View key={c.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0" onClick={() => goDetail(c.id)}>
                <Text className="text-sm">{c.name}</Text>
                <Text className="text-sm font-bold text-red-500">仅剩{c.balance}桶</Text>
              </View>
            ))}
          </View>
        )}

        {/* 建议今日送 */}
        {suggestToday.length > 0 && (
          <View className="bg-white rounded-xl p-4 shadow-sm mb-4 border-l-4 border-amber-500">
            <View className="flex items-center gap-2 mb-2">
              <Clock size={16} color="#FAAD14" />
              <Text className="text-sm font-bold text-amber-700">建议今日送</Text>
            </View>
            {suggestToday.slice(0, 3).map(c => (
              <View key={c.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0" onClick={() => goDetail(c.id)}>
                <Text className="text-sm">{c.name}</Text>
                <Text className="text-sm text-amber-500">{getDaysRemaining(c)}天</Text>
              </View>
            ))}
          </View>
        )}

        {/* 购水排行榜 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <View className="flex items-center justify-between mb-3">
            <View className="flex items-center gap-2">
              <Trophy size={16} color="#FAAD14" />
              <Text className="text-sm font-bold">购水排行</Text>
            </View>
            <View className="flex gap-2">
              <View className={`px-2 py-1 rounded text-xs ${rankTab === 'month' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`} onClick={() => setRankTab('month')}>
                <Text className={`text-xs ${rankTab === 'month' ? 'text-white' : 'text-gray-500'}`}>本月</Text>
              </View>
              <View className={`px-2 py-1 rounded text-xs ${rankTab === 'total' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`} onClick={() => setRankTab('total')}>
                <Text className={`text-xs ${rankTab === 'total' ? 'text-white' : 'text-gray-500'}`}>累计</Text>
              </View>
            </View>
          </View>
          {ranking.length === 0 ? (
            <Text className="text-xs text-gray-400 text-center py-3">暂无数据</Text>
          ) : (
            ranking.map((c, i) => (
              <View key={c.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0" onClick={() => goDetail(c.id)}>
                <Text className={`w-6 text-sm font-bold ${i === 0 ? 'text-amber-500' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-orange-400' : 'text-gray-300'}`}>{i + 1}</Text>
                <Text className="flex-1 text-sm">{c.name}</Text>
                <Text className="text-sm font-bold text-blue-500">{rankingValue(c)}桶</Text>
              </View>
            ))
          )}
        </View>

        {/* 今日待办 */}
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <View className="flex items-center gap-2 mb-3">
            <CircleCheck size={16} color="#52C41A" />
            <Text className="text-sm font-bold">今日待办</Text>
          </View>
          {todoList.length === 0 ? (
            <Text className="text-xs text-gray-400 text-center py-3">暂无待办</Text>
          ) : (
            todoList.map(c => (
              <View key={c.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0" onClick={() => goDetail(c.id)}>
                <Text className="flex-1 text-sm">{c.name}</Text>
                <Text className="text-xs text-gray-400">{c.daysRemaining}天</Text>
                <View className="w-6 h-6 flex items-center justify-center bg-green-50 rounded" onClick={(e) => { e.stopPropagation(); Taro.makePhoneCall({ phoneNumber: c.phone }) }}>
                  <Phone size={12} color="#52C41A" />
                </View>
              </View>
            ))
          )}
        </View>
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
