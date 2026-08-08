import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ArrowLeft, UserPlus, Plus } from 'lucide-react-taro'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { getWorkers, saveWorkers, getCustomers, saveCustomers, type Worker, type Customer } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function TeamManage() {
  const [workers, setWorkers] = useState<Worker[]>(getWorkers())
  const [customers, setCustomers] = useState<Customer[]>(getCustomers())
  // 'all' 表示"全部/未分配"视图，否则为选中的工人 id
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [newWorker, setNewWorker] = useState({ name: '', wechat: '' })
  const [showAssign, setShowAssign] = useState(false)

  const reloadCustomers = () => setCustomers(getCustomers())

  const addWorker = () => {
    if (!newWorker.name) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' })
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

  const removeAssignment = (customerId: number) => {
    Taro.showModal({
      title: '确认移除',
      content: '确定将该客户移入未分配池吗？',
      success: (res) => {
        if (res.confirm) {
          const all = getCustomers()
          const idx = all.findIndex(c => c.id === customerId)
          if (idx >= 0) {
            all[idx].assignedTo = null
            saveCustomers(all)
            reloadCustomers()
          }
          Taro.showToast({ title: '已移除', icon: 'success' })
        }
      }
    })
  }

  const assignToCurrentWorker = (customerId: number) => {
    const all = getCustomers()
    const idx = all.findIndex(c => c.id === customerId)
    if (idx >= 0) {
      all[idx].assignedTo = selectedWorkerId
      saveCustomers(all)
      reloadCustomers()
      setShowAssign(false)
      Taro.showToast({ title: '已分配', icon: 'success' })
    }
  }

  // 当前视图下的客户列表：全部视图展示未分配客户，选中工人时展示其负责客户
  const filteredCustomers = selectedWorkerId === 'all'
    ? customers.filter(c => !c.assignedTo)
    : customers.filter(c => c.assignedTo === selectedWorkerId)

  const tabClass = (active: boolean) =>
    `px-3 py-1 rounded-full whitespace-nowrap text-sm ${active ? 'bg-blue-500 text-white font-bold' : 'bg-gray-100 text-gray-500'}`

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">团队管理</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 添加送水工 */}
        <View className="mb-4">
          <Button className="w-full" onClick={() => setShowAdd(true)}>
            <UserPlus size={16} color="#fff" />
            <Text className="text-white">添加送水工</Text>
          </Button>
        </View>

        {/* 送水工 Tab 栏 */}
        <ScrollView scrollX className="mb-4" showScrollbar={false}>
          <View className="flex flex-row gap-2 pb-2 border-b border-gray-200">
            <View className={tabClass(selectedWorkerId === 'all')} onClick={() => setSelectedWorkerId('all')}>
              <Text className={`block text-sm ${selectedWorkerId === 'all' ? 'text-white' : 'text-gray-500'}`}>全部/未分配</Text>
            </View>
            {workers.map(w => (
              <View key={w.id} className={tabClass(selectedWorkerId === w.id)} onClick={() => setSelectedWorkerId(w.id)}>
                <Text className={`block text-sm ${selectedWorkerId === w.id ? 'text-white' : 'text-gray-500'}`}>{w.name}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* 客户列表 */}
        {filteredCustomers.length === 0 ? (
          <View className="text-center py-10">
            <Text className="block text-sm text-gray-400">
              {selectedWorkerId === 'all' ? '暂无未分配客户' : '该送水工暂无负责客户'}
            </Text>
          </View>
        ) : (
          filteredCustomers.map(c => (
            <View key={c.id} className="flex items-center justify-between px-4 py-3 bg-white rounded-lg mb-2 border border-gray-100">
              <View className="flex-1 min-w-0 mr-2">
                <Text className="block text-sm font-medium">
                  {c.name}
                  <Text className="text-xs text-gray-400 font-normal"> ({c.community})</Text>
                </Text>
                <Text className="block text-xs text-gray-400 mt-1">{c.phone} | 余量: {c.balance} 桶</Text>
              </View>
              {selectedWorkerId !== 'all' && (
                <View className="px-2 py-1 bg-red-50 border border-red-200 rounded shrink-0" onClick={() => removeAssignment(c.id)}>
                  <Text className="text-xs text-red-500">移除</Text>
                </View>
              )}
            </View>
          ))
        )}

        {/* 添加负责客户 (仅选中具体送水工时显示) */}
        {selectedWorkerId !== 'all' && (
          <View className="mt-3">
            <Button
              variant="outline"
              className="w-full border-dashed border-blue-300 bg-blue-50"
              onClick={() => setShowAssign(true)}
            >
              <Plus size={16} color="#1890FF" />
              <Text className="text-blue-500">添加负责客户</Text>
            </Button>
          </View>
        )}
        <View className="h-8" />
      </ScrollView>

      {/* 添加送水工弹窗 */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加送水工</DialogTitle>
          </DialogHeader>
          <View className="space-y-4">
            <View>
              <Text className="block text-sm text-gray-500 mb-1">姓名 <Text className="text-red-500">*</Text></Text>
              <Input placeholder="例如: 小张" value={newWorker.name} onInput={(e) => setNewWorker({ ...newWorker, name: e.detail.value })} />
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">微信号</Text>
              <Input placeholder="用于登录或联系" value={newWorker.wechat} onInput={(e) => setNewWorker({ ...newWorker, wechat: e.detail.value })} />
            </View>
          </View>
          <DialogFooter>
            <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
              <Text>取消</Text>
            </Button>
            <Button className="flex-1" onClick={addWorker}>
              <Text className="text-white">确定</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 分配客户弹窗 */}
      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>选择客户分配</DialogTitle>
          </DialogHeader>
          <ScrollView className="max-h-80" scrollY>
            {customers.filter(c => !c.assignedTo).length === 0 ? (
              <View className="text-center py-8">
                <Text className="block text-sm text-gray-400">没有未分配的客户</Text>
              </View>
            ) : (
              customers.filter(c => !c.assignedTo).map(c => (
                <View key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <View>
                    <Text className="block text-sm">{c.name}</Text>
                    <Text className="block text-xs text-gray-400">{c.community}</Text>
                  </View>
                  <View className="px-2 py-1 bg-blue-50 border border-blue-200 rounded shrink-0" onClick={() => assignToCurrentWorker(c.id)}>
                    <Text className="text-xs text-blue-500">分配</Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
          <DialogFooter>
            <Button variant="outline" className="w-full" onClick={() => setShowAssign(false)}>
              <Text>关闭</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}
