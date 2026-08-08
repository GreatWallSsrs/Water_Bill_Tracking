import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro, { useRouter } from '@tarojs/taro'
import { ArrowLeft, Search, Pen, Save } from 'lucide-react-taro'
import { getCustomers, saveCustomers, saveCustomerProfiles } from '@/utils/store'

export default function CustomerProfiles() {
  const router = useRouter()
  const editId = router.params.editId ? Number(router.params.editId) : null
  const [customers, setCustomers] = useState(getCustomers())
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState<number | null>(editId)
  const [editForm, setEditForm] = useState({ wechat: '', daysPerBottle: '', deliveryPref: '', notes: '' })

  const filtered = customers.filter(c =>
    c.name.includes(searchTerm) || c.phone.includes(searchTerm)
  )

  const startEdit = (id: number) => {
    const found = customers.find(item => item.id === id)
    if (found) {
      setEditingId(id)
      setEditForm({
        wechat: found.wechat || '',
        daysPerBottle: found.daysPerBottle ? String(found.daysPerBottle) : '',
        deliveryPref: found.deliveryPref || '',
        notes: found.notes || ''
      })
    }
  }

  const saveEdit = () => {
    if (editingId === null) return
    const updated = customers.map(c => {
      if (c.id === editingId) {
        return {
          ...c,
          wechat: editForm.wechat,
          daysPerBottle: editForm.daysPerBottle ? Number(editForm.daysPerBottle) : undefined,
          deliveryPref: editForm.deliveryPref,
          notes: editForm.notes
        }
      }
      return c
    })
    setCustomers(updated)
    saveCustomers(updated)
    saveCustomerProfiles()
    setEditingId(null)
    Taro.showToast({ title: '已保存', icon: 'success' })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 py-3 flex items-center border-b border-gray-100">
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">客户档案管理</Text>
        <View className="w-8" />
      </View>

      <View className="bg-white px-4 py-2">
        <View className="flex items-center bg-gray-100 rounded-full px-3 py-2 mb-2">
          <Search size={16} color="#888" className="mr-2" />
          <Input className="flex-1 bg-transparent text-sm outline-none border-none" placeholder="搜索客户..." value={searchTerm} onInput={(e) => setSearchTerm(e.detail.value)} />
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {filtered.map(c => (
          <View key={c.id} className="bg-white rounded-xl p-4 shadow-sm mb-3">
            {editingId === c.id ? (
              <View>
                <View className="mb-3">
                  <Text className="block text-xs text-gray-500 mb-1">微信号</Text>
                  <Input className="w-full p-2 border border-gray-200 rounded-md text-sm" value={editForm.wechat} onInput={(e) => setEditForm({ ...editForm, wechat: e.detail.value })} />
                </View>
                <View className="mb-3">
                  <Text className="block text-xs text-gray-500 mb-1">每桶水饮用天数 (自定义)</Text>
                  <Input className="w-full p-2 border border-gray-200 rounded-md text-sm" type="number" value={editForm.daysPerBottle} onInput={(e) => setEditForm({ ...editForm, daysPerBottle: e.detail.value })} placeholder="留空使用默认值" />
                </View>
                <View className="mb-3">
                  <Text className="block text-xs text-gray-500 mb-1">配送偏好</Text>
                  <Input className="w-full p-2 border border-gray-200 rounded-md text-sm" value={editForm.deliveryPref} onInput={(e) => setEditForm({ ...editForm, deliveryPref: e.detail.value })} placeholder="如: 放门口、周末送" />
                </View>
                <View className="mb-3">
                  <Text className="block text-xs text-gray-500 mb-1">备注</Text>
                  <Input className="w-full p-2 border border-gray-200 rounded-md text-sm" value={editForm.notes} onInput={(e) => setEditForm({ ...editForm, notes: e.detail.value })} />
                </View>
                <View className="flex gap-2">
                  <View className="flex-1 py-2 bg-gray-100 text-gray-500 rounded-md text-center text-sm" onClick={() => setEditingId(null)}>
                    <Text className="text-sm text-gray-500">取消</Text>
                  </View>
                  <View className="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-500 text-white rounded-md text-sm" onClick={saveEdit}>
                    <Save size={14} color="#fff" className="mr-1" />
                    <Text className="text-sm text-white">保存</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View>
                <View className="flex items-center justify-between mb-2">
                  <View className="flex items-center gap-2">
                    <View className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                      <Text className="text-base font-bold text-blue-500">{c.name.charAt(0)}</Text>
                    </View>
                    <View>
                      <Text className="block text-sm font-bold">{c.name}</Text>
                      <Text className="block text-xs text-gray-400">{c.phone}</Text>
                    </View>
                  </View>
                  <View className="px-2 py-1 bg-blue-50 text-blue-500 border border-blue-200 rounded text-xs" onClick={() => startEdit(c.id)}>
                    <Pen size={12} color="#1890FF" className="mr-1" />
                    <Text className="text-xs text-blue-500">编辑</Text>
                  </View>
                </View>
                <View className="text-xs text-gray-500 space-y-1">
                  <Text className="block">微信: {c.wechat || '-'}</Text>
                  <Text className="block">饮用习惯: {c.daysPerBottle ? `${c.daysPerBottle}天/桶` : '默认'}</Text>
                  <Text className="block">配送偏好: {c.deliveryPref || '-'}</Text>
                  <Text className="block">备注: {c.notes || '-'}</Text>
                </View>
              </View>
            )}
          </View>
        ))}
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
