import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Droplets, Bell, Pen, Clock, Shield, RotateCcw, Save } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { getSettings, saveSettings, type AppSettings } from '@/utils/store'

const PACKAGES = ['套餐1', '套餐2', '套餐3', '套餐4', '套餐5', '荐面礼套餐一', '荐面礼套餐二', '散订']
const LIMITS: Record<string, { min: number; max: number }> = {
  daysPerBottle: { min: 1, max: 60 },
  bucketsPerCase: { min: 1, max: 12 },
  urgentBalance: { min: 0, max: 20 },
  criticalDays: { min: 0, max: 60 },
  warningDays: { min: 1, max: 120 },
}

const SettingsPage = () => {
  const [settings, setSettings] = useState<AppSettings>(getSettings())

  const update = (key: keyof AppSettings, value: number | boolean | string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const adjust = (key: string, delta: number) => {
    const limit = LIMITS[key]
    if (!limit) return
    const current = ((settings as unknown) as Record<string, number>)[key] || 0
    let v = current + delta
    if (v < limit.min) v = limit.min
    if (v > limit.max) v = limit.max
    setSettings(prev => ({ ...prev, [key]: v }))
  }

  const handleSave = () => {
    if (settings.warningDays <= settings.criticalDays) {
      Taro.showToast({ title: '橙色预警天数必须大于红色预警天数', icon: 'none' })
      return
    }
    saveSettings(settings)
    Taro.showToast({ title: '设置已保存', icon: 'success' })
  }

  const handleRestore = () => {
    const { DEFAULT_SETTINGS } = require('@/utils/store')
    setSettings({ ...DEFAULT_SETTINGS })
    Taro.showToast({ title: '已恢复默认', icon: 'success' })
  }

  const Stepper = ({ value, onAdjust }: { value: number; onAdjust: (d: number) => void }) => (
    <View className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shrink-0">
      <Button variant="ghost" size="icon" className="w-8 h-8 rounded-none" onClick={() => onAdjust(-1)}>
        <Text className="text-sm font-bold">-</Text>
      </Button>
      <View className="w-10 h-8 flex items-center justify-center border-x border-gray-200">
        <Text className="block text-sm font-bold text-center">{value}</Text>
      </View>
      <Button variant="ghost" size="icon" className="w-8 h-8 rounded-none" onClick={() => onAdjust(1)}>
        <Text className="text-sm font-bold">+</Text>
      </Button>
    </View>
  )

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* 饮用估算 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center gap-2 mb-3">
            <Droplets size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">饮用估算 (全局默认)</Text>
          </View>
          <View className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">每桶水饮用天数</Text>
              <Text className="block text-xs text-gray-400 mt-1">未单独设置的客户按 {settings.daysPerBottle}天/桶 估算</Text>
            </View>
            <Stepper value={settings.daysPerBottle} onAdjust={d => adjust('daysPerBottle', d)} />
          </View>
          <View className="flex justify-between items-center py-3">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">每件水含桶数</Text>
              <Text className="block text-xs text-gray-400 mt-1">配送时 1件 = {settings.bucketsPerCase}桶</Text>
            </View>
            <Stepper value={settings.bucketsPerCase} onAdjust={d => adjust('bucketsPerCase', d)} />
          </View>
        </Card>

        {/* 提醒阈值 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center gap-2 mb-3">
            <Bell size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">提醒阈值</Text>
          </View>
          <View className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">急需送水阈值（桶）</Text>
              <Text className="block text-xs text-gray-400 mt-1">余量 ≤ {settings.urgentBalance} 桶进入急需名单</Text>
            </View>
            <Stepper value={settings.urgentBalance} onAdjust={d => adjust('urgentBalance', d)} />
          </View>
          <View className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">红色预警天数</Text>
              <Text className="block text-xs text-gray-400 mt-1">{settings.criticalDays} 天显示红色 仅剩X天!</Text>
            </View>
            <Stepper value={settings.criticalDays} onAdjust={d => adjust('criticalDays', d)} />
          </View>
          <View className="flex justify-between items-center py-3">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">橙色预警天数</Text>
              <Text className="block text-xs text-gray-400 mt-1">≤ {settings.warningDays} 天显示橙色提醒</Text>
            </View>
            <Stepper value={settings.warningDays} onAdjust={d => adjust('warningDays', d)} />
          </View>
        </Card>

        {/* 录入默认 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center gap-2 mb-3">
            <Pen size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">录入默认</Text>
          </View>
          <View className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">默认套餐</Text>
              <Text className="block text-xs text-gray-400 mt-1">新建录入时的初始套餐</Text>
            </View>
            <View className="flex flex-wrap gap-1">
              {PACKAGES.slice(0, 4).map(p => (
                <Badge
                  key={p}
                  variant={settings.defaultPackage === p ? 'default' : 'outline'}
                  className="cursor-pointer text-xs"
                  onClick={() => update('defaultPackage', p)}
                >
                  {p}
                </Badge>
              ))}
            </View>
          </View>
          <View className="flex justify-between items-center py-3">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">AI 自动匹配套餐</Text>
              <Text className="block text-xs text-gray-400 mt-1">识别后按桶数自动选择最接近套餐</Text>
            </View>
            <Switch checked={settings.autoMatchPackage} onCheckedChange={v => update('autoMatchPackage', v)} />
          </View>
        </Card>

        {/* 通知提醒 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center gap-2 mb-3">
            <Clock size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">通知提醒</Text>
          </View>
          <View className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">每日配送提醒</Text>
              <Text className="block text-xs text-gray-400 mt-1">每天定时提醒查看急需送水名单</Text>
            </View>
            <Switch checked={settings.dailyReminder} onCheckedChange={v => update('dailyReminder', v)} />
          </View>
          <View className="flex justify-between items-center py-3">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">提醒时间</Text>
            </View>
            <View className="bg-white border border-gray-200 rounded px-2 py-1">
              <Text className="text-sm">{settings.reminderTime}</Text>
            </View>
          </View>
        </Card>

        {/* 权限管理 */}
        <Card className="mb-4 p-4">
          <View className="flex items-center gap-2 mb-3">
            <Shield size={16} color="#1890FF" />
            <Text className="block text-sm font-bold">权限管理</Text>
          </View>
          <View className="flex justify-between items-center py-3">
            <View className="flex-1 mr-3">
              <Text className="block text-sm font-medium">开放所有权限</Text>
              <Text className="block text-xs text-gray-400 mt-1">允许送水工查看所有客户 (慎用)</Text>
            </View>
            <Switch checked={settings.openPermissions} onCheckedChange={v => update('openPermissions', v)} />
          </View>
        </Card>

        {/* 底部按钮 */}
        <View className="flex gap-3 mb-8">
          <Button variant="outline" className="flex-1" onClick={handleRestore}>
            <RotateCcw size={14} color="#333" className="mr-1" />
            恢复默认
          </Button>
          <Button className="flex-1" onClick={handleSave}>
            <Save size={14} color="#333" className="mr-1" />
            保存设置
          </Button>
        </View>
      </ScrollView>
    </View>
  )
}

export default SettingsPage
