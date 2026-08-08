import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { ChartBar, Trophy, ClipboardList, Calendar, Phone } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getCustomers, getSettings, getCurrentRole, getCurrentWorkerId, type Customer } from '@/utils/store'

const DashboardPage = () => {
  const [rankType, setRankType] = useState<'month' | 'total'>('month')
  const [, setRefreshKey] = useState(0)
  const settings = getSettings()
  const role = getCurrentRole()
  const workerId = getCurrentWorkerId()

  useDidShow(() => {
    setRefreshKey(k => k + 1)
  })

  const customers = getCustomers()
  const visibleCustomers = customers.filter(c =>
    role === 'admin' || settings.openPermissions || c.assignedTo === workerId
  )

  const today = new Date().toISOString().split('T')[0]
  const currentMonth = today.substring(0, 7)

  let todayDelivered = 0
  let totalRemaining = 0
  let urgentCount = 0
  const monthlyConsumption: Record<number, number> = {}

  visibleCustomers.forEach(c => {
    if (c.deliveryHistory) {
      c.deliveryHistory.forEach(h => {
        if (h.date.startsWith(today)) todayDelivered += h.actualBottles
        if (h.date.startsWith(currentMonth)) {
          monthlyConsumption[c.id] = (monthlyConsumption[c.id] || 0) + h.actualBottles
        }
      })
    }
    totalRemaining += c.balance
    if (c.balance <= settings.urgentBalance) urgentCount++
  })

  const urgentTasks: (Customer & { daysRemaining: number; status: string })[] = []
  const warningTasks: (Customer & { daysRemaining: number; status: string })[] = []
  const upcomingTasks: (Customer & { daysRemaining: number; status: string })[] = []

  visibleCustomers.forEach(c => {
    const personalDays = c.daysPerBottle || settings.daysPerBottle
    const daysRemaining = c.balance * personalDays
    if (daysRemaining <= 0) urgentTasks.push({ ...c, daysRemaining, status: 'urgent' })
    else if (daysRemaining <= 2) warningTasks.push({ ...c, daysRemaining, status: 'warning' })
    else if (daysRemaining <= 7) upcomingTasks.push({ ...c, daysRemaining, status: 'upcoming' })
  })

  urgentTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)
  warningTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)
  upcomingTasks.sort((a, b) => a.daysRemaining - b.daysRemaining)

  const allTasks = [...urgentTasks, ...warningTasks]

  let rankData: { name: string; community: string; id: number; rankValue: number }[] = []
  if (rankType === 'month') {
    rankData = visibleCustomers
      .map(c => ({ name: c.name, community: c.community, id: c.id, rankValue: monthlyConsumption[c.id] || 0 }))
      .filter(c => c.rankValue > 0)
      .sort((a, b) => b.rankValue - a.rankValue)
  } else {
    rankData = visibleCustomers
      .map(c => ({ name: c.name, community: c.community, id: c.id, rankValue: c.totalBottles }))
      .sort((a, b) => b.rankValue - a.rankValue)
  }
  const topCustomers = rankData.slice(0, 5)

  const openDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/customer-detail/index?id=${id}` })
  }

  const callPhone = (phone: string) => {
    Taro.makePhoneCall({ phoneNumber: phone }).catch(() => {})
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* 运营概览 */}
        <Card className="mb-4 p-5 bg-gradient-to-r from-blue-500 to-cyan-400 border-none text-white">
          <View className="flex items-center gap-2 mb-3 opacity-90">
            <ChartBar size={16} color="#fff" />
            <Text className="block text-sm">今日运营概览</Text>
          </View>
          <View className="flex justify-around text-center">
            <View>
              <Text className="block text-2xl font-extrabold">{todayDelivered}</Text>
              <Text className="block text-xs opacity-80 mt-1">今日已送(桶)</Text>
            </View>
            <View>
              <Text className="block text-2xl font-extrabold">{totalRemaining}</Text>
              <Text className="block text-xs opacity-80 mt-1">客户总余量</Text>
            </View>
            <View>
              <Text className="block text-2xl font-extrabold">{urgentCount}</Text>
              <Text className="block text-xs opacity-80 mt-1">急需关注</Text>
            </View>
          </View>
        </Card>

        {/* 摘要卡片 */}
        <View className="flex gap-2 mb-5">
          <Card className="flex-1 p-3 text-center border-l-4 border-l-red-500">
            <Text className="block text-xl font-extrabold text-red-500">{urgentTasks.length}</Text>
            <Text className="block text-xs text-gray-500">紧急断水</Text>
          </Card>
          <Card className="flex-1 p-3 text-center border-l-4 border-l-amber-500">
            <Text className="block text-xl font-extrabold text-amber-500">{warningTasks.length}</Text>
            <Text className="block text-xs text-gray-500">建议今日送</Text>
          </Card>
          <Card className="flex-1 p-3 text-center border-l-4 border-l-blue-500">
            <Text className="block text-xl font-extrabold text-blue-500">{upcomingTasks.length}</Text>
            <Text className="block text-xs text-gray-500">近期到期</Text>
          </Card>
        </View>

        {/* 排行榜 */}
        <View className="flex items-center justify-between mb-3">
          <View className="flex items-center gap-2">
            <Trophy size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">购水排行榜</Text>
          </View>
          <View className="flex bg-gray-100 rounded-md p-1">
            <Badge
              variant={rankType === 'month' ? 'default' : 'secondary'}
              className="cursor-pointer text-xs"
              onClick={() => setRankType('month')}
            >
              本月
            </Badge>
            <Badge
              variant={rankType === 'total' ? 'default' : 'secondary'}
              className="cursor-pointer text-xs ml-1"
              onClick={() => setRankType('total')}
            >
              累计
            </Badge>
          </View>
        </View>
        <Card className="mb-5 p-3">
          {topCustomers.length === 0 ? (
            <View className="text-center py-4">
              <Text className="block text-gray-400 text-sm">暂无数据</Text>
            </View>
          ) : (
            topCustomers.map((c, idx) => (
              <View
                key={c.id}
                className="flex items-center py-3 border-b border-gray-50 last:border-b-0"
                onClick={() => openDetail(c.id)}
              >
                <View className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 ${idx === 0 ? 'bg-yellow-400 text-white' : idx === 1 ? 'bg-gray-400 text-white' : idx === 2 ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {idx + 1}
                </View>
                <Text className="block flex-1 text-sm font-medium">{c.name} <Text className="text-xs text-gray-400 font-normal">{c.community}</Text></Text>
                <Text className="block text-sm font-bold text-blue-500">
                  {c.rankValue} <Text className="text-xs font-normal">{rankType === 'month' ? '桶(本月)' : '桶(累计)'}</Text>
                </Text>
              </View>
            ))
          )}
        </Card>

        {/* 今日待办 */}
        <View className="flex items-center gap-2 mb-3">
          <ClipboardList size={16} color="#1890FF" />
          <Text className="block text-sm font-bold">今日待办 ({allTasks.length})</Text>
        </View>
        {allTasks.length === 0 ? (
          <Card className="mb-5 p-6 text-center">
            <Text className="block text-3xl mb-2">&#x2705;</Text>
            <Text className="block text-sm text-gray-500">太棒了！今天暂无紧急配送任务</Text>
          </Card>
        ) : (
          <View className="mb-5">
            {allTasks.map(c => {
              const isUrgent = c.status === 'urgent'
              return (
                <Card
                  key={c.id}
                  className={`mb-2 p-3 flex items-center justify-between ${isUrgent ? 'border-l-4 border-l-red-500 bg-red-50' : 'border-l-4 border-l-amber-500 bg-amber-50'}`}
                  onClick={() => openDetail(c.id)}
                >
                  <View className="flex-1">
                    <View className="flex items-center gap-2">
                      <Text className="block text-sm font-bold">{c.name}</Text>
                      <Badge variant={isUrgent ? 'destructive' : 'secondary'} className="text-xs py-0 h-4 leading-4">
                        {isUrgent ? '紧急' : '建议'}
                      </Badge>
                    </View>
                    <Text className="block text-xs text-gray-500 mt-1">
                      {c.community} · 剩 {c.balance} 桶 (约 {Math.round(c.daysRemaining)} 天)
                      {c.deliveryPref ? ` · ${c.deliveryPref}` : ''}
                    </Text>
                  </View>
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 rounded-full shrink-0 ml-2"
                    onClick={e => { e.stopPropagation(); callPhone(c.phone) }}
                  >
                    <Phone size={14} color="#1890FF" />
                  </Button>
                </Card>
              )
            })}
          </View>
        )}

        {/* 近期到期 */}
        {upcomingTasks.length > 0 && (
          <>
            <View className="flex items-center gap-2 mb-3">
              <Calendar size={16} color="#1890FF" />
              <Text className="block text-sm font-bold text-blue-500">近期到期提醒 (3-7天)</Text>
            </View>
            <View className="mb-6">
              {upcomingTasks.slice(0, 3).map(c => (
                <Card
                  key={c.id}
                  className="mb-2 p-3 flex items-center justify-between border-l-4 border-l-blue-500 bg-blue-50"
                  onClick={() => openDetail(c.id)}
                >
                  <View className="flex-1">
                    <Text className="block text-sm font-bold">{c.name}</Text>
                    <Text className="block text-xs text-gray-500 mt-1">
                      预计 {Math.round(c.daysRemaining)} 天后喝完 · 剩 {c.balance} 桶
                    </Text>
                  </View>
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 rounded-full shrink-0 ml-2"
                    onClick={e => { e.stopPropagation(); callPhone(c.phone) }}
                  >
                    <Phone size={14} color="#1890FF" />
                  </Button>
                </Card>
              ))}
            </View>
          </>
        )}
        <View className="h-6" />
      </ScrollView>
    </View>
  )
}

export default DashboardPage
