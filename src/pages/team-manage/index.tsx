import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro from '@tarojs/taro'
import { ArrowLeft, UserPlus, X, Users, Plus } from 'lucide-react-taro'
import { getWorkers, saveWorkers, getCustomers, saveCustomers, type Worker } from '@/utils/store'

export default function TeamManage() {
  const [workers, setWorkers] = useState<Worker[]>(getWorkers())
  const [showAdd, setShowAdd] = useState(false)
  const [newWorker, setNewWorker] = useState({ name: '', wechat: '' })
  const [assigningWorker, setAssigningWorker] = useState<string | null>(null)

  const customers = getCustomers()

  const addWorker = () => {
    if (!newWorker.name || !newWorker.wechat) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }
    const worker: Worker = { id: `w_${Date.now()}`, name: newWorker.name, wechat: newWorker.wechat }
    const updated = [...workers, worker]
    setWorkers(updated)
    saveWorkers(updated)
    setNewWorker({ name: '', wechat: '' })
    setShowAdd(false)
    Taro.showToast({ title: '已添加', icon: 'success' })
  }

  const removeWorker = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除该送水工吗？',
      success: (res) => {
        if (res.confirm) {
          const updated = workers.filter(w => w.id !== id)
          setWorkers(updated)
          saveWorkers(updated)
          // 清除该工人的客户分配
          const allCustomers = getCustomers()
          allCustomers.forEach(c => { if (c.assignedTo === id) c.assignedTo = null })
          saveCustomers(allCustomers)
          Taro.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  }

  const assignCustomer = (workerId: string, customerId: number) => {
    const allCustomers = getCustomers()
    const idx = allCustomers.findIndex(c => c.id === customerId)
    if (idx >= 0) {
      allCustomers[idx].assignedTo = workerId
      saveCustomers(allCustomers)
      setAssigningWorker(null)
      Taro.showToast({ title: '已分配', icon: 'success' })
    }
  }

  const unassignCustomer = (customerId: number) => {
    const allCustomers = getCustomers()
    const idx = allCustomers.findIndex(c => c.id === customerId)
    if (idx >= 0) {
      allCustomers[idx].assignedTo = null
      saveCustomers(allCustomers)
      Taro.showToast({ title: '已取消分配', icon: 'success' })
    }
  }

  const getWorkerCustomers = (workerId: string) => {
    return customers.filter(c => c.assignedTo === workerId)
  }

  const getUnassignedCustomers = () => {
    return customers.filter(c => !c.assignedTo)
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 py-3 flex items-center border-b border-gray-100">
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">团队管理</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 送水工列表 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <View className="flex items-center justify-between mb-3">
            <View className="flex items-center gap-2">
              <Users size={16} color="#1890FF" />
              <Text className="text-sm font-bold">送水工</Text>
            </View>
            <View className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-500 border border-blue-200 rounded text-xs" onClick={() => setShowAdd(true)}>
              <UserPlus size={16} color="#1890FF" className="mr-1" />
              <Text className="text-xs text-blue-500">添加</Text>
            </View>
          </View>

          {workers.map(w => {
            const wCustomers = getWorkerCustomers(w.id)
            return (
              <View key={w.id} className="border-b border-gray-50 last:border-0 py-3">
                <View className="flex items-center justify-between">
                  <View className="flex items-center gap-3">
                    <View className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                      <Text className="text-base font-bold text-blue-500">{w.name.charAt(0)}</Text>
                    </View>
                    <View>
                      <Text className="block text-sm font-bold">{w.name}</Text>
                      <Text className="block text-xs text-gray-400">微信: {w.wechat}</Text>
                      <Text className="block text-xs text-gray-400">负责 {wCustomers.length} 位客户</Text>
                    </View>
                  </View>
                  <View className="flex items-center gap-2">
                    <View className="px-2 py-1 bg-green-50 text-green-500 border border-green-200 rounded text-xs" onClick={() => setAssigningWorker(w.id)}>
                      <Text className="text-xs text-green-500">分配</Text>
                    </View>
                    <View className="px-2 py-1 bg-red-50 text-red-500 border border-red-200 rounded text-xs" onClick={() => removeWorker(w.id)}>
                      <X size={12} color="#F5222D" />
                    </View>
                  </View>
                </View>
                {/* 分配的客户 */}
                {wCustomers.length > 0 && (
                  <View className="mt-2 ml-13">
                    {wCustomers.map(c => (
                      <View key={c.id} className="flex items-center justify-between py-1">
                        <Text className="text-xs text-gray-500">{c.name} ({c.community})</Text>
                        <View className="text-xs text-red-400" onClick={() => unassignCustomer(c.id)}>
                          <X size={12} color="#F5222D" />
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )
          })}
        </View>

        {/* 未分配客户 */}
        {getUnassignedCustomers().length > 0 && (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <Text className="block text-sm font-bold mb-3">未分配客户</Text>
            {getUnassignedCustomers().map(c => (
              <View key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <View>
                  <Text className="block text-sm">{c.name}</Text>
                  <Text className="block text-xs text-gray-400">{c.community}</Text>
                </View>
                <View className="px-2 py-1 bg-blue-50 text-blue-500 border border-blue-200 rounded text-xs" onClick={() => setAssigningWorker('new')}>
                  <Text className="text-xs text-blue-500">分配</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 添加送水工弹窗 */}
        {showAdd && (
          <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <View className="bg-white w-4/5 max-w-sm rounded-xl overflow-hidden">
              <View className="p-4 text-center border-b border-gray-100">
                <Text className="text-base font-bold">添加送水工</Text>
              </View>
              <View className="p-5">
                <View className="mb-3">
                  <Text className="block text-xs text-gray-500 mb-1">姓名</Text>
                  <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="请输入姓名" value={newWorker.name} onInput={(e) => setNewWorker({ ...newWorker, name: e.detail.value })} />
                </View>
                <View>
                  <Text className="block text-xs text-gray-500 mb-1">微信号</Text>
                  <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="请输入微信号" value={newWorker.wechat} onInput={(e) => setNewWorker({ ...newWorker, wechat: e.detail.value })} />
                </View>
              </View>
              <View className="flex border-t border-gray-100">
                <View className="flex-1 py-3 text-center text-gray-500 border-r border-gray-100" onClick={() => setShowAdd(false)}>
                  <Text className="text-sm text-gray-500">取消</Text>
                </View>
                <View className="flex-1 py-3 text-center text-blue-500 font-bold" onClick={addWorker}>
                  <Text className="text-sm font-bold text-blue-500">确认</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 分配客户弹窗 */}
        {assigningWorker && (
          <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <View className="bg-white w-4/5 max-w-sm rounded-xl overflow-hidden max-h-96">
              <View className="p-4 text-center border-b border-gray-100">
                <Text className="text-base font-bold">选择客户</Text>
              </View>
              <ScrollView className="p-4 max-h-64">
                {(assigningWorker === 'new' ? getUnassignedCustomers() : customers.filter(c => !c.assignedTo)).map(c => (
                  <View key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50" onClick={() => assignCustomer(assigningWorker, c.id)}>
                    <View>
                      <Text className="block text-sm">{c.name}</Text>
                      <Text className="block text-xs text-gray-400">{c.community}</Text>
                    </View>
                    <Plus size={14} color="#1890FF" />
                  </View>
                ))}
              </ScrollView>
              <View className="py-3 text-center text-gray-500 border-t border-gray-100" onClick={() => setAssigningWorker(null)}>
                <Text className="text-sm text-gray-500">关闭</Text>
              </View>
            </View>
          </View>
        )}
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
