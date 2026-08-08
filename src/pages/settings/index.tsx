import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro from '@tarojs/taro'
import { ArrowLeft, Save, RotateCcw } from 'lucide-react-taro'
import { getSettings, saveSettings, type AppSettings } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function Settings() {
  const [settings, setSettings] = useState<AppSettings>(getSettings())

  const update = (key: keyof AppSettings, val: number | string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: val }))
  }

  const handleSave = () => {
    saveSettings(settings)
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 1500)
  }

  const handleReset = () => {
    Taro.showModal({
      title: '确认重置',
      content: '确定要恢复默认设置吗？',
      success: (res) => {
        if (res.confirm) {
          const defaults: AppSettings = {
            daysPerBottle: 12, bucketsPerCase: 2, urgentBalance: 2,
            criticalDays: 3, warningDays: 7, defaultPackage: '套餐3',
            autoMatchPackage: true, dailyReminder: false, reminderTime: '08:00',
            openPermissions: false
          }
          setSettings(defaults)
          saveSettings(defaults)
          Taro.showToast({ title: '已恢复默认', icon: 'success' })
        }
      }
    })
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">参数设置</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* 饮用估算 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="block text-sm font-bold mb-3">饮用估算</Text>
          <View className="mb-3">
            <Text className="block text-xs text-gray-500 mb-1">每桶水饮用天数</Text>
            <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
              <View className="w-10 h-10 flex items-center justify-center bg-gray-100" onClick={() => update('daysPerBottle', Math.max(1, settings.daysPerBottle - 1))}>
                <Text className="text-sm text-red-500">-</Text>
              </View>
              <Text className="flex-1 h-10 flex items-center justify-center text-sm font-bold border-x border-gray-200">{settings.daysPerBottle}</Text>
              <View className="w-10 h-10 flex items-center justify-center bg-gray-100" onClick={() => update('daysPerBottle', settings.daysPerBottle + 1)}>
                <Text className="text-sm text-green-500">+</Text>
              </View>
            </View>
          </View>
          <View>
            <Text className="block text-xs text-gray-500 mb-1">每件含桶数</Text>
            <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
              <View className="w-10 h-10 flex items-center justify-center bg-gray-100" onClick={() => update('bucketsPerCase', Math.max(1, settings.bucketsPerCase - 1))}>
                <Text className="text-sm text-red-500">-</Text>
              </View>
              <Text className="flex-1 h-10 flex items-center justify-center text-sm font-bold border-x border-gray-200">{settings.bucketsPerCase}</Text>
              <View className="w-10 h-10 flex items-center justify-center bg-gray-100" onClick={() => update('bucketsPerCase', settings.bucketsPerCase + 1)}>
                <Text className="text-sm text-green-500">+</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 提醒阈值 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="block text-sm font-bold mb-3">提醒阈值</Text>
          <View className="mb-3">
            <Text className="block text-xs text-gray-500 mb-1">急需关注 (桶数)</Text>
            <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" type="number" value={String(settings.urgentBalance)} onInput={(e) => update('urgentBalance', Number(e.detail.value) || 0)} />
          </View>
          <View className="mb-3">
            <Text className="block text-xs text-gray-500 mb-1">断水预警 (天数)</Text>
            <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" type="number" value={String(settings.criticalDays)} onInput={(e) => update('criticalDays', Number(e.detail.value) || 0)} />
          </View>
          <View>
            <Text className="block text-xs text-gray-500 mb-1">建议配送 (天数)</Text>
            <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" type="number" value={String(settings.warningDays)} onInput={(e) => update('warningDays', Number(e.detail.value) || 0)} />
          </View>
        </View>

        {/* 录入默认 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="block text-sm font-bold mb-3">录入默认</Text>
          <View className="mb-3">
            <Text className="block text-xs text-gray-500 mb-1">默认套餐</Text>
            <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" value={settings.defaultPackage} onInput={(e) => update('defaultPackage', e.detail.value)} />
          </View>
          <View className="flex items-center justify-between">
            <Text className="text-xs text-gray-500">AI自动匹配套餐</Text>
            <View className={`w-12 h-6 rounded-full p-1 ${settings.autoMatchPackage ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => update('autoMatchPackage', !settings.autoMatchPackage)}>
              <View className={`w-5 h-5 rounded-full bg-white shadow ${settings.autoMatchPackage ? 'ml-6' : ''}`} />
            </View>
          </View>
        </View>

        {/* 通知提醒 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="block text-sm font-bold mb-3">通知提醒</Text>
          <View className="flex items-center justify-between mb-3">
            <Text className="text-xs text-gray-500">每日配送提醒</Text>
            <View className={`w-12 h-6 rounded-full p-1 ${settings.dailyReminder ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => update('dailyReminder', !settings.dailyReminder)}>
              <View className={`w-5 h-5 rounded-full bg-white shadow ${settings.dailyReminder ? 'ml-6' : ''}`} />
            </View>
          </View>
          {settings.dailyReminder && (
            <View>
              <Text className="block text-xs text-gray-500 mb-1">提醒时间</Text>
              <Input className="w-full p-3 border border-gray-200 rounded-md text-sm" type="text" placeholder="08:00" value={settings.reminderTime} onInput={(e) => update('reminderTime', e.detail.value)} />
            </View>
          )}
        </View>

        {/* 权限管理 */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="block text-sm font-bold mb-3">权限管理</Text>
          <View className="flex items-center justify-between">
            <View>
              <Text className="block text-xs text-gray-500">开放所有客户权限</Text>
              <Text className="block text-xs text-gray-400 mt-1">送水工可查看所有客户</Text>
            </View>
            <View className={`w-12 h-6 rounded-full p-1 ${settings.openPermissions ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => update('openPermissions', !settings.openPermissions)}>
              <View className={`w-5 h-5 rounded-full bg-white shadow ${settings.openPermissions ? 'ml-6' : ''}`} />
            </View>
          </View>
        </View>

        {/* 操作按钮 */}
        <View className="flex gap-3">
          <View className="flex-1 flex items-center justify-center gap-1 py-3 bg-gray-100 text-gray-500 rounded-lg text-sm" onClick={handleReset}>
            <RotateCcw size={14} color="#666" className="mr-1" />
            <Text className="text-sm text-gray-500">恢复默认</Text>
          </View>
          <View className="flex-1 flex items-center justify-center gap-1 py-3 bg-blue-500 text-white rounded-lg text-sm" onClick={handleSave}>
            <Save size={14} color="#fff" className="mr-1" />
            <Text className="text-sm text-white">保存设置</Text>
          </View>
        </View>
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
