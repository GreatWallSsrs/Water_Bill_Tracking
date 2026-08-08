import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { ArrowLeft, Minus, Plus, History, Undo2, Clock, Pen } from 'lucide-react-taro'
import { getCustomerById, getSettings, saveCustomers, getCustomers, formatDate, type Customer } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function CustomerDetail() {
  const router = useRouter()
  const id = Number(router.params.id)
  const [customer, setCustomer] = useState<Customer | undefined>(getCustomerById(id))
  const [deliveryAmount, setDeliveryAmount] = useState(0)
  const [deliveryUnit, setDeliveryUnit] = useState<'bucket' | 'case'>('bucket')
  const [deliveryRemark, setDeliveryRemark] = useState('')
  const [showModal, setShowModal] = useState(false)

  const settings = getSettings()
  if (!customer) return <View className="p-4"><Text className="text-gray-400">客户不存在</Text></View>

  const cu = customer
  const personalDaysText = cu.daysPerBottle ? `${cu.daysPerBottle}天/桶 (自定义)` : `${settings.daysPerBottle}天/桶 (默认)`
  const prefText = cu.deliveryPref || '无特殊要求'
  const notesText = cu.notes || '无'

  const maxByUnit = deliveryUnit === 'case' ? Math.floor(cu.balance / settings.bucketsPerCase) : cu.balance

  const adjustDelivery = (d: number) => {
    let v = deliveryAmount + d
    if (v < 0) v = 0
    if (v > maxByUnit) v = maxByUnit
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

  const openDeliveryModal = () => {
    if (deliveryAmount <= 0) {
      Taro.showToast({ title: '请先选择配送数量', icon: 'none' })
      return
    }
    setShowModal(true)
  }

  const executeDelivery = () => {
    const actualBottles = deliveryUnit === 'case' ? deliveryAmount * settings.bucketsPerCase : deliveryAmount
    if (actualBottles > cu.balance) {
      Taro.showToast({ title: '数据异常', icon: 'none' })
      setShowModal(false)
      return
    }
    const customers = getCustomers()
    const idx = customers.findIndex(c => c.id === cu.id)
    if (idx >= 0) {
      customers[idx].balance -= actualBottles
      customers[idx].lastDeliveryDate = new Date().toISOString()
      const now = new Date()
      const ds = formatDate(now.toISOString())
      customers[idx].deliveryHistory.push({
        id: Date.now(),
        date: ds,
        amount: deliveryAmount,
        unit: deliveryUnit === 'case' ? '件' : '桶',
        actualBottles,
        remark: deliveryRemark
      })
      saveCustomers(customers)
      setCustomer(customers[idx])
    }
    setDeliveryAmount(0)
    setDeliveryRemark('')
    setShowModal(false)
    Taro.showToast({ title: '配送成功', icon: 'success' })
  }

  const undoLastDelivery = () => {
    if (!cu.deliveryHistory || cu.deliveryHistory.length === 0) return
    Taro.showModal({
      title: '确认撤销',
      content: '确定要撤销上一次配送记录吗？这将把水退回客户余额。',
      success: (res) => {
        if (res.confirm) {
          const customers = getCustomers()
          const idx = customers.findIndex(c => c.id === cu.id)
          if (idx >= 0 && customers[idx].deliveryHistory.length > 0) {
            let latestIndex = 0
            let latestTime = 0
            customers[idx].deliveryHistory.forEach((h, i) => {
              const t = new Date(h.date).getTime()
              if (t > latestTime) { latestTime = t; latestIndex = i }
            })
            const lastRecord = customers[idx].deliveryHistory[latestIndex]
            customers[idx].balance += lastRecord.actualBottles
            customers[idx].deliveryHistory.splice(latestIndex, 1)
            saveCustomers(customers)
            setCustomer({ ...customers[idx] })
            Taro.showToast({ title: '已撤销', icon: 'success' })
          }
        }
      }
    })
  }

  const goToEntry = () => {
    Taro.navigateTo({ url: `/pages/order-entry/index?fromDetail=1&name=${cu.name}&phone=${cu.phone}&wechat=${cu.wechat || ''}&address=${cu.address}&community=${cu.community}&inGroup=${cu.inGroup}&package=${cu.lastPackage || ''}` })
  }

  const goEditProfile = () => {
    Taro.navigateTo({ url: `/pages/customer-profiles/index?editId=${cu.id}` })
  }

  const sortedHistory = [...(cu.deliveryHistory || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const actualBottlesForModal = deliveryUnit === 'case' ? deliveryAmount * settings.bucketsPerCase : deliveryAmount

  return (
    <View className="flex flex-col h-full bg-gray-50">
      {/* 头部 */}
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">客户详情</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 头部卡片 */}
        <View className="bg-white rounded-xl p-4 shadow-sm flex gap-3 mb-4">
          <View className="w-20 h-20 flex flex-col items-center justify-center bg-blue-50 rounded-lg border border-blue-200 flex-shrink-0">
            <Text className="text-2xl font-extrabold text-blue-500">{cu.totalBottles}</Text>
            <Text className="text-xs text-blue-500">桶</Text>
            <Text className="text-xs text-gray-400">总购水</Text>
          </View>
          <View className="w-20 h-20 flex flex-col items-center justify-center bg-green-50 rounded-lg border border-green-200 flex-shrink-0">
            <Text className="text-2xl font-extrabold text-blue-500">{cu.balance}</Text>
            <Text className="text-xs text-blue-500">桶</Text>
            <Text className="text-xs text-gray-400">余量</Text>
          </View>
          <View className="flex-1 flex flex-col justify-center gap-1">
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">姓名</Text><Text className="font-medium">{cu.name}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">电话</Text><Text className="font-medium">{cu.phone}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">微信</Text><Text className="font-medium text-cyan-500">{cu.wechat || '-'}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">地址</Text><Text className="font-medium">{cu.address}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">习惯</Text><Text className="font-medium text-cyan-500">{personalDaysText}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">偏好</Text><Text className="font-medium text-amber-700">{prefText}</Text></View>
            <View className="flex text-xs"><Text className="w-12 text-gray-400 flex-shrink-0">备注</Text><Text className="font-medium text-gray-500 text-xs">{notesText}</Text></View>
          </View>
        </View>

        {/* 配送操作区 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4 border border-blue-50">
          <View className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg mb-3">
            <Text className="text-sm font-bold">本次配送</Text>
            <View className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white">
              <View className="w-8 h-8 flex items-center justify-center bg-gray-100" onClick={() => adjustDelivery(-1)}>
                <Minus size={16} color="#F5222D" />
              </View>
              <Text className="w-10 h-8 flex items-center justify-center text-sm font-bold border-x border-gray-100">{deliveryAmount}</Text>
              <View className="w-8 h-8 flex items-center justify-center bg-gray-100" onClick={() => adjustDelivery(1)}>
                <Plus size={16} color="#52C41A" />
              </View>
              <View
                className={`h-8 px-2 flex items-center text-xs font-bold ${deliveryUnit === 'bucket' ? 'bg-blue-50 text-blue-500' : 'bg-blue-50 text-blue-500'} ${cu.balance < settings.bucketsPerCase ? 'opacity-50' : ''}`}
                onClick={() => cu.balance >= settings.bucketsPerCase && handleUnitChange(deliveryUnit === 'bucket' ? 'case' : 'bucket')}
              >
                <Text className="text-xs font-bold text-blue-500">{deliveryUnit === 'bucket' ? '桶' : '件'}</Text>
              </View>
            </View>
          </View>
          <View className="mb-3">
            <input
              className="w-full p-3 border border-gray-200 rounded-md text-sm"
              placeholder="备注: 如放门口、周末送..."
              value={deliveryRemark}
              onInput={(e: any) => setDeliveryRemark(e.detail.value)}
            />
          </View>
          {cu.balance <= 0 ? (
            <View className="w-full py-3 bg-white text-blue-500 border border-dashed border-blue-500 rounded-lg text-center text-sm font-bold" onClick={goToEntry}>
              <Text className="text-sm font-bold text-blue-500">水已送完，请继续录入订单</Text>
            </View>
          ) : (
            <View className="w-full py-3 bg-blue-500 text-white rounded-lg text-center text-sm font-bold" onClick={openDeliveryModal}>
              <Text className="text-sm font-bold text-white">确认配送</Text>
            </View>
          )}
        </View>

        {/* 配送记录 */}
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <View className="flex justify-between items-center mb-4">
            <View className="flex items-center gap-2">
              <History size={16} color="#1890FF" />
              <Text className="text-sm font-bold">配送记录</Text>
            </View>
            {cu.deliveryHistory && cu.deliveryHistory.length > 0 && (
              <View className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-500 border border-red-200 rounded text-xs" onClick={undoLastDelivery}>
                <Undo2 size={12} color="#F5222D" />
                <Text className="text-xs text-red-500">撤销上次</Text>
              </View>
            )}
          </View>

          {sortedHistory.length === 0 ? (
            <View className="text-center py-5">
              <Text className="text-gray-300 text-xs">暂无配送记录</Text>
            </View>
          ) : (
            <View className="pl-5 relative">
              <View className="absolute left-1 top-1 bottom-0 w-px bg-gray-100" />
              {sortedHistory.map((r, i) => (
                <View key={r.id} className="relative pb-5">
                  <View className={`absolute -left-5 top-1 w-3 h-3 rounded-full border-2 ${i === 0 ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300'}`} />
                  <View className={`rounded-lg p-3 border ${i === 0 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100'}`}>
                    <View className="flex justify-between text-xs text-gray-400 mb-1">
                      <View className="flex items-center">
                        <Clock size={10} color="#888" className="mr-1" />
                        <Text className="text-xs text-gray-400">{r.date}</Text>
                      </View>
                      <Text className="text-sm font-bold text-green-500">-{r.amount} {r.unit}</Text>
                    </View>
                    {r.remark ? (
                      <View className="bg-white p-2 rounded border border-dashed border-gray-200 mt-2">
                        <Text className="text-xs text-gray-500">{r.remark}</Text>
                      </View>
                    ) : null}
                    <Text className="block text-xs text-gray-400 mt-1 text-right">实扣 {r.actualBottles} 桶</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 编辑档案按钮 */}
        <View className="mt-4 text-right">
          <View className="inline-flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-500 border border-blue-200 rounded-md text-xs" onClick={goEditProfile}>
            <Pen size={12} color="#1890FF" />
            <Text className="text-xs text-blue-500">编辑档案</Text>
          </View>
        </View>
        <View className="h-8" />
      </ScrollView>

      {/* 确认配送弹窗 */}
      {showModal && (
        <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center" onClick={() => setShowModal(false)}>
          <View className="bg-white w-4/5 max-w-sm rounded-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <View className="p-4 text-center border-b border-gray-100">
              <Text className="text-base font-bold">确认配送</Text>
            </View>
            <View className="p-5 text-center">
              <Text className="text-sm text-gray-500">请确认配送数量是否正确？</Text>
              <View className="text-lg font-bold text-blue-500 my-3 p-3 bg-blue-50 rounded-md">
                本次配送：{deliveryAmount} {deliveryUnit === 'case' ? '件' : '桶'} ({actualBottlesForModal} 桶)
              </View>
              <Text className="text-xs text-gray-400">扣除后剩余：{cu.balance - actualBottlesForModal} 桶</Text>
            </View>
            <View className="flex border-t border-gray-100">
              <View className="flex-1 py-3 text-center text-gray-500 border-r border-gray-100" onClick={() => setShowModal(false)}>
                <Text className="text-sm text-gray-500">取消</Text>
              </View>
              <View className="flex-1 py-3 text-center text-blue-500 font-bold" onClick={executeDelivery}>
                <Text className="text-sm font-bold text-blue-500">确认</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
