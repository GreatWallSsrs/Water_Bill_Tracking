import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ChevronRight, UserCog, Contact, FilePen, Trash2, Bot, Settings, Info, LogOut, RefreshCw } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  isLoggedIn, saveLoggedIn, getCurrentRole, saveCurrentRole,
  clearAllData, exportJSON, exportCSV
} from '@/utils/store'

const ProfilePage = () => {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())
  const [role, setRole] = useState(getCurrentRole())
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [showClearDialog, setShowClearDialog] = useState(false)

  const isAdmin = role === 'admin'

  const toggleRole = () => {
    const newRole = role === 'admin' ? 'worker' : 'admin'
    setRole(newRole)
    saveCurrentRole(newRole)
    Taro.showToast({ title: newRole === 'admin' ? '已切换为服务商' : '已切换为送水工', icon: 'success' })
  }

  const handleLogout = () => {
    saveLoggedIn(false)
    setLoggedIn(false)
    setShowLogoutDialog(false)
    Taro.showToast({ title: '已退出登录', icon: 'success' })
  }

  const handleLogin = () => {
    saveLoggedIn(true)
    setLoggedIn(true)
    Taro.showToast({ title: '登录成功', icon: 'success' })
  }

  const handleClearData = () => {
    clearAllData()
    setShowClearDialog(false)
    Taro.showToast({ title: '缓存已清除', icon: 'success' })
  }

  const handleExportJSON = () => {
    const data = exportJSON()
    Taro.setClipboardData({
      data,
      success: () => Taro.showToast({ title: 'JSON已复制到剪贴板', icon: 'success' }),
    })
    setShowExportDialog(false)
  }

  const handleExportCSV = () => {
    const data = exportCSV()
    Taro.setClipboardData({
      data,
      success: () => Taro.showToast({ title: 'CSV已复制到剪贴板', icon: 'success' }),
    })
    setShowExportDialog(false)
  }

  const menuItems = [
    { icon: UserCog, color: 'cyan', text: '团队管理', adminOnly: true, page: '/pages/team-manage/index' },
    { icon: Contact, color: 'cyan', text: '客户档案管理', adminOnly: true, page: '/pages/customer-profiles/index' },
    { icon: FilePen, color: 'blue', text: '导出数据', adminOnly: true, action: () => setShowExportDialog(true) },
    { icon: Trash2, color: 'red', text: '清除缓存', adminOnly: false, action: () => setShowClearDialog(true) },
    { icon: Bot, color: 'purple', text: 'AI 模型配置', adminOnly: true, page: '/pages/ai-config/index' },
    { icon: Settings, color: 'orange', text: '参数设置', adminOnly: true, page: '/pages/settings/index' },
    { icon: Info, color: 'gray', text: '关于软件', adminOnly: false, action: () => Taro.showToast({ title: 'v1.0.0', icon: 'none' }) },
  ]

  const getColorClasses = (color: string) => {
    const map: Record<string, string> = {
      blue: 'bg-blue-50 text-blue-500',
      green: 'bg-green-50 text-green-500',
      red: 'bg-red-50 text-red-500',
      orange: 'bg-amber-50 text-amber-500',
      gray: 'bg-gray-100 text-gray-500',
      purple: 'bg-purple-50 text-purple-600',
      cyan: 'bg-cyan-50 text-cyan-600',
    }
    return map[color] || map.gray
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* 头部卡片 */}
        <Card className="mb-4 p-5 flex items-center gap-4 bg-gradient-to-r from-blue-500 to-blue-300 border-none text-white">
          <View className="w-14 h-14 rounded-full bg-white bg-opacity-20 flex items-center justify-center border-2 border-white border-opacity-50">
            <Text className="text-2xl">&#x1F468;</Text>
          </View>
          <View className="flex-1">
            <Text className="block text-lg font-bold">{loggedIn ? (isAdmin ? '老板' : '送水师傅') : '未登录'}</Text>
            <Text className="block text-xs opacity-80">{loggedIn ? (isAdmin ? '系统管理员' : '配送员') : '点击登录'}</Text>
            <View className="inline-block bg-white bg-opacity-20 rounded px-2 py-1 mt-1">
              <Text className="text-xs">{isAdmin ? '服务商' : '送水工'}</Text>
            </View>
          </View>
          <ChevronRight size={20} color="rgba(255,255,255,0.6)" />
        </Card>

        {/* 切换身份 */}
        {loggedIn && (
          <View className="text-center mb-4">
            <Button variant="outline" size="sm" onClick={toggleRole}>
              <RefreshCw size={12} color="#333" className="mr-1" />
              切换身份 (演示用)
            </Button>
          </View>
        )}

        {/* 菜单 */}
        <View className="mb-4">
          <Text className="block text-xs text-gray-500 mb-2 pl-1">数据管理</Text>
          {menuItems.filter(m => !m.adminOnly || isAdmin).slice(0, 4).map(item => (
            <Card
              key={item.text}
              className="mb-2 p-4 flex items-center gap-3 active:opacity-80"
              onClick={item.action || (() => item.page && Taro.navigateTo({ url: item.page }))}
            >
              <View className={`w-8 h-8 rounded-md flex items-center justify-center ${getColorClasses(item.color)}`}>
                {item.icon && <item.icon size={16} color="#333" />}
              </View>
              <Text className="block flex-1 text-sm">{item.text}</Text>
              <ChevronRight size={14} color="#ccc" />
            </Card>
          ))}
        </View>

        <View className="mb-4">
          <Text className="block text-xs text-gray-500 mb-2 pl-1">系统设置</Text>
          {menuItems.filter(m => !m.adminOnly || isAdmin).slice(4).map(item => (
            <Card
              key={item.text}
              className="mb-2 p-4 flex items-center gap-3 active:opacity-80"
              onClick={item.action || (() => item.page && Taro.navigateTo({ url: item.page }))}
            >
              <View className={`w-8 h-8 rounded-md flex items-center justify-center ${getColorClasses(item.color)}`}>
                {item.icon && <item.icon size={16} color="#333" />}
              </View>
              <Text className="block flex-1 text-sm">{item.text}</Text>
              <ChevronRight size={14} color="#ccc" />
            </Card>
          ))}
        </View>

        {/* 退出/登录 */}
        <View className="mt-6 mb-8">
          {loggedIn ? (
            <Button variant="outline" className="w-full text-red-500 border-red-200" onClick={() => setShowLogoutDialog(true)}>
              <LogOut size={14} color="#333" className="mr-2" />
              退出登录
            </Button>
          ) : (
            <Button className="w-full bg-blue-50 text-blue-500 border-blue-200" variant="outline" onClick={handleLogin}>
              立即登录
            </Button>
          )}
        </View>
      </ScrollView>

      {/* 退出确认 */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>退出登录</DialogTitle></DialogHeader>
          <View className="py-4 text-center">
            <Text className="block text-sm text-gray-600">确定要退出登录吗?</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLogoutDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={handleLogout}>确认退出</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导出选择 */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>导出 / 备份数据</DialogTitle></DialogHeader>
          <View className="py-4 flex flex-col gap-3">
            <Button variant="outline" onClick={handleExportJSON}>备份数据 (.json)</Button>
            <Button variant="outline" onClick={handleExportCSV}>导出 CSV (.csv)</Button>
            <Text className="block text-xs text-gray-400 text-center mt-1">请使用备份数据 生成的文件进行 恢复数据</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>取消</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 清除缓存确认 */}
      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>清除缓存</DialogTitle></DialogHeader>
          <View className="py-4 text-center">
            <Text className="block text-sm text-gray-600">确定清除所有缓存？</Text>
            <Text className="block text-xs text-gray-400 mt-1">含 AI 配置、参数设置和客户档案</Text>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClearDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={handleClearData}>确认清除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}

export default ProfilePage
