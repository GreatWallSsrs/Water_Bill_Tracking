import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Eye, EyeOff, RefreshCw, Plus } from 'lucide-react-taro'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { getAIProviders, saveAIProviders, type AIProvider } from '@/utils/store'

const PROVIDER_TYPES = ['OpenAI', 'OpenAI-Response', 'Gemini', 'Anthropic', 'Azure OpenAI', 'New API', 'CherryIN', 'Ollama']

const AIConfigPage = () => {
  const [providers, setProviders] = useState<AIProvider[]>(getAIProviders())
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('OpenAI')

  const current = providers[currentIndex]

  const toggleEnabled = () => {
    const updated = [...providers]
    updated[currentIndex] = { ...updated[currentIndex], enabled: !updated[currentIndex].enabled }
    setProviders(updated)
  }

  const updateApiKey = (val: string) => {
    const updated = [...providers]
    updated[currentIndex] = { ...updated[currentIndex], apiKey: val }
    setProviders(updated)
  }

  const updateBaseUrl = (val: string) => {
    const updated = [...providers]
    updated[currentIndex] = { ...updated[currentIndex], baseUrl: val }
    setProviders(updated)
  }

  const handleSave = () => {
    saveAIProviders(providers)
    Taro.showToast({ title: 'AI 配置已保存', icon: 'success' })
  }

  const handleTestKey = () => {
    if (!current.apiKey) {
      Taro.showToast({ title: '请输入 Key', icon: 'none' })
      return
    }
    Taro.showToast({ title: '模拟检测：连接成功', icon: 'success' })
  }

  const handleFetchModels = () => {
    Taro.showToast({ title: '模拟获取模型列表...', icon: 'none' })
    setTimeout(() => {
      if (!providers[currentIndex].models.length) {
        const updated = [...providers]
        updated[currentIndex] = {
          ...updated[currentIndex],
          models: [
            { name: 'Model-A-v1', group: 'Standard' },
            { name: 'Model-B-Pro', group: 'Pro' },
          ],
        }
        setProviders(updated)
      }
    }, 1000)
  }

  const confirmAddProvider = () => {
    if (!newName.trim()) {
      Taro.showToast({ title: '请输入名称', icon: 'none' })
      return
    }
    const colors = ['#722ED1', '#eb2f96', '#52C41A', '#1890FF', '#f5222d', '#FAAD14']
    const newProvider: AIProvider = {
      id: `custom_${Date.now()}`,
      name: newName,
      icon: newName.charAt(0).toUpperCase(),
      color: colors[providers.length % colors.length],
      enabled: true,
      apiKey: '',
      baseUrl: '',
      models: [],
    }
    const updated = [...providers, newProvider]
    setProviders(updated)
    setCurrentIndex(updated.length - 1)
    setShowAddDialog(false)
    setNewName('')
  }

  // 按 group 分组模型
  const modelGroups: Record<string, { name: string; group: string }[]> = {}
  current.models.forEach(m => {
    if (!modelGroups[m.group]) modelGroups[m.group] = []
    modelGroups[m.group].push(m)
  })

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="flex flex-1 overflow-hidden">
        {/* 左侧提供商列表 */}
        <ScrollView scrollY className="w-24 bg-white border-r border-gray-100 shrink-0">
          {providers.map((p, i) => (
            <View
              key={p.id}
              className={`flex flex-col items-center py-3 px-1 border-l-2 cursor-pointer ${i === currentIndex ? 'bg-blue-50 border-l-blue-500' : 'border-l-transparent'}`}
              onClick={() => setCurrentIndex(i)}
            >
              <View
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold mb-1"
                style={{ backgroundColor: p.color }}
              >
                {p.icon}
              </View>
              <Text className="block text-xs text-center leading-tight">{p.name}</Text>
              <Badge variant={p.enabled ? 'default' : 'secondary'} className="text-xs py-0 px-1 h-3 leading-3 mt-1">
                {p.enabled ? 'ON' : 'OFF'}
              </Badge>
            </View>
          ))}
        </ScrollView>

        {/* 右侧配置区 */}
        <ScrollView className="flex-1 px-4 pt-4">
          <Card className="mb-4 p-5">
            <View className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
              <View className="flex items-center gap-2">
                <View
                  className="w-6 h-6 rounded flex items-center justify-center text-white text-xs"
                  style={{ backgroundColor: current.color }}
                >
                  {current.icon}
                </View>
                <Text className="block text-lg font-bold">{current.name}</Text>
              </View>
              <Switch checked={current.enabled} onCheckedChange={toggleEnabled} />
            </View>

            {/* API Key */}
            <View className="mb-5">
              <Text className="block text-sm font-bold mb-2">API 密钥</Text>
              <View className="flex gap-2">
                <View className="flex-1 relative">
                  <View className="bg-white border border-gray-200 rounded-md px-3 py-2 flex items-center">
                    <Input
                      className="flex-1 bg-transparent text-sm border-none p-0"
                      placeholder="请输入 API Key"
                      value={current.apiKey}
                      password={!showPassword}
                      onInput={e => updateApiKey(e.detail.value)}
                    />
                    <View onClick={() => setShowPassword(!showPassword)} className="ml-2">
                      {showPassword ? <EyeOff size={16} color="#999" /> : <Eye size={16} color="#999" />}
                    </View>
                  </View>
                </View>
                <Button variant="outline" size="sm" onClick={handleTestKey}>检测</Button>
              </View>
              <Text className="block text-xs text-gray-400 mt-1">多个密钥使用逗号分隔</Text>
            </View>

            {/* API 地址 */}
            <View className="mb-5">
              <Text className="block text-sm font-bold mb-2">API 地址</Text>
              <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                <Input
                  className="w-full bg-transparent text-sm border-none p-0"
                  placeholder="https://api.example.com"
                  value={current.baseUrl}
                  onInput={e => updateBaseUrl(e.detail.value)}
                />
              </View>
              <Text className="block text-xs text-gray-400 mt-1">
                预览: {current.baseUrl ? `${current.baseUrl}/v1/chat/completions` : '...'}
              </Text>
            </View>

            {/* 模型列表 */}
            <View className="mb-5">
              <View className="flex items-center justify-between mb-3">
                <View className="flex items-center gap-2">
                  <Text className="block text-sm font-bold">模型</Text>
                  <Badge variant="secondary" className="text-xs">{current.models.length}</Badge>
                </View>
                <Button variant="outline" size="sm" onClick={handleFetchModels}>
                  <RefreshCw size={12} color="#333" className="mr-1" />
                  获取列表
                </Button>
              </View>

              {Object.keys(modelGroups).length > 0 ? (
                <View className="border border-gray-100 rounded-lg overflow-hidden mb-3">
                  {Object.entries(modelGroups).map(([group, models], gi) => (
                    <View key={group} className={gi > 0 ? 'border-t border-gray-100' : ''}>
                      <View className="bg-gray-50 px-4 py-2">
                        <Text className="block text-xs font-bold text-gray-500">{group}</Text>
                      </View>
                      {models.map(m => (
                        <View key={m.name} className="flex items-center justify-between px-4 py-3 bg-white">
                          <Text className="block text-sm font-mono">{m.name}</Text>
                          <View className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">嵌入</Badge>
                          </View>
                        </View>
                      ))}
                    </View>
                  ))}
                </View>
              ) : (
                <View className="text-center py-6 text-gray-400 text-sm border border-gray-100 rounded-lg mb-3">
                  暂无模型，请点击获取
                </View>
              )}

              <Button
                variant="outline"
                className="w-full border-dashed"
                onClick={() => setShowAddDialog(true)}
              >
                <Plus size={14} color="#333" className="mr-1" />
                添加
              </Button>
            </View>

            <View className="text-right">
              <Button onClick={handleSave}>保存配置</Button>
            </View>
          </Card>
        </ScrollView>
      </View>

      {/* 添加提供商弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>添加提供商</DialogTitle></DialogHeader>
          <View className="py-4">
            <View className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Text className="text-xl font-bold text-gray-500">{newName ? newName.charAt(0).toUpperCase() : 'P'}</Text>
            </View>
            <View className="mb-3">
              <Text className="block text-sm font-bold mb-1">提供商名称</Text>
              <View className="bg-white border border-gray-200 rounded-md px-3 py-2">
                <Input
                  className="w-full bg-transparent text-sm border-none p-0"
                  placeholder="例如 OpenAI"
                  value={newName}
                  onInput={e => setNewName(e.detail.value)}
                />
              </View>
            </View>
            <View>
              <Text className="block text-sm font-bold mb-1">提供商类型</Text>
              <View className="flex flex-wrap gap-2">
                {PROVIDER_TYPES.map(t => (
                  <Badge
                    key={t}
                    variant={newType === t ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setNewType(t)}
                  >
                    {t}
                  </Badge>
                ))}
              </View>
            </View>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={confirmAddProvider}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}

export default AIConfigPage
