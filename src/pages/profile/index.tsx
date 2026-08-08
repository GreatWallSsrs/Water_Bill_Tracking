import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Users, Settings, Bot, FileText, Trash2, ChevronRight, LogOut, RefreshCw } from 'lucide-react-taro'
import { getCurrentRole, setCurrentRole, clearAllData, getCustomers } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function Profile() {
  const [role, setRole] = useState(getCurrentRole())

  const handleRoleSwitch = () => {
    const newRole = role === 'admin' ? 'worker' : 'admin'
    setCurrentRole(newRole)
    setRole(newRole)
    Taro.showToast({ title: `已切换为${newRole === 'admin' ? '服务商' : '送水工'}`, icon: 'success' })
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

  const handleExportData = () => {
    const data = {
      customers: getCustomers(),
      exportDate: new Date().toISOString()
    }
    Taro.setClipboardData({
      data: JSON.stringify(data, null, 2),
      success: () => Taro.showToast({ title: '数据已复制到剪贴板', icon: 'success' })
    })
  }

  const handleResetData = () => {
    Taro.showModal({
      title: '确认重置',
      content: '确定要重置所有数据吗？这将恢复到初始状态。',
      success: (res) => {
        if (res.confirm) {
          Taro.clearStorageSync()
          Taro.showToast({ title: '已重置', icon: 'success' })
          setTimeout(() => Taro.reLaunch({ url: '/pages/index/index' }), 1500)
        }
      }
    })
  }

  const menuItems = [
    { icon: Users, label: '团队管理', color: '#1890FF', path: '/pages/team-manage/index' },
    { icon: FileText, label: '客户档案管理', color: '#13C2C2', path: '/pages/customer-profiles/index' },
    { icon: FileText, label: '导出数据', color: '#52C41A', onClick: handleExportData },
    { icon: Trash2, label: '清除缓存', color: '#FAAD14', onClick: handleClearCache },
    { icon: RefreshCw, label: '重置数据', color: '#F5222D', onClick: handleResetData },
    { icon: Bot, label: 'AI模型配置', color: '#722ED1', path: '/pages/ai-config/index' },
    { icon: Settings, label: '参数设置', color: '#333', path: '/pages/settings/index' }
  ]

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <Text className="block text-lg font-bold text-center">我的</Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 个人信息 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <View className="flex items-center gap-3">
            <View className="w-16 h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
              <Text className="text-2xl font-bold text-blue-500">A</Text>
            </View>
            <View className="flex-1">
              <Text className="block text-base font-bold">管理员</Text>
              <Text className="block text-xs text-gray-400 mt-1">{role === 'admin' ? '服务商 (Admin)' : '送水工 (Worker)'}</Text>
            </View>
            <View className="px-3 py-2 bg-blue-50 text-blue-500 border border-blue-200 rounded-md text-xs" onClick={handleRoleSwitch}>
              <Text className="text-xs text-blue-500">切换角色</Text>
            </View>
          </View>
        </View>

        {/* 菜单列表 */}
        <View className="bg-white rounded-xl shadow-sm overflow-hidden">
          {menuItems.map((item, i) => (
            <View
              key={i}
              className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0"
              onClick={() => {
                if (item.path) Taro.navigateTo({ url: item.path })
                else if (item.onClick) item.onClick()
              }}
            >
              <item.icon size={16} color={item.color} className="mr-2" />
              <Text className="flex-1 text-sm">{item.label}</Text>
              <ChevronRight size={14} color="#ccc" />
            </View>
          ))}
        </View>

        {/* 退出登录 */}
        <View className="mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
          <View className="flex items-center gap-3 px-4 py-3">
            <LogOut size={14} color="#F5222D" className="mr-2" />
            <Text className="flex-1 text-sm text-red-500">退出登录</Text>
          </View>
        </View>
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
