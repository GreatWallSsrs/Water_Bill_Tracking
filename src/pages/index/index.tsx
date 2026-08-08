import { useState, useCallback } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro, { useDidShow } from '@tarojs/taro'
import { Search, Plus, MapPin, ChevronLeft, ChevronRight } from 'lucide-react-taro'
import { getCustomers, getSettings, getCurrentRole, getDaysRemaining, type Customer } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

const PAGE_SIZE = 10

export default function Index() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCommunity, setFilterCommunity] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const loadData = useCallback(() => {
    setCustomers(getCustomers())
  }, [])

  useDidShow(() => {
    loadData()
  })

  const settings = getSettings()
  const role = getCurrentRole()

  // 获取所有小区
  const communities = [...new Set(customers.map(c => c.community))].sort()

  // 过滤客户
  const filtered = customers
    .filter(c => {
      const matchSearch = c.name.includes(searchTerm) || c.phone.includes(searchTerm)
      const matchComm = filterCommunity === 'all' || c.community === filterCommunity
      const matchPerm = role === 'admin' || settings.openPermissions || c.assignedTo === 'w_001'
      return matchSearch && matchComm && matchPerm
    })
    .map(c => ({ ...c, daysRemaining: getDaysRemaining(c) }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining)

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const pageData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleSearch = (val: string) => {
    setSearchTerm(val)
    setCurrentPage(1)
  }

  const handleFilter = (comm: string) => {
    setFilterCommunity(comm)
    setCurrentPage(1)
  }

  const goDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/customer-detail/index?id=${id}` })
  }

  const goEntry = () => {
    Taro.navigateTo({ url: '/pages/order-entry/index' })
  }

  const getCardClass = (balance: number) => {
    if (balance <= settings.urgentBalance) return 'urgent'
    if (balance > 10) return 'sufficient'
    return 'normal'
  }

  const getDaysBadge = (daysRemaining: number) => {
    if (daysRemaining <= settings.criticalDays) return { cls: 'bg-red-50 text-red-700 border border-red-200', text: `仅剩${daysRemaining}天!` }
    if (daysRemaining <= settings.warningDays) return { cls: 'bg-amber-50 text-amber-700 border border-amber-200', text: `${daysRemaining}天` }
    return { cls: 'bg-green-50 text-green-700 border border-green-200', text: `${daysRemaining}天` }
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      {/* 头部 */}
      <View className="bg-white px-4 pt-4 pb-2" style={{ paddingTop: getStatusBarHeight() + 16 }}>
        <Text className="block text-lg font-bold text-center mb-3">客户管理</Text>
        {/* 搜索栏 */}
        <View className="flex items-center bg-gray-100 rounded-full px-3 py-2 mb-3">
          <Search size={16} color="#888" className="mr-2" />
          <Input
            className="flex-1 bg-transparent text-sm border-none"
            placeholder="搜索客户姓名或电话..."
            value={searchTerm}
            onInput={(e) => handleSearch(e.detail.value)}
          />
        </View>
        {/* 筛选标签 */}
        <ScrollView scrollX className="whitespace-nowrap mb-2">
          <View className="flex gap-2">
            <View
              className={`px-3 py-1 rounded-full text-xs flex-shrink-0 ${filterCommunity === 'all' ? 'bg-blue-500 text-white font-bold' : 'bg-gray-100 text-gray-500'}`}
              onClick={() => handleFilter('all')}
            >
              <Text className="text-xs">全部</Text>
            </View>
            {communities.map(c => (
              <View
                key={c}
                className={`px-3 py-1 rounded-full text-xs flex-shrink-0 ${filterCommunity === c ? 'bg-blue-500 text-white font-bold' : 'bg-gray-100 text-gray-500'}`}
                onClick={() => handleFilter(c)}
              >
                <Text className="text-xs">{c}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* 客户列表 */}
      <ScrollView className="flex-1 px-4">
        {pageData.length === 0 ? (
          <View className="text-center py-8">
            <Text className="text-gray-400 text-sm">暂无匹配客户</Text>
          </View>
        ) : (
          pageData.map(c => {
            const cardClass = getCardClass(c.balance)
            const badge = getDaysBadge(c.daysRemaining)
            const personalDays = c.daysPerBottle || settings.daysPerBottle
            return (
              <View
                key={c.id}
                className="bg-white rounded-xl p-3 mb-3 border border-gray-50 flex items-center active:bg-gray-50"
                onClick={() => goDetail(c.id)}
              >
                {/* 头像 */}
                <View className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mr-3 flex-shrink-0">
                  <Text className="text-base font-bold text-blue-500">{c.name.charAt(0)}</Text>
                </View>
                {/* 信息 */}
                <View className="flex-1 min-w-0 mr-3">
                  <View className="flex items-center gap-1 mb-1">
                    <Text className="text-sm font-bold">{c.name}</Text>
                    {c.daysPerBottle ? (
                      <Text className="text-xs px-1 rounded bg-cyan-50 text-cyan-500 border border-cyan-200">自定义</Text>
                    ) : null}
                    {c.deliveryPref ? (
                      <Text className="text-xs px-1 rounded bg-amber-50 text-amber-700 border border-amber-200">{c.deliveryPref}</Text>
                    ) : null}
                    <Text className="text-xs px-1 rounded bg-gray-100 text-gray-500">{c.community}</Text>
                    {c.inGroup === '是' ? (
                      <Text className="text-xs px-1 rounded bg-blue-50 text-blue-500">群内</Text>
                    ) : null}
                  </View>
                  <View className="flex items-center">
                    <MapPin size={10} color="#888" className="mr-1" />
                    <Text className="text-xs text-gray-400 truncate">{c.address}</Text>
                  </View>
                  <Text className="block text-xs text-gray-400 mt-1">{c.phone} | {c.lastPackage || '散订'} | {personalDays}天/桶</Text>
                </View>
                {/* 数据区 */}
                <View className="flex items-center gap-2 flex-shrink-0">
                  <View className={`text-xs px-2 py-1 rounded font-bold ${badge.cls}`}>
                    <Text className={`text-xs font-bold ${badge.cls.includes('red') ? 'text-red-700' : badge.cls.includes('amber') ? 'text-amber-700' : 'text-green-700'}`}>{badge.text}</Text>
                  </View>
                  <View className="text-right">
                    <Text className={`text-2xl font-extrabold ${cardClass === 'urgent' ? 'text-red-500' : cardClass === 'sufficient' ? 'text-green-500' : 'text-amber-500'}`}>{c.balance}</Text>
                    <Text className="text-xs text-gray-400 ml-1">桶</Text>
                  </View>
                </View>
              </View>
            )
          })
        )}

        {/* 分页 */}
        {totalPages > 1 && (
          <View className="flex items-center justify-center gap-4 py-4">
            <View
              className={`px-3 py-2 bg-white border border-gray-200 rounded text-xs ${currentPage === 1 ? 'text-gray-300' : 'text-gray-500'}`}
              onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
            >
              <ChevronLeft size={14} color={currentPage === 1 ? '#ccc' : '#666'} />
            </View>
            <Text className="text-xs text-gray-500">{currentPage} / {totalPages}</Text>
            <View
              className={`px-3 py-2 bg-white border border-gray-200 rounded text-xs ${currentPage === totalPages ? 'text-gray-300' : 'text-gray-500'}`}
              onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
            >
              <ChevronRight size={14} color={currentPage === totalPages ? '#ccc' : '#666'} />
            </View>
          </View>
        )}
        <View className="h-20" />
      </ScrollView>

      {/* FAB 按钮 */}
      <View className="fixed bottom-20 right-5 z-50" onClick={goEntry}>
        <View className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
          <Plus size={24} color="#fff" />
        </View>
      </View>
    </View>
  )
}
