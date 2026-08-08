import { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Sparkles, Minus, Plus, CircleAlert } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/textarea'
import { getCustomers, saveCustomers, getSettings, type Customer } from '@/utils/store'

const PACKAGES = [
  { value: '套餐1', label: '套餐1 (39.8元, 2桶)', bottles: 2 },
  { value: '套餐2', label: '套餐2 (79.6元, 4桶)', bottles: 4 },
  { value: '套餐3', label: '套餐3 (119.6元, 6桶)', bottles: 6 },
  { value: '套餐4', label: '套餐4 (199元, 10桶)', bottles: 10 },
  { value: '套餐5', label: '套餐5 (318.6元, 16桶)', bottles: 16 },
  { value: '荐面礼套餐一', label: '荐面礼套餐一 (398元, 20桶)', bottles: 20 },
  { value: '荐面礼套餐二', label: '荐面礼套餐二 (796元, 40桶)', bottles: 40 },
  { value: '散订', label: '散订/自定义', bottles: 0 },
]

const OrderEntryPage = () => {
  const router = useRouter()
  const settings = getSettings()

  const [community, setCommunity] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [wechat, setWechat] = useState('')
  const [inGroup, setInGroup] = useState('是')
  const [packageType, setPackageType] = useState(settings.defaultPackage)
  const [totalBottles, setTotalBottles] = useState(6)
  const [giftBottles, setGiftBottles] = useState(0)
  const [address, setAddress] = useState('')
  const [existingCustomer, setExistingCustomer] = useState<Customer | null>(null)
  const [showAI, setShowAI] = useState(false)

  useEffect(() => {
    if (router.params.name) setName(router.params.name)
    if (router.params.phone) setPhone(router.params.phone)
  }, [])

  useEffect(() => {
    if (!name && !phone) { setExistingCustomer(null); return }
    const customers = getCustomers()
    const found = customers.find(c => (name && c.name === name) || (phone && c.phone === phone))
    setExistingCustomer(found || null)
    if (found && !router.params.name) {
      setWechat(found.wechat || '')
      setAddress(found.address || '')
      setCommunity(found.community || '')
      setInGroup(found.inGroup || '是')
    }
  }, [name, phone])

  const handlePackageChange = (pkg: string) => {
    setPackageType(pkg)
    const p = PACKAGES.find(x => x.value === pkg)
    if (p && p.bottles > 0) setTotalBottles(p.bottles)
  }

  const adjustBottles = (delta: number) => {
    setTotalBottles(v => Math.max(1, v + delta))
  }
  const adjustGift = (delta: number) => {
    setGiftBottles(v => Math.max(0, v + delta))
  }

  const resetForm = () => {
    setCommunity('')
    setName('')
    setPhone('')
    setWechat('')
    setInGroup('是')
    setPackageType(settings.defaultPackage)
    setTotalBottles(6)
    setGiftBottles(0)
    setAddress('')
    setExistingCustomer(null)
    setShowAI(false)
  }

  const submitOrder = () => {
    if (!name || !phone || !address || !community) {
      Taro.showToast({ title: '请填写必填项', icon: 'none' })
      return
    }
    const total = totalBottles + giftBottles
    if (total <= 0) {
      Taro.showToast({ title: '购买或赠送桶数必须大于0', icon: 'none' })
      return
    }
    const customers = getCustomers()
    const existing = customers.find(c => c.name === name || c.phone === phone)
    if (existing) {
      existing.balance += total
      existing.totalBottles += total
      existing.address = address
      existing.community = community
      existing.lastPackage = packageType
      saveCustomers(customers)
      Taro.showToast({ title: `老客户 ${name} 录入成功`, icon: 'success' })
    } else {
      const newCustomer: Customer = {
        id: Date.now(),
        name, phone, wechat, inGroup, address, community,
        balance: total, totalBottles: total,
        lastDeliveryDate: new Date().toISOString(),
        lastPackage: packageType,
        assignedTo: null,
        deliveryHistory: [],
        deliveryPref: '',
        notes: '',
      }
      customers.push(newCustomer)
      saveCustomers(customers)
      Taro.showToast({ title: `新客户 ${name} 录入成功`, icon: 'success' })
    }
    resetForm()
    setTimeout(() => Taro.navigateBack(), 500)
  }

  const communities = [...new Set(getCustomers().map(c => c.community))].sort()

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* AI 识别入口 */}
        {!showAI ? (
          <Button
            variant="outline"
            className="w-full mb-4 border-dashed border-blue-300 text-blue-500"
            onClick={() => setShowAI(true)}
          >
            <Sparkles size={16} color="#333" className="mr-2" />
            使用 AI 智能识别
          </Button>
        ) : (
          <Card className="mb-4 p-4 border-blue-100">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-sm font-bold text-blue-500">AI 智能识别</Text>
              <Button variant="ghost" size="sm" onClick={() => setShowAI(false)}>关闭</Button>
            </View>
            <View className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center bg-gray-50">
              <Sparkles size={28} color="#bbb" className="mx-auto mb-2" />
              <Text className="block text-sm text-gray-500">点击上传图片</Text>
              <Text className="block text-xs text-gray-400 mt-1">支持聊天截图、手写单照片</Text>
            </View>
          </Card>
        )}

        {/* 老客户提示 */}
        {existingCustomer && (
          <Alert className="mb-4 border-blue-200 bg-blue-50">
            <CircleAlert size={16} color="#1890FF" className="text-blue-500" />
            <AlertDescription>
              <Text className="text-sm">
                检测到老客户 <Text className="font-bold">{existingCustomer.name}</Text>，当前剩余 <Text className="font-bold text-blue-500">{existingCustomer.balance}</Text> 桶
              </Text>
            </AlertDescription>
          </Alert>
        )}

        {/* 表单 */}
        <View className="mb-4">
          <Text className="block text-sm text-gray-600 font-medium mb-2">所属小区/区域 *</Text>
          <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
            <Input
              className="w-full bg-transparent text-sm border-none p-0"
              placeholder="例如: 朝阳区"
              value={community}
              onInput={e => setCommunity(e.detail.value)}
            />
          </View>
          {communities.length > 0 && (
            <View className="flex flex-wrap gap-1 mt-2">
              {communities.map(c => (
                <Badge key={c} variant="secondary" className="cursor-pointer text-xs" onClick={() => setCommunity(c)}>{c}</Badge>
              ))}
            </View>
          )}
        </View>

        <View className="mb-4">
          <Text className="block text-sm text-gray-600 font-medium mb-2">用户姓名 *</Text>
          <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
            <Input
              className="w-full bg-transparent text-sm border-none p-0"
              placeholder="输入姓名自动检索老客户"
              value={name}
              onInput={e => setName(e.detail.value)}
            />
          </View>
        </View>

        <View className="flex gap-3 mb-4">
          <View className="flex-1">
            <Text className="block text-sm text-gray-600 font-medium mb-2">手机号 *</Text>
            <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
              <Input
                className="w-full bg-transparent text-sm border-none p-0"
                placeholder="联系电话"
                type="number"
                value={phone}
                onInput={e => setPhone(e.detail.value)}
              />
            </View>
          </View>
          <View className="flex-1">
            <Text className="block text-sm text-gray-600 font-medium mb-2">微信号</Text>
            <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
              <Input
                className="w-full bg-transparent text-sm border-none p-0"
                placeholder="选填"
                value={wechat}
                onInput={e => setWechat(e.detail.value)}
              />
            </View>
          </View>
        </View>

        <View className="mb-4">
          <Text className="block text-sm text-gray-600 font-medium mb-2">是否在微信群</Text>
          <View className="flex gap-4 py-2">
            <View className="flex items-center gap-2" onClick={() => setInGroup('是')}>
              <View className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inGroup === '是' ? 'border-blue-500' : 'border-gray-300'}`}>
                {inGroup === '是' && <View className="w-2 h-2 rounded-full bg-blue-500" />}
              </View>
              <Text className="text-sm">是</Text>
            </View>
            <View className="flex items-center gap-2" onClick={() => setInGroup('否')}>
              <View className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inGroup === '否' ? 'border-blue-500' : 'border-gray-300'}`}>
                {inGroup === '否' && <View className="w-2 h-2 rounded-full bg-blue-500" />}
              </View>
              <Text className="text-sm">否</Text>
            </View>
          </View>
        </View>

        <View className="mb-4">
          <Text className="block text-sm text-gray-600 font-medium mb-2">套餐类型</Text>
          <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
            <View className="flex flex-wrap gap-2">
              {PACKAGES.map(p => (
                <Badge
                  key={p.value}
                  variant={packageType === p.value ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handlePackageChange(p.value)}
                >
                  {p.value}
                </Badge>
              ))}
            </View>
          </View>
        </View>

        <View className="flex gap-3 mb-4">
          <View className="flex-1">
            <Text className="block text-sm text-gray-600 font-medium mb-2">购买桶数 *</Text>
            <View className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white">
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-none" onClick={() => adjustBottles(-1)}>
                <Minus size={16} color="#333" />
              </Button>
              <View className="flex-1 text-center">
                <Text className="block text-base font-bold">{totalBottles}</Text>
              </View>
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-none" onClick={() => adjustBottles(1)}>
                <Plus size={16} color="#333" />
              </Button>
            </View>
          </View>
          <View className="flex-1">
            <Text className="block text-sm text-gray-600 font-medium mb-2">赠送桶数</Text>
            <View className="flex items-center border border-amber-300 rounded-md overflow-hidden bg-white">
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-none text-amber-500" onClick={() => adjustGift(-1)}>
                <Minus size={16} color="#333" />
              </Button>
              <View className="flex-1 text-center">
                <Text className="block text-base font-bold text-amber-500">{giftBottles}</Text>
              </View>
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-none text-amber-500" onClick={() => adjustGift(1)}>
                <Plus size={16} color="#333" />
              </Button>
            </View>
          </View>
        </View>

        <View className="mb-6">
          <Text className="block text-sm text-gray-600 font-medium mb-2">配送地址 *</Text>
          <View className="bg-white border border-gray-200 rounded-md p-3">
            <Textarea
              className="w-full bg-transparent text-sm border-none p-0"
              placeholder="详细配送地址"
              style={{ width: '100%', minHeight: '60px', backgroundColor: 'transparent' }}
              value={address}
              onInput={e => setAddress(e.detail.value)}
            />
          </View>
        </View>

        <View className="flex gap-3 mb-8">
          <Button variant="outline" className="flex-1" onClick={resetForm}>重置</Button>
          <Button className="flex-1" onClick={submitOrder}>录入</Button>
        </View>
      </ScrollView>
    </View>
  )
}

export default OrderEntryPage
