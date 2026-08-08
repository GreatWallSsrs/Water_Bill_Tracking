import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import Taro from '@tarojs/taro'
import { ArrowLeft, Eye, EyeOff, RefreshCw, Plus, Cog, Minus } from 'lucide-react-taro'
import { getAIProviders, saveAIProviders, type AIProvider } from '@/utils/store'
import { getStatusBarHeight, isH5 } from '@/lib/platform'

const PROVIDER_TYPES = ['OpenAI', 'OpenAI-Response', 'Gemini', 'Anthropic', 'Azure OpenAI', 'New API', 'Ollama']

// 各提供商获取密钥的官网地址
const KEY_URLS: Record<string, string> = {
  silicon: 'https://account.siliconflow.cn/zh/login',
  minimax: 'https://account.minimaxi.com/unified-login',
  deepseek: 'https://platform.deepseek.com/sign_in'
}

const loadProviders = (): AIProvider[] => {
  // 过滤已移除的 CherryIN 和本地模型
  const providers = getAIProviders().filter(p => p.id !== 'cherry' && p.id !== 'local')
  if (providers.length !== getAIProviders().length) {
    saveAIProviders(providers)
  }
  return providers
}

export default function AIConfig() {
  const [providers, setProviders] = useState<AIProvider[]>(loadProviders())
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showKey, setShowKey] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [addName, setAddName] = useState('')
  const [addType, setAddType] = useState(PROVIDER_TYPES[0])

  const current = providers[Math.min(currentIndex, providers.length - 1)]

  const save = (next: AIProvider[]) => {
    setProviders(next)
    saveAIProviders(next)
  }

  const switchProvider = (i: number) => {
    setCurrentIndex(i)
    setShowKey(false)
  }

  const toggleEnabled = () => {
    const next = providers.map((p, i) => i === currentIndex ? { ...p, enabled: !p.enabled } : p)
    save(next)
  }

  const updateApiKey = (val: string) => {
    const next = providers.map((p, i) => i === currentIndex ? { ...p, apiKey: val } : p)
    save(next)
  }

  const updateBaseUrl = (val: string) => {
    const next = providers.map((p, i) => i === currentIndex ? { ...p, baseUrl: val } : p)
    save(next)
  }

  const testApiKey = () => {
    if (!current.apiKey) {
      Taro.showToast({ title: '请输入 Key', icon: 'none' })
      return
    }
    Taro.showToast({ title: '模拟检测：连接成功！', icon: 'success' })
  }

  const fetchModels = () => {
    Taro.showToast({ title: '模拟获取模型列表...', icon: 'loading' })
    setTimeout(() => {
      if (!current.models.length) {
        const next = providers.map((p, i) => i === currentIndex ? {
          ...p,
          models: [{ name: 'Model-A-v1', group: 'Standard' }, { name: 'Model-B-Pro', group: 'Pro' }]
        } : p)
        save(next)
      }
      Taro.showToast({ title: '获取完成', icon: 'success' })
    }, 1000)
  }

  const removeModel = (index: number) => {
    const next = providers.map((p, i) => i === currentIndex ? { ...p, models: p.models.filter((_, j) => j !== index) } : p)
    save(next)
  }

  const confirmAddProvider = () => {
    if (!addName.trim()) {
      Taro.showToast({ title: '请输入提供商名称', icon: 'none' })
      return
    }
    const newProvider: AIProvider = {
      id: `p_${Date.now()}`,
      name: addName.trim(),
      icon: addName.trim().charAt(0).toUpperCase(),
      color: '#1890FF',
      enabled: true,
      apiKey: '',
      baseUrl: '',
      models: []
    }
    save([...providers, newProvider])
    setCurrentIndex(providers.length)
    setShowAdd(false)
    setAddName('')
    Taro.showToast({ title: '已添加提供商', icon: 'success' })
  }

  const handleSaveAll = () => {
    saveAIProviders(providers)
    Taro.showToast({ title: 'AI 配置已保存', icon: 'success' })
  }

  const openKeyUrl = () => {
    const url = KEY_URLS[current.id]
    if (!url) {
      Taro.showToast({ title: '该提供商暂无密钥地址', icon: 'none' })
      return
    }
    if (isH5()) {
      window.open(url, '_blank')
    } else {
      Taro.setClipboardData({
        data: url,
        success: () => Taro.showToast({ title: '密钥链接已复制，请到浏览器打开', icon: 'none' })
      })
    }
  }

  if (!current) {
    return (
      <View className="flex flex-col h-full bg-gray-50">
        <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
          <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
            <ArrowLeft size={20} color="#333" />
          </View>
          <Text className="flex-1 text-lg font-bold text-center">AI 模型配置</Text>
          <View className="w-8" />
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-sm text-gray-400">暂无提供商</Text>
        </View>
      </View>
    )
  }

  // 模型按分组归类
  const groups: Record<string, string[]> = {}
  current.models.forEach(m => {
    if (!groups[m.group]) groups[m.group] = []
    groups[m.group].push(m.name)
  })

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">AI 模型配置</Text>
        <View className="w-8" />
      </View>

      <View className="flex-1 flex flex-row overflow-hidden">
        {/* 左侧提供商列表 */}
        <View className="w-24 bg-white border-r border-gray-100 overflow-y-auto py-2 flex-shrink-0">
          {providers.map((p, i) => (
            <View
              key={p.id}
              className={`flex flex-col items-center py-3 px-1 border-l-4 ${i === currentIndex ? 'bg-blue-50 border-blue-500' : 'border-transparent'}`}
              onClick={() => switchProvider(i)}
            >
              <View className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold mb-1" style={{ backgroundColor: p.color }}>
                <Text className="text-sm font-bold text-white">{p.icon}</Text>
              </View>
              <Text className="text-center text-xs leading-tight">{p.name}</Text>
              <View className={`mt-1 px-1 py-1 rounded text-xs ${p.enabled ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                <Text className={`text-xs ${p.enabled ? 'text-green-600' : 'text-gray-400'}`}>{p.enabled ? 'ON' : 'OFF'}</Text>
              </View>
            </View>
          ))}
          <View
            className="flex flex-col items-center py-3 px-1 border-l-4 border-transparent active:bg-gray-50"
            onClick={() => setShowAdd(true)}
          >
            <View className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 mb-1">
              <Plus size={16} color="#999" />
            </View>
            <Text className="text-center text-xs leading-tight text-gray-500">添加</Text>
          </View>
        </View>

        {/* 右侧配置区 */}
        <ScrollView className="flex-1 p-4 pr-6">
          <View className="bg-white rounded-xl p-5 mb-4 shadow-sm">
            {/* 头部 */}
            <View className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
              <View className="flex items-center gap-2">
                <View className="w-6 h-6 rounded flex items-center justify-center text-white font-bold" style={{ backgroundColor: current.color }}>
                  <Text className="text-xs font-bold text-white">{current.icon}</Text>
                </View>
                <Text className="text-lg font-bold">{current.name}</Text>
              </View>
              <Switch checked={current.enabled} onCheckedChange={toggleEnabled} />
            </View>

            {/* API 密钥 */}
            <View className="mb-5">
              <Text className="block text-sm font-bold mb-2">API 密钥</Text>
              <View className="flex gap-2">
                <View className="flex-1 flex items-center border border-gray-200 rounded-md overflow-hidden">
                  <Input
                    className="flex-1 p-2 text-sm"
                    password={!showKey}
                    placeholder="请输入 API Key"
                    value={current.apiKey}
                    onInput={(e) => updateApiKey(e.detail.value)}
                  />
                  <View className="px-2 flex items-center justify-center" onClick={() => setShowKey(!showKey)}>
                    {showKey ? <EyeOff size={16} color="#999" /> : <Eye size={16} color="#999" />}
                  </View>
                </View>
                <Button variant="outline" className="h-10 px-3 flex-shrink-0" onClick={testApiKey}>
                  <Text className="text-xs">检测</Text>
                </Button>
              </View>
              <View className="flex items-center justify-between mt-1">
                <Text className="text-xs text-blue-500" onClick={openKeyUrl}>点击这里获取密钥</Text>
                <Text className="text-xs text-gray-400">多个密钥使用逗号分隔</Text>
              </View>
            </View>

            {/* API 地址 */}
            <View className="mb-5">
              <Text className="block text-sm font-bold mb-2">API 地址</Text>
              <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                <Input
                  className="flex-1 p-2 text-sm"
                  placeholder="https://api.example.com"
                  value={current.baseUrl}
                  onInput={(e) => updateBaseUrl(e.detail.value)}
                />
              </View>
              <Text className="block text-xs text-gray-400 mt-1">预览: {current.baseUrl ? `${current.baseUrl}/v1/chat/completions` : '...'}</Text>
            </View>

            {/* 模型 */}
            <View>
              <View className="flex items-center justify-between mb-2">
                <View className="flex items-center gap-2">
                  <Text className="text-sm font-bold">模型</Text>
                  <Text className="text-xs text-gray-400 bg-gray-100 px-1 py-1 rounded">{current.models.length}</Text>
                </View>
                <View className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="border-blue-500 text-blue-500 bg-white" onClick={fetchModels}>
                    <RefreshCw size={12} color="#1890FF" />
                    <Text className="text-xs text-blue-500">获取模型列表</Text>
                  </Button>
                  <Button variant="outline" size="sm" className="border-gray-300 text-gray-500 px-2" onClick={() => setShowAdd(true)}>
                    <Plus size={14} color="#666" />
                  </Button>
                </View>
              </View>

              <View className="border border-gray-100 rounded-lg overflow-hidden mb-2">
                {current.models.length === 0 ? (
                  <View className="py-5 text-center">
                    <Text className="text-xs text-gray-400">暂无模型，请点击获取</Text>
                  </View>
                ) : (
                  Object.entries(groups).map(([group, names]) => (
                    <View key={group} className="border-b border-gray-100 last:border-0">
                      <View className="px-4 py-3 bg-gray-50">
                        <Text className="text-xs font-bold text-gray-500">{group}</Text>
                      </View>
                      {names.map((name, idx) => (
                        <View key={name} className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-50 last:border-0">
                          <Text className="text-xs font-mono">{name}</Text>
                          <View className="flex items-center gap-3">
                            <Text className="text-xs px-1 py-1 rounded bg-orange-50 text-orange-600 border border-orange-200">嵌入</Text>
                            <Cog size={14} color="#999" />
                            <View onClick={() => removeModel(idx)}>
                              <Minus size={14} color="#999" />
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  ))
                )}
              </View>
            </View>
          </View>

          <View className="text-right mb-4">
            <Button className="px-6" onClick={handleSaveAll}>
              <Text className="text-sm text-white">保存配置</Text>
            </Button>
          </View>
        </ScrollView>
      </View>

      {/* 添加提供商弹窗 */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加提供商</DialogTitle>
          </DialogHeader>
          <View className="space-y-4">
            <View className="w-16 h-16 mx-auto rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xl font-bold">
              <Text className="text-xl font-bold text-gray-500">{addName ? addName.charAt(0).toUpperCase() : 'P'}</Text>
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">提供商名称</Text>
              <Input placeholder="例如 OpenAI" value={addName} onInput={(e) => setAddName(e.detail.value)} />
            </View>
            <View>
              <Text className="block text-sm text-gray-500 mb-1">提供商类型</Text>
              <View className="flex flex-wrap gap-2">
                {PROVIDER_TYPES.map(t => (
                  <View key={t} className={`px-2 py-1 rounded-md text-xs border ${addType === t ? 'bg-blue-50 border-blue-500 text-blue-500 font-bold' : 'bg-gray-50 border-gray-200 text-gray-500'}`} onClick={() => setAddType(t)}>
                    <Text className={`text-xs ${addType === t ? 'text-blue-500 font-bold' : 'text-gray-500'}`}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <DialogFooter>
            <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
              <Text>取消</Text>
            </Button>
            <Button className="flex-1" onClick={confirmAddProvider}>
              <Text className="text-white">确定</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  )
}
