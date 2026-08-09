import { useState, type ReactNode } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Users, FileText, CloudDownload, Trash2, Bot, Settings, Info, ChevronRight, Database, FileSpreadsheet, FileType } from 'lucide-react-taro'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { getCurrentRole, setCurrentRole, clearAllData, saveCustomers, getCustomers, getSettings, type Customer, isLoggedIn, getLoginUser, setLoginUser, setAuthToken } from '@/utils/store'
import { getStatusBarHeight, isH5 } from '@/lib/platform'
import { Network } from '@/network'
import QuickEntryFab from '@/components/quick-entry-fab'

export default function Profile() {
  const [role, setRole] = useState(getCurrentRole())
  const [showExport, setShowExport] = useState(false)
  const [loginUser, setLoginUserState] = useState(getLoginUser())
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  // Tab 显示时刷新登录状态
  Taro.useDidShow(() => {
    setLoggedIn(isLoggedIn())
    setLoginUserState(getLoginUser())
  })

  const goLogin = () => {
    Taro.navigateTo({ url: '/pages/login/index' })
  }

  const handleLogout = async () => {
    try {
      const token = Taro.getStorageSync('water_auth_token')
      if (token) {
        console.log('[Profile] 请求退出登录:', { url: '/api/auth/logout', method: 'POST' })
        await Network.request({
          url: '/api/auth/logout',
          method: 'POST',
          header: { Authorization: `Bearer ${token}` }
        })
      }
    } catch (err) {
      console.log('[Profile] 退出登录接口调用失败（忽略，本地退出）:', err)
    }
    setLoginUser(null)
    setAuthToken('')
    setLoggedIn(false)
    setLoginUserState(null)
    Taro.showToast({ title: '已退出登录', icon: 'success' })
  }

  const confirmLogout = () => {
    Taro.showModal({
      title: '确认退出',
      content: '确定要退出当前账号吗？',
      success: (res) => {
        if (res.confirm) handleLogout()
      }
    })
  }

  const toggleRole = () => {
    const newRole = role === 'admin' ? 'worker' : 'admin'
    setCurrentRole(newRole)
    setRole(newRole)
    Taro.showToast({ title: `已切换为${newRole === 'admin' ? '服务商 (Admin)' : '送水工 (Worker)'}`, icon: 'success' })
  }

  const handleClearCache = () => {
    Taro.showModal({
      title: '确认清除',
      content: '确定要清除AI配置、参数设置和客户档案吗？',
      success: (res) => {
        if (res.confirm) {
          clearAllData()
          Taro.showToast({ title: '已清除', icon: 'success' })
        }
      }
    })
  }

  const handleRestore = () => {
    if (isH5()) {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result))
            if (!Array.isArray(data)) throw new Error('格式错误')
            saveCustomers(data as Customer[])
            Taro.showToast({ title: `已恢复 ${data.length} 位客户`, icon: 'success' })
          } catch {
            Taro.showToast({ title: '恢复失败：文件格式错误', icon: 'none' })
          }
        }
        reader.readAsText(file)
      }
      input.click()
    } else {
      Taro.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['json'],
        success: (res) => {
          const filePath = res.tempFiles[0]?.path
          if (!filePath) return
          Taro.getFileSystemManager().readFile({
            filePath,
            encoding: 'utf8',
            success: (r) => {
              try {
                const data = JSON.parse(String(r.data))
                if (!Array.isArray(data)) throw new Error('格式错误')
                saveCustomers(data as Customer[])
                Taro.showToast({ title: `已恢复 ${data.length} 位客户`, icon: 'success' })
              } catch {
                Taro.showToast({ title: '恢复失败：文件格式错误', icon: 'none' })
              }
            }
          })
        }
      })
    }
  }

  const handleExportData = () => {
    setShowExport(true)
  }

  const downloadTextFile = (filename: string, content: string, mime: string) => {
    if (isH5()) {
      const blob = new Blob([content], { type: `${mime};charset=utf-8;` })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } else {
      const fs = Taro.getFileSystemManager()
      const filePath = `${Taro.env.USER_DATA_PATH}/${filename}`
      fs.writeFile({
        filePath,
        data: content,
        encoding: 'utf8',
        success: () => {
          Taro.showModal({
            title: '导出成功',
            content: `文件已保存到本地:\n${filePath}\n\n可发送到电脑或微信文件传输助手查看。`,
            showCancel: false
          })
        },
        fail: (err) => {
          Taro.showToast({ title: `导出失败: ${err.errMsg || '未知错误'}`, icon: 'none' })
        }
      })
    }
  }

  const exportJson = () => {
    const dateStr = new Date().toISOString().slice(0, 10)
    const content = JSON.stringify(getCustomers(), null, 2)
    downloadTextFile(`客户数据备份_${dateStr}.json`, content, 'application/json')
    setShowExport(false)
    if (isH5()) Taro.showToast({ title: '备份文件已下载', icon: 'success' })
  }

  const exportCsv = () => {
    const customers = getCustomers()
    const settings = getSettings()
    const headers = ['姓名', '电话', '微信', '小区', '地址', '余量(桶)', '总购水', '习惯(天/桶)', '偏好', '备注']
    const rows = customers.map((c: Customer) => [
      c.name, c.phone, c.wechat || '', c.community, c.address,
      String(c.balance), String(c.totalBottles),
      String(c.daysPerBottle || settings.daysPerBottle),
      c.deliveryPref || '', c.notes || ''
    ])
    const csvContent = '\uFEFF' + [headers, ...rows]
      .map(row => row.map(field => {
        const str = String(field)
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return '"' + str.replace(/"/g, '""') + '"'
        }
        return str
      }).join(','))
      .join('\n')
    const dateStr = new Date().toISOString().slice(0, 10)
    downloadTextFile(`客户数据_${dateStr}.csv`, csvContent, 'text/csv')
    setShowExport(false)
    if (isH5()) Taro.showToast({ title: '导出成功', icon: 'success' })
  }

  const handleAbout = () => {
    Taro.showModal({ title: '关于软件', content: 'v1.0.0 © 2026\n桶装水记账助手', showCancel: false })
  }

  const nav = (path: string) => {
    Taro.navigateTo({ url: path })
  }

  const renderMenuItem = (icon: ReactNode, label: string, iconBg: string, iconColor: string, onClick: () => void) => (
    <View className="bg-white rounded-lg px-4 py-4 flex items-center gap-3 mb-2 shadow-sm" onClick={onClick}>
      <View className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: iconBg, color: iconColor }}>
        {icon}
      </View>
      <Text className="flex-1 text-sm">{label}</Text>
      <ChevronRight size={14} color="#ccc" />
    </View>
  )

  const dataItems = [
    { icon: <Users size={16} color="#13C2C2" />, label: '团队管理', iconBg: '#e6fffb', iconColor: '#13C2C2', onClick: () => nav('/pages/team-manage/index') },
    { icon: <FileText size={16} color="#13C2C2" />, label: '客户档案管理', iconBg: '#e6fffb', iconColor: '#13C2C2', onClick: () => nav('/pages/customer-profiles/index') },
    { icon: <FileText size={16} color="#1890FF" />, label: '导出数据', iconBg: '#e6f7ff', iconColor: '#1890FF', onClick: handleExportData },
    { icon: <CloudDownload size={16} color="#52C41A" />, label: '恢复数据', iconBg: '#f6ffed', iconColor: '#52C41A', onClick: handleRestore },
    { icon: <Trash2 size={16} color="#F5222D" />, label: '清除缓存', iconBg: '#fff1f0', iconColor: '#F5222D', onClick: handleClearCache }
  ]

  const sysItems = [
    { icon: <Bot size={16} color="#722ED1" />, label: 'AI 模型配置', iconBg: '#f9f0ff', iconColor: '#722ED1', onClick: () => nav('/pages/ai-config/index') },
    { icon: <Settings size={16} color="#FAAD14" />, label: '参数设置', iconBg: '#fff7e6', iconColor: '#FAAD14', onClick: () => nav('/pages/settings/index') },
    { icon: <Info size={16} color="#999" />, label: '关于软件', iconBg: '#f5f5f5', iconColor: '#999', onClick: handleAbout }
  ]

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <Text className="block text-lg font-bold text-center">我的</Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 个人卡片 */}
        <View
          className="rounded-xl p-5 flex items-center gap-4 mb-4"
          style={{ background: 'linear-gradient(135deg, #1890FF, #69c0ff)' }}
          onClick={loggedIn ? undefined : goLogin}
        >
          <View className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-white border-opacity-50" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
            <Text className="text-2xl font-bold text-white">{loggedIn ? (loginUser?.name?.charAt(0) || '用') : '登'}</Text>
          </View>
          <View className="flex-1">
            {loggedIn && loginUser ? (
              <>
                <Text className="block text-lg font-bold text-white">{loginUser.name}</Text>
                <Text className="block text-xs text-white opacity-90 mt-1">{loginUser.phone}</Text>
                <View className="inline-block mt-2 px-2 py-1 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  <Text className="text-xs text-white">{loginUser.role === 'admin' ? '服务商 (Admin)' : '送水工 (Worker)'}</Text>
                </View>
              </>
            ) : (
              <>
                <Text className="block text-lg font-bold text-white">点击登录</Text>
                <Text className="block text-xs text-white opacity-90 mt-1">登录后管理客户与配送</Text>
                <View className="inline-block mt-2 px-2 py-1 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  <Text className="text-xs text-white">未登录</Text>
                </View>
              </>
            )}
          </View>
          <ChevronRight size={16} color="rgba(255,255,255,0.6)" />
        </View>

        {/* 切换身份按钮 (仅登录后显示，演示用) */}
        {loggedIn && (
          <View className="text-center mb-4">
            <Button variant="outline" size="sm" onClick={toggleRole}>
              <Text className="text-xs text-gray-600">切换身份 (演示用)</Text>
            </Button>
          </View>
        )}

        {/* 数据管理 */}
        <Text className="block text-xs text-gray-400 mb-2 pl-1">数据管理</Text>
        {dataItems.map(item => (
          <View key={item.label}>{renderMenuItem(item.icon, item.label, item.iconBg, item.iconColor, item.onClick)}</View>
        ))}

        {/* 系统设置 */}
        <Text className="block text-xs text-gray-400 mb-2 pl-1 mt-4">系统设置</Text>
        {sysItems.map(item => (
          <View key={item.label}>{renderMenuItem(item.icon, item.label, item.iconBg, item.iconColor, item.onClick)}</View>
        ))}

        {/* 退出登录 */}
        {loggedIn ? (
          <View className="mt-6">
            <View className="w-full py-3 bg-white border border-red-200 rounded-lg text-center" onClick={confirmLogout}>
              <Text className="text-sm font-bold text-red-500">退出登录</Text>
            </View>
          </View>
        ) : (
          <View className="mt-6">
            <View className="w-full py-3 bg-white border border-blue-200 rounded-lg text-center" onClick={goLogin}>
              <Text className="text-sm font-bold text-blue-500">去登录</Text>
            </View>
          </View>
        )}
        <View className="h-8" />
      </ScrollView>

      <QuickEntryFab />

      {/* 导出 / 备份数据弹窗 */}
      <Dialog open={showExport} onOpenChange={setShowExport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>导出 / 备份数据</DialogTitle>
          </DialogHeader>
          <View className="space-y-3">
            <View className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200" onClick={exportJson}>
              <Database size={18} color="#1890FF" />
              <Text className="flex-1 text-sm text-blue-600">备份数据 (.json)</Text>
              <ChevronRight size={14} color="#91d5ff" />
            </View>
            <View className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200" onClick={exportCsv}>
              <FileSpreadsheet size={18} color="#52C41A" />
              <Text className="flex-1 text-sm text-green-600">导出 Excel (.csv)</Text>
              <ChevronRight size={14} color="#b7eb8f" />
            </View>
            <View className="flex items-center gap-3 p-3 rounded-lg bg-orange-50 border border-orange-200" onClick={exportCsv}>
              <FileType size={18} color="#FAAD14" />
              <Text className="flex-1 text-sm text-orange-600">导出 CSV (.csv)</Text>
              <ChevronRight size={14} color="#ffd591" />
            </View>
            <Text className="block text-xs text-gray-400 text-center">注: 请使用“备份数据”生成的文件进行“恢复数据”</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" className="w-full" onClick={() => setShowExport(false)}>
              <Text>取消</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}
