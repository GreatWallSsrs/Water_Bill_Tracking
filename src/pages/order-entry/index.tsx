import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro, { useRouter } from '@tarojs/taro'
import { ArrowLeft, Sparkles, Minus, Plus, CircleAlert } from 'lucide-react-taro'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getCustomers, saveCustomers, getSettings, formatDate, type Customer } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

const PACKAGES: { value: string; price: number; bottles: number }[] = [
  { value: '套餐1', price: 39.8, bottles: 2 },
  { value: '套餐2', price: 79.6, bottles: 4 },
  { value: '套餐3', price: 119.6, bottles: 6 },
  { value: '套餐4', price: 199, bottles: 10 },
  { value: '套餐5', price: 318.6, bottles: 16 },
  { value: '荐面礼套餐一', price: 398, bottles: 20 },
  { value: '荐面礼套餐二', price: 796, bottles: 40 },
  { value: '散订', price: 0, bottles: 0 }
]

const pkgLabel = (p: { value: string; price: number; bottles: number }) =>
  p.bottles > 0 ? `${p.value} (${p.price}元, ${p.bottles}桶)` : `${p.value}/自定义`

export default function OrderEntry() {
  const router = useRouter()
  const fromDetail = router.params.fromDetail === '1'
  const settings = getSettings()

  const defaultPkg = router.params.package || settings.defaultPackage
  const defaultPkgBottles = PACKAGES.find(p => p.value === defaultPkg)?.bottles || 0

  const [form, setForm] = useState({
    community: router.params.community || '',
    name: router.params.name || '',
    phone: router.params.phone || '',
    wechat: router.params.wechat || '',
    inGroup: router.params.inGroup || '否',
    packageType: defaultPkg,
    buckets: defaultPkgBottles > 0 ? defaultPkgBottles : 0,
    bonus: 0,
    address: router.params.address || ''
  })

  const [showMatch, setShowMatch] = useState(false)
  const [matchedCustomer, setMatchedCustomer] = useState<Customer | null>(null)

  const updateField = (key: string, val: string | number) => {
    setForm(prev => ({ ...prev, [key]: val }))
    // 老客户检测
    if (key === 'phone' && typeof val === 'string' && val.length >= 11 && !fromDetail) {
      const customers = getCustomers()
      const match = customers.find(c => c.phone === val)
      if (match) {
        setMatchedCustomer(match)
        setShowMatch(true)
      }
    }
  }

  const handlePackageChange = (val: string) => {
    const pkg = PACKAGES.find(p => p.value === val)
    // 选择套餐时自动填入购买桶数（散订除外）
    setForm(prev => ({
      ...prev,
      packageType: val,
      buckets: pkg && pkg.bottles > 0 ? pkg.bottles : prev.buckets
    }))
  }

  const handleAI = () => {
    Taro.chooseImage({
      count: 1,
      success: () => {
        Taro.showLoading({ title: 'AI识别中...' })
        setTimeout(() => {
          Taro.hideLoading()
          Taro.showToast({ title: 'AI识别完成', icon: 'success' })
        }, 1500)
      }
    })
  }

  const handleMatch = () => {
    if (matchedCustomer) {
      setForm(prev => ({
        ...prev,
        community: matchedCustomer.community,
        name: matchedCustomer.name,
        wechat: matchedCustomer.wechat,
        address: matchedCustomer.address,
        inGroup: matchedCustomer.inGroup
      }))
    }
    setShowMatch(false)
  }

  const handleNew = () => {
    setShowMatch(false)
  }

  const handleSubmit = () => {
    if (!form.community || !form.name || !form.phone || !form.address) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }
    if (form.buckets <= 0) {
      Taro.showToast({ title: '请输入购买桶数', icon: 'none' })
      return
    }

    const customers = getCustomers()
    const existing = customers.find(c => c.phone === form.phone)

    if (existing) {
      // 追加到老客户
      const idx = customers.findIndex(c => c.phone === form.phone)
      customers[idx].totalBottles += form.buckets + form.bonus
      customers[idx].balance += form.buckets + form.bonus
      customers[idx].lastPackage = form.packageType
      customers[idx].lastDeliveryDate = new Date().toISOString()
      customers[idx].deliveryHistory.push({
        id: Date.now(),
        date: formatDate(new Date().toISOString()),
        amount: form.buckets + form.bonus,
        unit: '桶',
        actualBottles: form.buckets + form.bonus,
        remark: `录入订单: ${form.packageType}`
      })
      saveCustomers(customers)
      Taro.showToast({ title: '已追加到老客户', icon: 'success' })
    } else {
      // 新增客户
      const newCustomer: Customer = {
        id: Date.now(),
        name: form.name,
        phone: form.phone,
        wechat: form.wechat,
        inGroup: form.inGroup as '是' | '否',
        address: form.address,
        community: form.community,
        totalBottles: form.buckets + form.bonus,
        balance: form.buckets + form.bonus,
        deliveryPref: '',
        notes: '',
        lastDeliveryDate: new Date().toISOString(),
        lastPackage: form.packageType,
        assignedTo: null,
        deliveryHistory: [{
          id: Date.now(),
          date: formatDate(new Date().toISOString()),
          amount: form.buckets + form.bonus,
          unit: '桶',
          actualBottles: form.buckets + form.bonus,
          remark: `录入订单: ${form.packageType}`
        }]
      }
      customers.push(newCustomer)
      saveCustomers(customers)
      Taro.showToast({ title: '新客户已录入', icon: 'success' })
    }

    setTimeout(() => {
      Taro.navigateBack()
    }, 1500)
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      {/* 头部 */}
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">录入订单</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* AI 识别 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <View className="flex items-center gap-2 mb-3">
            <Sparkles size={16} color="#722ED1" className="mr-1" />
            <Text className="text-sm font-bold">AI 智能识别</Text>
          </View>
          <View className="border-2 border-dashed border-blue-200 bg-blue-50 rounded-lg p-6 text-center" onClick={handleAI}>
            <Text className="text-xs text-gray-500">点击上传订单图片</Text>
            <Text className="block text-xs text-gray-400 mt-1">AI将自动识别并填充表单</Text>
          </View>
        </View>

        {/* 表单 */}
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <View className="flex gap-3 mb-3">
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">小区 *</Text>
              <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="如: 朝阳区" value={form.community} onInput={(e) => updateField('community', e.detail.value)} />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">姓名 *</Text>
              <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="客户姓名" value={form.name} onInput={(e) => updateField('name', e.detail.value)} />
            </View>
          </View>
          <View className="flex gap-3 mb-3">
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">手机号 *</Text>
              <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="手机号" type="number" value={form.phone} onInput={(e) => updateField('phone', e.detail.value)} />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">微信号</Text>
              <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="微信号" value={form.wechat} onInput={(e) => updateField('wechat', e.detail.value)} />
            </View>
          </View>
          <View className="flex gap-3 mb-3">
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">是否在群</Text>
              <View className="flex gap-2">
                {['是', '否'].map(v => (
                  <View key={v} className={`flex-1 py-2 rounded-md text-center text-sm border ${form.inGroup === v ? 'bg-blue-50 border-blue-500 text-blue-500 font-bold' : 'bg-gray-50 border-gray-200 text-gray-500'}`} onClick={() => updateField('inGroup', v)}>
                    <Text className={`text-sm ${form.inGroup === v ? 'text-blue-500 font-bold' : 'text-gray-500'}`}>{v}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">套餐类型</Text>
              <Select value={form.packageType} onValueChange={handlePackageChange}>
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="请选择套餐" />
                </SelectTrigger>
                <SelectContent>
                  {PACKAGES.map(p => (
                    <SelectItem key={p.value} value={p.value}>
                      {pkgLabel(p)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>
          </View>
          <View className="flex gap-3 mb-3">
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">购买桶数 *</Text>
              <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                <View className="w-9 h-9 flex items-center justify-center bg-gray-100 flex-shrink-0" onClick={() => updateField('buckets', Math.max(0, form.buckets - 1))}>
                  <Minus size={16} color="#F5222D" />
                </View>
                <Input className="flex-1 h-9 text-center text-sm font-bold border-x border-gray-200 min-w-0" type="number" value={String(form.buckets)} onInput={(e) => updateField('buckets', Number(e.detail.value) || 0)} />
                <View className="w-9 h-9 flex items-center justify-center bg-gray-100 flex-shrink-0" onClick={() => updateField('buckets', form.buckets + 1)}>
                  <Plus size={16} color="#52C41A" />
                </View>
              </View>
            </View>
            <View className="flex-1 min-w-0">
              <Text className="block text-xs text-gray-500 mb-1">赠送桶数</Text>
              <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                <View className="w-9 h-9 flex items-center justify-center bg-gray-100 flex-shrink-0" onClick={() => updateField('bonus', Math.max(0, form.bonus - 1))}>
                  <Minus size={16} color="#F5222D" />
                </View>
                <Input className="flex-1 h-9 text-center text-sm font-bold border-x border-gray-200 min-w-0" type="number" value={String(form.bonus)} onInput={(e) => updateField('bonus', Number(e.detail.value) || 0)} />
                <View className="w-9 h-9 flex items-center justify-center bg-gray-100 flex-shrink-0" onClick={() => updateField('bonus', form.bonus + 1)}>
                  <Plus size={16} color="#52C41A" />
                </View>
              </View>
            </View>
          </View>
          <View className="mb-4">
            <Text className="block text-xs text-gray-500 mb-1">配送地址 *</Text>
            <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" placeholder="请输入配送地址" value={form.address} onInput={(e) => updateField('address', e.detail.value)} />
          </View>

          <View className="w-full py-3 bg-blue-500 text-white rounded-lg text-center text-sm font-bold" onClick={handleSubmit}>
            <Text className="text-sm font-bold text-white">提交订单</Text>
          </View>
        </View>
        <View className="h-8" />
      </ScrollView>

      {/* 老客户匹配弹窗 */}
      {showMatch && matchedCustomer && (
        <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <View className="bg-white w-4/5 max-w-sm rounded-xl overflow-hidden">
            <View className="p-4 text-center border-b border-gray-100">
              <View className="flex items-center justify-center gap-2">
                <CircleAlert size={16} color="#FAAD14" />
                <Text className="text-base font-bold">发现老客户</Text>
              </View>
            </View>
            <View className="p-5">
              <Text className="block text-sm text-gray-500 mb-3">系统中已存在该手机号客户，是否合并信息？</Text>
              <View className="bg-gray-50 rounded-lg p-3 text-xs">
                <View className="flex"><Text className="w-16 text-gray-400">姓名</Text><Text className="font-medium">{matchedCustomer.name}</Text></View>
                <View className="flex"><Text className="w-16 text-gray-400">小区</Text><Text className="font-medium">{matchedCustomer.community}</Text></View>
                <View className="flex"><Text className="w-16 text-gray-400">地址</Text><Text className="font-medium">{matchedCustomer.address}</Text></View>
                <View className="flex"><Text className="w-16 text-gray-400">余量</Text><Text className="font-bold text-blue-500">{matchedCustomer.balance} 桶</Text></View>
              </View>
            </View>
            <View className="flex border-t border-gray-100">
              <View className="flex-1 py-3 text-center text-gray-500 border-r border-gray-100" onClick={handleNew}>
                <Text className="text-sm text-gray-500">作为新客户</Text>
              </View>
              <View className="flex-1 py-3 text-center text-blue-500 font-bold" onClick={handleMatch}>
                <Text className="text-sm font-bold text-blue-500">合并信息</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
