import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import Taro, { useRouter } from '@tarojs/taro'
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Droplets,
  Truck,
  StickyNote,
  Pen
} from 'lucide-react-taro'
import { getCustomers, saveCustomers, saveCustomerProfiles, getSettings } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

const PAGE_SIZE = 10

const PREF_OPTIONS = ['', '放门口', '需电话联系', '周末不送', '仅工作日送', '指定时间段']

export default function CustomerProfiles() {
  const router = useRouter()
  const editId = router.params.editId ? Number(router.params.editId) : null
  const [customers, setCustomers] = useState(getCustomers())
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [editingId, setEditingId] = useState<number | null>(editId)
  const [editForm, setEditForm] = useState({ wechat: '', daysPerBottle: '', deliveryPref: '', notes: '' })

  const settings = getSettings()

  const filtered = customers
    .filter(c =>
      c.name.toLowerCase().includes(searchTerm) ||
      c.phone.includes(searchTerm) ||
      (c.wechat && c.wechat.toLowerCase().includes(searchTerm))
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageData = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const openEdit = (id: number) => {
    const found = customers.find(item => item.id === id)
    if (!found) return
    setEditingId(id)
    setEditForm({
      wechat: found.wechat || '',
      daysPerBottle: found.daysPerBottle ? String(found.daysPerBottle) : '',
      deliveryPref: found.deliveryPref || '',
      notes: found.notes || ''
    })
  }

  const closeEdit = () => {
    setEditingId(null)
  }

  const saveEdit = () => {
    if (editingId === null) return
    let days: number | undefined
    const raw = editForm.daysPerBottle.trim()
    if (raw !== '' && Number(raw) !== 0) {
      days = Math.min(60, Math.max(1, Number(raw)))
    }
    const updated = customers.map(c => {
      if (c.id === editingId) {
        const next = { ...c }
        next.wechat = editForm.wechat
        next.deliveryPref = editForm.deliveryPref
        next.notes = editForm.notes
        if (days !== undefined) next.daysPerBottle = days
        else delete next.daysPerBottle
        return next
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
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">客户档案管理</Text>
        <View className="w-8" />
      </View>

      <View className="bg-white px-4 py-2">
        <View className="flex items-center bg-gray-100 rounded-full px-3 py-2">
          <Search size={16} color="#888" className="mr-2" />
          <Input
            className="flex-1 bg-transparent text-sm outline-none border-none"
            placeholder="搜索姓名、电话或微信号..."
            value={searchTerm}
            onInput={(e) => {
              setSearchTerm(e.detail.value.toLowerCase())
              setCurrentPage(1)
            }}
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {pageData.length === 0 ? (
          <View className="text-center py-12">
            <Text className="block text-sm text-gray-400">暂无匹配客户</Text>
          </View>
        ) : (
          pageData.map(c => (
            <View key={c.id} className="bg-white rounded-xl p-4 shadow-sm mb-3">
              <View className="flex items-center justify-between mb-2">
                <Text className="text-base font-bold">{c.name}</Text>
                <Text className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{c.community}</Text>
              </View>
              <View className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                <View className="flex items-center gap-1 flex-shrink-0">
                  <MessageCircle size={12} color="#07c160" className="flex-shrink-0" />
                  <Text className="text-xs text-gray-500">{c.wechat || <Text className="text-gray-300">未填写</Text>}</Text>
                </View>
                <View className="flex items-center gap-1 flex-shrink-0">
                  <Droplets size={12} color="#13c2c2" className="flex-shrink-0" />
                  <Text className="text-xs text-gray-500">
                    {c.daysPerBottle ? `${c.daysPerBottle}天/桶` : `${settings.daysPerBottle}天/桶`}
                  </Text>
                </View>
                <View className="flex items-center gap-1 flex-shrink-0">
                  <Truck size={12} color="#d46b08" className="flex-shrink-0" />
                  <Text className="text-xs text-gray-500">{c.deliveryPref || '无'}</Text>
                </View>
              </View>
              {c.notes ? (
                <View className="flex items-start gap-1 mb-2">
                  <StickyNote size={12} color="#999" className="flex-shrink-0 mt-1" />
                  <Text className="flex-1 min-w-0 text-xs text-gray-400 break-all leading-5">{c.notes}</Text>
                </View>
              ) : null}
              <View className="flex justify-end mt-3">
                <Button variant="outline" size="sm" className="border-blue-200 bg-blue-50" onClick={() => openEdit(c.id)}>
                  <Pen size={12} color="#1890FF" />
                  <Text className="text-blue-500 text-xs">编辑档案</Text>
                </Button>
              </View>
            </View>
          ))
        )}

        {totalPages > 1 && (
          <View className="flex items-center justify-center gap-4 py-4">
            <Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setCurrentPage(safePage - 1)}>
              <Text>上一页</Text>
            </Button>
            <Text className="text-sm text-gray-500">{safePage} / {totalPages}</Text>
            <Button variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setCurrentPage(safePage + 1)}>
              <Text>下一页</Text>
            </Button>
          </View>
        )}
        <View className="h-8" />
      </ScrollView>

      {/* 编辑客户档案弹窗 */}
      <Dialog open={editingId !== null} onOpenChange={(open) => { if (!open) closeEdit() }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑客户档案</DialogTitle>
          </DialogHeader>
          <ScrollView scrollY className="max-h-[60vh]">
            <View className="space-y-4 pr-1">
            <View>
              <Text className="block text-sm text-gray-500 mb-1">客户姓名</Text>
              <Input value={customers.find(x => x.id === editingId)?.name || ''} disabled className="bg-gray-100 text-gray-400" />
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">客户微信号</Text>
              <Input
                placeholder="请输入微信号"
                value={editForm.wechat}
                onInput={(e) => setEditForm({ ...editForm, wechat: e.detail.value })}
              />
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">饮用习惯 (天/桶)</Text>
              <Input
                type="number"
                placeholder="留空则使用全局默认"
                value={editForm.daysPerBottle}
                onInput={(e) => setEditForm({ ...editForm, daysPerBottle: e.detail.value })}
              />
              <Text className="block text-xs text-gray-400 mt-1">全局默认: {settings.daysPerBottle} 天。留空或填0表示使用默认值。</Text>
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">配送偏好</Text>
              <Select
                value={editForm.deliveryPref}
                onValueChange={(v) => setEditForm({ ...editForm, deliveryPref: v })}
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="无特殊要求" />
                </SelectTrigger>
                <SelectContent>
                  {PREF_OPTIONS.map(opt => (
                    <SelectItem key={opt || 'none'} value={opt}>
                      {opt === '' ? '无特殊要求' : opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">备注信息</Text>
              <Textarea
                placeholder="例如: 家有老人、需开发票、公司前台等"
                value={editForm.notes}
                onInput={(e) => setEditForm({ ...editForm, notes: e.detail.value })}
              />
            </View>
            </View>
          </ScrollView>
          <DialogFooter>
            <Button variant="outline" className="flex-1" onClick={closeEdit}>
              <Text>取消</Text>
            </Button>
            <Button className="flex-1" onClick={saveEdit}>
              <Text className="text-white">保存</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}
