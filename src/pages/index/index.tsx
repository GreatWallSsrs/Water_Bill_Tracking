import { useState, useCallback } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Search, Plus, MapPin } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getCustomers, getSettings, type Customer } from '@/utils/store'

const PAGE_SIZE = 10

interface EnrichedCustomer extends Customer {
  daysRemaining: number
  personalDays: number
}

const IndexPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCommunity, setFilterCommunity] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [customers, setCustomers] = useState<Customer[]>([])
  const settings = getSettings()

  const loadData = useCallback(() => {
    setCustomers(getCustomers())
  }, [])

  useDidShow(() => {
    loadData()
  })

  const communities = [...new Set(customers.map(c => c.community))].sort()

  const enriched = customers
    .filter(c => {
      const matchSearch = !searchTerm || c.name.includes(searchTerm) || c.phone.includes(searchTerm)
      const matchComm = filterCommunity === 'all' || c.community === filterCommunity
      return matchSearch && matchComm
    })
    .map(c => {
      const personalDays = c.daysPerBottle || settings.daysPerBottle
      return { ...c, daysRemaining: c.balance * personalDays, personalDays }
    })
    .sort((a, b) => a.daysRemaining - b.daysRemaining) as EnrichedCustomer[]

  const totalPages = Math.max(1, Math.ceil(enriched.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageData = enriched.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const getCardClass = (balance: number) => {
    if (balance <= settings.urgentBalance) return 'urgent'
    if (balance > 10) return 'sufficient'
    return 'normal'
  }

  const getDaysBadgeClass = (days: number) => {
    if (days <= settings.criticalDays) return 'days-critical'
    if (days <= settings.warningDays) return 'days-warning'
    return 'days-safe'
  }

  const getDaysText = (days: number) => {
    if (days <= settings.criticalDays) return `仅剩${days}天!`
    return `${days}天`
  }

  const openDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/customer-detail/index?id=${id}` })
  }

  const goEntry = () => {
    Taro.navigateTo({ url: '/pages/order-entry/index' })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      {/* 搜索和筛选 */}
      <View className="bg-white px-4 pb-3">
        <View className="flex items-center bg-gray-100 rounded-full px-3 py-2 mt-3">
          <Search size={16} color="#888" className="mr-2" />
          <Input
            className="flex-1 bg-transparent text-sm border-none p-0"
            placeholder="搜索客户姓名或电话..."
            value={searchTerm}
            onInput={e => { setSearchTerm(e.detail.value); setCurrentPage(1) }}
          />
        </View>
        <ScrollView scrollX className="mt-2 whitespace-nowrap">
          <View className="flex gap-2">
            <Badge
              variant={filterCommunity === 'all' ? 'default' : 'secondary'}
              className="cursor-pointer shrink-0"
              onClick={() => { setFilterCommunity('all'); setCurrentPage(1) }}
            >
              全部
            </Badge>
            {communities.map(c => (
              <Badge
                key={c}
                variant={filterCommunity === c ? 'default' : 'secondary'}
                className="cursor-pointer shrink-0"
                onClick={() => { setFilterCommunity(c); setCurrentPage(1) }}
              >
                {c}
              </Badge>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* 客户列表 */}
      <ScrollView className="flex-1 px-4 pt-3">
        {pageData.length === 0 ? (
          <View className="flex items-center justify-center py-20">
            <Text className="block text-gray-400 text-sm">暂无匹配客户</Text>
          </View>
        ) : (
          pageData.map(c => {
            const cardType = getCardClass(c.balance)
            const daysBadge = getDaysBadgeClass(c.daysRemaining)
            return (
              <Card
                key={c.id}
                className="mb-3 p-3 flex items-center active:opacity-80"
                onClick={() => openDetail(c.id)}
              >
                <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mr-3 shrink-0">
                  <Text className="block text-blue-500 font-bold text-base">{c.name.charAt(0)}</Text>
                </View>
                <View className="flex-1 min-w-0 mr-3">
                  <View className="flex items-center gap-1 mb-1">
                    <Text className="block text-sm font-bold text-gray-800">{c.name}</Text>
                    {c.daysPerBottle ? (
                      <Badge variant="outline" className="text-xs py-0 px-1 h-4 leading-4 border-cyan-300 text-cyan-600">自定义</Badge>
                    ) : null}
                    {c.deliveryPref ? (
                      <Badge variant="outline" className="text-xs py-0 px-1 h-4 leading-4 border-amber-300 text-amber-600">{c.deliveryPref}</Badge>
                    ) : null}
                    <Badge variant="secondary" className="text-xs py-0 px-1 h-4 leading-4">{c.community}</Badge>
                    {c.inGroup === '是' ? (
                      <Badge variant="outline" className="text-xs py-0 px-1 h-4 leading-4 border-blue-300 text-blue-500">群内</Badge>
                    ) : null}
                  </View>
                  <View className="flex items-center">
                    <MapPin size={10} color="#888" className="mr-1" />
                    <Text className="block text-xs text-gray-500 truncate">{c.address}</Text>
                  </View>
                  <Text className="block text-xs text-gray-400 mt-1">{c.phone} | {c.lastPackage || '散订'} | {c.personalDays}天/桶</Text>
                </View>
                <View className="flex items-center gap-2 shrink-0">
                  <View className={`px-2 py-1 rounded text-xs font-bold ${daysBadge}`}>
                    {getDaysText(c.daysRemaining)}
                  </View>
                  <View className="text-right">
                    <Text className={`block text-2xl font-extrabold leading-none ${cardType === 'urgent' ? 'text-red-500' : cardType === 'sufficient' ? 'text-green-500' : 'text-amber-500'}`}>
                      {c.balance}
                    </Text>
                    <Text className="block text-xs text-gray-500">桶</Text>
                  </View>
                </View>
              </Card>
            )
          })
        )}

        {/* 分页 */}
        {totalPages > 1 && (
          <View className="flex items-center justify-center gap-4 py-4">
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              上一页
            </Button>
            <Text className="block text-sm text-gray-500">{safePage} / {totalPages}</Text>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              下一页
            </Button>
          </View>
        )}
        <View className="h-20" />
      </ScrollView>

      {/* 悬浮录入按钮 */}
      <View
        className="fixed right-5 z-50"
        style={{ bottom: '80px' }}
      >
        <Button
          size="icon"
          className="w-14 h-14 rounded-full shadow-lg"
          onClick={goEntry}
        >
          <Plus size={24} color="#fff" />
        </Button>
      </View>
    </View>
  )
}

export default IndexPage
