import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import { Search, Pen, Save } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { getCustomers, saveCustomers, getSettings, type Customer } from '@/utils/store'

const PAGE_SIZE = 10
const PREF_OPTIONS = ['', '放门口', '需电话联系', '周末不送', '工作日送', '指定时间']

const CustomerProfilesPage = () => {
  const router = useRouter()
  const settings = getSettings()
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [customers, setCustomers] = useState<Customer[]>(getCustomers())
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)

  // 编辑表单
  const [editWechat, setEditWechat] = useState('')
  const [editDays, setEditDays] = useState('')
  const [editPref, setEditPref] = useState('')
  const [editNotes, setEditNotes] = useState('')

  useDidShow(() => {
    setCustomers(getCustomers())
  })

  // 从路由参数获取要编辑的客户
  useState(() => {
    if (router.params.editId) {
      const id = Number(router.params.editId)
      openEditModal(id)
    }
  })

  const filtered = customers.filter(c =>
    !searchTerm || c.name.includes(searchTerm) || c.phone.includes(searchTerm) || (c.wechat && c.wechat.includes(searchTerm))
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageData = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const openEditModal = (id: number) => {
    const c = customers.find(x => x.id === id)
    if (!c) return
    setEditingId(id)
    setEditWechat(c.wechat || '')
    setEditDays(c.daysPerBottle ? String(c.daysPerBottle) : '')
    setEditPref(c.deliveryPref || '')
    setEditNotes(c.notes || '')
    setShowEditDialog(true)
  }

  const saveProfile = () => {
    if (editingId === null) return
    const list = getCustomers()
    const idx = list.findIndex(c => c.id === editingId)
    if (idx < 0) return
    list[idx] = {
      ...list[idx],
      wechat: editWechat,
      daysPerBottle: editDays ? Number(editDays) : undefined,
      deliveryPref: editPref,
      notes: editNotes,
    }
    saveCustomers(list)
    setCustomers(list)
    setShowEditDialog(false)
    Taro.showToast({ title: '已保存', icon: 'success' })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      {/* 搜索 */}
      <View className="bg-white px-4 pb-3">
        <View className="flex items-center bg-gray-100 rounded-full px-3 py-2 mt-3">
          <Search size={16} color="#888" className="mr-2" />
          <Input
            className="flex-1 bg-transparent text-sm border-none p-0"
            placeholder="搜索姓名、电话或微信号..."
            value={searchTerm}
            onInput={e => { setSearchTerm(e.detail.value); setCurrentPage(1) }}
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-3">
        {pageData.map(c => (
          <Card key={c.id} className="mb-3 p-4">
            <View className="flex justify-between items-center mb-2">
              <Text className="block text-base font-bold">{c.name}</Text>
              <Badge variant="secondary" className="text-xs">{c.community}</Badge>
            </View>
            <View className="flex justify-between text-sm text-gray-600 mb-2">
              <Text className="block">{c.phone}</Text>
              <Text className="block text-cyan-600">{c.wechat || '-'}</Text>
            </View>
            <View className="flex flex-wrap gap-1 mb-3">
              {c.daysPerBottle ? (
                <Badge variant="outline" className="text-xs border-cyan-300 text-cyan-600">{c.daysPerBottle}天/桶</Badge>
              ) : null}
              {c.deliveryPref ? (
                <Badge variant="outline" className="text-xs border-amber-300 text-amber-600">{c.deliveryPref}</Badge>
              ) : null}
              {c.notes ? (
                <Badge variant="outline" className="text-xs">{c.notes}</Badge>
              ) : null}
            </View>
            <View className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => openEditModal(c.id)}>
                <Pen size={12} color="#333" className="mr-1" />
                编辑档案
              </Button>
            </View>
          </Card>
        ))}

        {totalPages > 1 && (
          <View className="flex items-center justify-center gap-4 py-4">
            <Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setCurrentPage(p => p - 1)}>上一页</Button>
            <Text className="block text-sm text-gray-500">{safePage} / {totalPages}</Text>
            <Button variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setCurrentPage(p => p + 1)}>下一页</Button>
          </View>
        )}
        <View className="h-6" />
      </ScrollView>

      {/* 编辑弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>编辑客户档案</DialogTitle></DialogHeader>
          <ScrollView className="max-h-96">
            <View className="px-1 py-2">
              <View className="mb-3">
                <Text className="block text-sm font-bold mb-1">客户微信号</Text>
                <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                  <Input className="w-full bg-transparent text-sm border-none p-0" placeholder="请输入微信号" value={editWechat} onInput={e => setEditWechat(e.detail.value)} />
                </View>
              </View>
              <View className="mb-3">
                <Text className="block text-sm font-bold mb-1">饮用习惯 (天/桶)</Text>
                <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                  <Input className="w-full bg-transparent text-sm border-none p-0" placeholder="留空则使用全局默认" type="number" value={editDays} onInput={e => setEditDays(e.detail.value)} />
                </View>
                <Text className="block text-xs text-gray-400 mt-1">全局默认: {settings.daysPerBottle} 天。留空或填0表示使用默认值。</Text>
              </View>
              <View className="mb-3">
                <Text className="block text-sm font-bold mb-1">配送偏好</Text>
                <View className="flex flex-wrap gap-2">
                  {PREF_OPTIONS.map(p => (
                    <Badge
                      key={p || 'none'}
                      variant={editPref === p ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => setEditPref(p)}
                    >
                      {p || '无特殊要求'}
                    </Badge>
                  ))}
                </View>
              </View>
              <View className="mb-3">
                <Text className="block text-sm font-bold mb-1">备注信息</Text>
                <View className="bg-white border border-gray-200 rounded-md p-3">
                  <Textarea
                    className="w-full bg-transparent text-sm border-none p-0"
                    placeholder="例如: 家有老人、需开发票、公司前台等"
                    style={{ width: '100%', minHeight: '60px', backgroundColor: 'transparent' }}
                    value={editNotes}
                    onInput={e => setEditNotes(e.detail.value)}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={saveProfile}>
              <Save size={14} color="#333" className="mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}

export default CustomerProfilesPage
