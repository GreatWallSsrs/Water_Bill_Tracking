import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { History, Undo2, Minus, Plus as PlusIcon, ChevronRight } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { getCustomers, saveCustomers, getSettings, type Customer } from '@/utils/store'

const CustomerDetailPage = () => {
  const router = useRouter()
  const customerId = Number(router.params.id)
  const settings = getSettings()

  const [customer, setCustomer] = useState<Customer | null>(null)
  const [deliveryAmount, setDeliveryAmount] = useState(0)
  const [deliveryUnit, setDeliveryUnit] = useState<'bucket' | 'case'>('bucket')
  const [deliveryRemark, setDeliveryRemark] = useState('')
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showUndoConfirm, setShowUndoConfirm] = useState(false)

  useEffect(() => {
    loadCustomer()
  }, [customerId])

  const loadCustomer = () => {
    const list = getCustomers()
    const c = list.find(x => x.id === customerId)
    if (c) setCustomer({ ...c })
  }

  const saveCustomerData = (updated: Customer) => {
    const list = getCustomers()
    const idx = list.findIndex(x => x.id === updated.id)
    if (idx >= 0) {
      list[idx] = updated
      saveCustomers(list)
    }
    setCustomer({ ...updated })
  }

  if (!customer) {
    return (
      <View className="flex items-center justify-center h-full">
        <Text className="block text-gray-400">客户不存在</Text>
      </View>
    )
  }

  const personalDaysText = customer.daysPerBottle ? `${customer.daysPerBottle}天/桶 (自定义)` : `${settings.daysPerBottle}天/桶 (默认)`
  const maxBuckets = customer.balance
  const maxCases = Math.floor(customer.balance / settings.bucketsPerCase)

  const adjustDelivery = (delta: number) => {
    let v = deliveryAmount + delta
    const max = deliveryUnit === 'case' ? maxCases : maxBuckets
    if (v < 0) v = 0
    if (v > max) v = max
    setDeliveryAmount(v)
  }

  const handleUnitChange = (unit: 'bucket' | 'case') => {
    if (unit === 'case') {
      setDeliveryAmount(Math.floor(deliveryAmount / settings.bucketsPerCase))
    } else {
      setDeliveryAmount(deliveryAmount * settings.bucketsPerCase)
    }
    setDeliveryUnit(unit)
  }

  const actualBottles = deliveryUnit === 'case' ? deliveryAmount * settings.bucketsPerCase : deliveryAmount

  const executeDelivery = () => {
    if (actualBottles <= 0 || actualBottles > customer.balance) return
    const updated = { ...customer }
    updated.balance -= actualBottles
    updated.lastDeliveryDate = new Date().toISOString()
    const now = new Date()
    const ds = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    updated.deliveryHistory = [...(updated.deliveryHistory || []), {
      id: Date.now(),
      date: ds,
      amount: deliveryAmount,
      unit: deliveryUnit === 'case' ? '件' : '桶',
      actualBottles,
      remark: deliveryRemark,
    }]
    saveCustomerData(updated)
    setDeliveryAmount(0)
    setDeliveryRemark('')
    setShowConfirmDialog(false)
    Taro.showToast({ title: '配送成功', icon: 'success' })
  }

  const undoLastDelivery = () => {
    if (!customer.deliveryHistory || customer.deliveryHistory.length === 0) return
    const sorted = [...customer.deliveryHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const last = sorted[0]
    const updated = { ...customer }
    updated.balance += last.actualBottles
    updated.deliveryHistory = customer.deliveryHistory.filter(h => h.id !== last.id)
    saveCustomerData(updated)
    setShowUndoConfirm(false)
    Taro.showToast({ title: '已撤销', icon: 'success' })
  }

  const sortedHistory = [...(customer.deliveryHistory || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const goEditProfile = () => {
    Taro.navigateTo({ url: `/pages/customer-profiles/index?editId=${customer.id}` })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* 头部信息卡 */}
        <Card className="mb-4 p-4">
          <View className="flex gap-3">
            <View className="w-20 h-20 rounded-lg bg-blue-50 border border-blue-200 flex flex-col items-center justify-center shrink-0">
              <Text className="block text-2xl font-extrabold text-blue-500 leading-none">{customer.balance}</Text>
              <Text className="block text-xs text-blue-500 mt-1">余量</Text>
            </View>
            <View className="w-20 h-20 rounded-lg bg-green-50 border border-green-200 flex flex-col items-center justify-center shrink-0">
              <Text className="block text-2xl font-extrabold text-green-500 leading-none">{customer.totalBottles}</Text>
              <Text className="block text-xs text-green-500 mt-1">总购水</Text>
            </View>
            <View className="flex-1 flex flex-col justify-center gap-1">
              <View className="flex text-sm">
                <Text className="block w-12 text-gray-500 shrink-0">姓名</Text>
                <Text className="block font-medium">{customer.name}</Text>
              </View>
              <View className="flex text-sm">
                <Text className="block w-12 text-gray-500 shrink-0">电话</Text>
                <Text className="block font-medium">{customer.phone}</Text>
              </View>
              <View className="flex text-sm">
                <Text className="block w-12 text-gray-500 shrink-0">微信</Text>
                <Text className="block font-medium text-cyan-600">{customer.wechat || '-'}</Text>
              </View>
            </View>
          </View>
          <Separator className="my-3" />
          <View className="flex flex-col gap-1">
            <View className="flex text-sm">
              <Text className="block w-12 text-gray-500 shrink-0">地址</Text>
              <Text className="block flex-1">{customer.address}</Text>
            </View>
            <View className="flex text-sm">
              <Text className="block w-12 text-gray-500 shrink-0">习惯</Text>
              <Text className="block text-cyan-600">{personalDaysText}</Text>
            </View>
            <View className="flex text-sm">
              <Text className="block w-12 text-gray-500 shrink-0">偏好</Text>
              <Text className="block text-amber-600">{customer.deliveryPref || '无特殊要求'}</Text>
            </View>
            <View className="flex text-sm">
              <Text className="block w-12 text-gray-500 shrink-0">备注</Text>
              <Text className="block flex-1 text-xs text-gray-600">{customer.notes || '无'}</Text>
            </View>
          </View>
        </Card>

        {/* 配送操作 */}
        <Card className="mb-4 p-4 border-blue-100">
          <View className="flex items-center gap-3 bg-gray-50 rounded-lg p-3 mb-3">
            <Text className="block text-sm font-bold shrink-0">本次配送</Text>
            <View className="flex items-center border border-gray-300 rounded-md overflow-hidden bg-white">
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded-none text-red-500" onClick={() => adjustDelivery(-1)}>
                <Minus size={16} color="#333" />
              </Button>
              <View className="w-9 h-8 flex items-center justify-center border-x border-gray-200">
                <Text className="block text-sm font-bold text-center">{deliveryAmount}</Text>
              </View>
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded-none text-green-500" onClick={() => adjustDelivery(1)}>
                <PlusIcon size={16} color="#333" />
              </Button>
              <View
                className="h-8 px-2 flex items-center bg-blue-50 border-l border-blue-200"
                onClick={() => handleUnitChange(deliveryUnit === 'bucket' ? 'case' : 'bucket')}
              >
                <Text className="text-xs font-bold text-blue-500">
                  {deliveryUnit === 'bucket' ? '桶' : '件'}
                </Text>
                <ChevronRight size={12} color="#1890FF" />
              </View>
            </View>
          </View>
          <View className="mb-3">
            <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
              <Input
                className="w-full bg-transparent text-sm border-none p-0"
                placeholder="备注: 如放门口、周末送..."
                value={deliveryRemark}
                onInput={e => setDeliveryRemark(e.detail.value)}
              />
            </View>
          </View>
          {customer.balance <= 0 ? (
            <Button className="w-full border-dashed border-blue-500 text-blue-500" variant="outline" onClick={() => {
              Taro.navigateTo({ url: `/pages/order-entry/index?name=${customer.name}&phone=${customer.phone}` })
            }}
            >
              水已送完，继续录入订单
            </Button>
          ) : (
            <Button
              className="w-full"
              disabled={deliveryAmount <= 0}
              onClick={() => setShowConfirmDialog(true)}
            >
              确认配送
            </Button>
          )}
        </Card>

        {/* 配送记录 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center justify-between mb-4">
            <View className="flex items-center gap-2">
              <History size={16} color="#1890FF" />
              <Text className="block text-sm font-bold">配送记录</Text>
            </View>
            {sortedHistory.length > 0 && (
              <Button variant="ghost" size="sm" className="text-red-500 text-xs" onClick={() => setShowUndoConfirm(true)}>
                <Undo2 size={12} color="#333" className="mr-1" />
                撤销上次
              </Button>
            )}
          </View>
          {sortedHistory.length === 0 ? (
            <View className="text-center py-6">
              <Text className="block text-gray-400 text-sm">暂无配送记录</Text>
            </View>
          ) : (
            <View className="pl-5 border-l-2 border-gray-100">
              {sortedHistory.map((h, idx) => (
                <View key={h.id} className="relative mb-4 last:mb-0">
                  <View className={`absolute -left-7 top-1 w-3 h-3 rounded-full border-2 ${idx === 0 ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300'}`} />
                  <Card className={`p-3 ${idx === 0 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100'}`}>
                    <View className="flex justify-between text-xs text-gray-500 mb-1">
                      <Text className="block">{h.date}</Text>
                      <Text className="block font-bold text-green-500 text-sm">-{h.amount} {h.unit}</Text>
                    </View>
                    {h.remark ? (
                      <View className="bg-white border border-dashed border-gray-200 rounded px-2 py-1 mt-1">
                        <Text className="block text-xs text-gray-600">{h.remark}</Text>
                      </View>
                    ) : null}
                    <Text className="block text-xs text-gray-400 mt-1 text-right">实扣 {h.actualBottles} 桶</Text>
                  </Card>
                </View>
              ))}
            </View>
          )}
        </Card>

        <View className="text-right mb-6">
          <Button variant="outline" size="sm" onClick={goEditProfile}>
            编辑档案
          </Button>
        </View>
      </ScrollView>

      {/* 配送确认弹窗 */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认配送</DialogTitle>
          </DialogHeader>
          <View className="py-4 text-center">
            <Text className="block text-sm text-gray-600">请确认配送数量是否正确？</Text>
            <View className="bg-blue-50 rounded-lg p-3 my-3">
              <Text className="block text-lg font-bold text-blue-500">
                本次配送：{deliveryAmount} {deliveryUnit === 'case' ? '件' : '桶'} ({actualBottles} 桶)
              </Text>
            </View>
            <Text className="block text-xs text-gray-500">扣除后剩余：{customer.balance - actualBottles} 桶</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>取消</Button>
            <Button onClick={executeDelivery}>确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 撤销确认弹窗 */}
      <Dialog open={showUndoConfirm} onOpenChange={setShowUndoConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>撤销配送</DialogTitle>
          </DialogHeader>
          <View className="py-4 text-center">
            <Text className="block text-sm text-gray-600">确定要撤销上一次配送记录吗？</Text>
            <Text className="block text-sm text-gray-600 mt-1">这将把水退回客户余额。</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUndoConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={undoLastDelivery}>确认撤销</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}

export default CustomerDetailPage
