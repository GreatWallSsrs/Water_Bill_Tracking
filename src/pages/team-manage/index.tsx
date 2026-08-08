import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { UserPlus, Plus, X } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { getWorkers, saveWorkers, getCustomers, saveCustomers, type Worker, type Customer } from '@/utils/store'

const TeamManagePage = () => {
  const [workers, setWorkers] = useState<Worker[]>(getWorkers())
  const [customers, setCustomers] = useState<Customer[]>(getCustomers())
  const [selectedWorkerId, setSelectedWorkerId] = useState('all')
  const [showAddWorker, setShowAddWorker] = useState(false)
  const [showAssign, setShowAssign] = useState(false)
  const [newWorkerName, setNewWorkerName] = useState('')
  const [newWorkerWechat, setNewWorkerWechat] = useState('')

  const selectedWorker = workers.find(w => w.id === selectedWorkerId)

  const workerCustomers = selectedWorkerId === 'all'
    ? []
    : customers.filter(c => c.assignedTo === selectedWorkerId)

  const confirmAddWorker = () => {
    if (!newWorkerName.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }
    const newWorker: Worker = {
      id: `w_${Date.now()}`,
      name: newWorkerName,
      wechat: newWorkerWechat,
    }
    const updated = [...workers, newWorker]
    setWorkers(updated)
    saveWorkers(updated)
    setShowAddWorker(false)
    setNewWorkerName('')
    setNewWorkerWechat('')
    Taro.showToast({ title: '已添加', icon: 'success' })
  }

  const removeWorker = (id: string) => {
    const updated = workers.filter(w => w.id !== id)
    setWorkers(updated)
    saveWorkers(updated)
    // 解除该工人分配的客户
    const custList = getCustomers().map(c => c.assignedTo === id ? { ...c, assignedTo: null } : c)
    setCustomers(custList)
    saveCustomers(custList)
    if (selectedWorkerId === id) setSelectedWorkerId('all')
  }

  const assignCustomer = (customerId: number) => {
    if (!selectedWorker) return
    const custList = getCustomers()
    const idx = custList.findIndex(c => c.id === customerId)
    if (idx >= 0) {
      custList[idx] = { ...custList[idx], assignedTo: selectedWorkerId }
      saveCustomers(custList)
      setCustomers(custList)
    }
    Taro.showToast({ title: '已分配', icon: 'success' })
  }

  const removeAssign = (customerId: number) => {
    const custList = getCustomers()
    const idx = custList.findIndex(c => c.id === customerId)
    if (idx >= 0) {
      custList[idx] = { ...custList[idx], assignedTo: null }
      saveCustomers(custList)
      setCustomers(custList)
    }
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* 添加送水工按钮 */}
        <Button className="w-full mb-4" onClick={() => setShowAddWorker(true)}>
          <UserPlus size={16} color="#333" className="mr-2" />
          添加送水工
        </Button>

        {/* 送水工 Tab */}
        <ScrollView scrollX className="mb-4 whitespace-nowrap">
          <View className="flex gap-2">
            <Badge
              variant={selectedWorkerId === 'all' ? 'default' : 'secondary'}
              className="cursor-pointer shrink-0"
              onClick={() => setSelectedWorkerId('all')}
            >
              全部
            </Badge>
            {workers.map(w => (
              <Badge
                key={w.id}
                variant={selectedWorkerId === w.id ? 'default' : 'secondary'}
                className="cursor-pointer shrink-0"
                onClick={() => setSelectedWorkerId(w.id)}
              >
                {w.name}
              </Badge>
            ))}
          </View>
        </ScrollView>

        {/* 当前送水工的客户列表 */}
        {selectedWorkerId !== 'all' && selectedWorker && (
          <View>
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-sm font-bold">{selectedWorker.name} 负责的客户 ({workerCustomers.length})</Text>
            </View>
            {workerCustomers.length === 0 ? (
              <View className="text-center py-8">
                <Text className="block text-gray-400 text-sm">暂无分配的客户</Text>
              </View>
            ) : (
              workerCustomers.map(c => (
                <Card key={c.id} className="mb-2 p-3 flex items-center justify-between">
                  <View>
                    <Text className="block text-sm font-bold">{c.name}</Text>
                    <Text className="block text-xs text-gray-400">{c.phone} · {c.community}</Text>
                  </View>
                  <Button variant="ghost" size="sm" className="text-red-500 text-xs" onClick={() => removeAssign(c.id)}>
                    <X size={12} color="#333" className="mr-1" />
                    移除
                  </Button>
                </Card>
              ))
            )}
            <Button variant="outline" className="w-full mt-3 border-dashed border-blue-300 text-blue-500" onClick={() => setShowAssign(true)}>
              <Plus size={14} color="#333" className="mr-1" />
              添加负责客户
            </Button>
          </View>
        )}

        {selectedWorkerId === 'all' && (
          <View>
            <Text className="block text-sm font-bold mb-3">送水工列表</Text>
            {workers.map(w => {
              const count = customers.filter(c => c.assignedTo === w.id).length
              return (
                <Card key={w.id} className="mb-2 p-3 flex items-center justify-between">
                  <View>
                    <Text className="block text-sm font-bold">{w.name}</Text>
                    <Text className="block text-xs text-gray-400">{w.wechat || '-'} · {count} 位客户</Text>
                  </View>
                  <Button variant="ghost" size="sm" className="text-red-500 text-xs" onClick={() => removeWorker(w.id)}>
                    删除
                  </Button>
                </Card>
              )
            })}
          </View>
        )}
      </ScrollView>

      {/* 添加送水工弹窗 */}
      <Dialog open={showAddWorker} onOpenChange={setShowAddWorker}>
        <DialogContent>
          <DialogHeader><DialogTitle>添加送水工</DialogTitle></DialogHeader>
          <View className="py-4">
            <View className="mb-3">
              <Text className="block text-sm font-bold mb-1">姓名 *</Text>
              <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                <Input className="w-full bg-transparent text-sm border-none p-0" placeholder="例如: 小张" value={newWorkerName} onInput={e => setNewWorkerName(e.detail.value)} />
              </View>
            </View>
            <View>
              <Text className="block text-sm font-bold mb-1">微信号</Text>
              <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                <Input className="w-full bg-transparent text-sm border-none p-0" placeholder="用于登录或联系" value={newWorkerWechat} onInput={e => setNewWorkerWechat(e.detail.value)} />
              </View>
            </View>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddWorker(false)}>取消</Button>
            <Button onClick={confirmAddWorker}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 分配客户弹窗 */}
      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent>
          <DialogHeader><DialogTitle>选择客户分配</DialogTitle></DialogHeader>
          <ScrollView className="max-h-80">
            <View className="py-2">
              {customers.filter(c => !c.assignedTo).length === 0 ? (
                <View className="text-center py-6">
                  <Text className="block text-gray-400 text-sm">没有未分配的客户</Text>
                </View>
              ) : (
                customers.filter(c => !c.assignedTo).map(c => (
                  <Card key={c.id} className="mb-2 p-3 flex items-center justify-between">
                    <View>
                      <Text className="block text-sm font-bold">{c.name}</Text>
                      <Text className="block text-xs text-gray-400">{c.phone} · {c.community}</Text>
                    </View>
                    <Button size="sm" onClick={() => { assignCustomer(c.id); setShowAssign(false) }}>
                      分配
                    </Button>
                  </Card>
                ))
              )}
            </View>
          </ScrollView>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssign(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}

export default TeamManagePage
