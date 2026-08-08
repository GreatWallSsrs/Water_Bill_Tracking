import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro from '@tarojs/taro'
import { ArrowLeft, RefreshCw, Plus, X, Eye, EyeOff } from 'lucide-react-taro'
import { getAIProviders, saveAIProviders, type AIProvider } from '@/utils/store'
import { getStatusBarHeight } from '@/lib/platform'

export default function AIConfig() {
  const [providers, setProviders] = useState<AIProvider[]>(getAIProviders())
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showKey, setShowKey] = useState<Record<string, boolean>>({})

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const updateProvider = (id: string, updates: Partial<AIProvider>) => {
    const newProviders = providers.map(p => p.id === id ? { ...p, ...updates } : p)
    setProviders(newProviders)
    saveAIProviders(newProviders)
  }

  const toggleEnabled = (id: string) => {
    const found = providers.find(item => item.id === id)
    if (found) updateProvider(id, { enabled: !found.enabled })
  }

  const addModel = (id: string) => {
    const found = providers.find(item => item.id === id)
    if (found) {
      const newModels = [...found.models, { name: '新模型', group: 'Default' }]
      updateProvider(id, { models: newModels })
    }
  }

  const removeModel = (providerId: string, modelIndex: number) => {
    const found = providers.find(item => item.id === providerId)
    if (found) {
      const newModels = found.models.filter((_, i) => i !== modelIndex)
      updateProvider(providerId, { models: newModels })
    }
  }

  const updateModel = (providerId: string, modelIndex: number, field: string, value: string) => {
    const found = providers.find(item => item.id === providerId)
    if (found) {
      const newModels = found.models.map((m, i) => i === modelIndex ? { ...m, [field]: value } : m)
      updateProvider(providerId, { models: newModels })
    }
  }

  const fetchModels = (_id: string) => {
    Taro.showToast({ title: '获取模型列表...', icon: 'loading' })
    setTimeout(() => {
      Taro.showToast({ title: '模拟获取完成', icon: 'success' })
    }, 1000)
  }

  const handleSave = () => {
    saveAIProviders(providers)
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 1500)
  }

  return (
    <View className="flex flex-col h-full bg-gray-50">
      <View className="bg-white px-4 pb-3 flex items-center border-b border-gray-100" style={{ paddingTop: getStatusBarHeight() + 12 }}>
        <View className="w-8 h-8 flex items-center justify-center" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#333" />
        </View>
        <Text className="flex-1 text-lg font-bold text-center">AI模型配置</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {providers.map(p => (
          <View key={p.id} className="bg-white rounded-xl shadow-sm mb-4 overflow-hidden">
            <View className="flex items-center gap-3 p-4" onClick={() => toggleExpand(p.id)}>
              <View className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: p.color }}>
                <Text className="text-sm font-bold text-white">{p.icon}</Text>
              </View>
              <View className="flex-1">
                <Text className="block text-sm font-bold">{p.name}</Text>
                <Text className="block text-xs text-gray-400">{p.enabled ? '已启用' : '未启用'}</Text>
              </View>
              <View className={`w-12 h-6 rounded-full p-1 ${p.enabled ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={(e) => { e.stopPropagation(); toggleEnabled(p.id) }}>
                <View className={`w-5 h-5 rounded-full bg-white shadow ${p.enabled ? 'ml-6' : ''}`} />
              </View>
            </View>

            {expandedId === p.id && (
              <View className="px-4 pb-4 border-t border-gray-50">
                <View className="mt-3">
                  <Text className="block text-xs text-gray-500 mb-1">API 密钥</Text>
                  <View className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                    <Input className="flex-1 p-2 text-sm" placeholder="输入API密钥" value={p.apiKey} onInput={(e) => updateProvider(p.id, { apiKey: e.detail.value })} />
                    <View className="w-8 h-8 flex items-center justify-center" onClick={() => setShowKey({ ...showKey, [p.id]: !showKey[p.id] })}>
                      {showKey[p.id] ? <EyeOff size={14} color="#888" /> : <Eye size={14} color="#888" />}
                    </View>
                  </View>
                </View>
                <View className="mt-3">
                  <Text className="block text-xs text-gray-500 mb-1">API 地址</Text>
                  <Input className="w-full p-2 border border-gray-200 rounded-md text-sm" placeholder="输入API地址" value={p.baseUrl} onInput={(e) => updateProvider(p.id, { baseUrl: e.detail.value })} />
                </View>
                <View className="mt-3">
                  <View className="flex items-center justify-between mb-2">
                    <Text className="text-xs text-gray-500">可用模型</Text>
                    <View className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-500 border border-blue-200 rounded text-xs" onClick={() => fetchModels(p.id)}>
                      <RefreshCw size={12} color="#1890FF" />
                      <Text className="text-xs text-blue-500">获取列表</Text>
                    </View>
                  </View>
                  {p.models.map((m, i) => (
                    <View key={i} className="flex items-center gap-2 mb-2">
                      <Input className="flex-1 p-2 border border-gray-200 rounded-md text-xs" value={m.name} onInput={(e) => updateModel(p.id, i, 'name', e.detail.value)} />
                      <Input className="w-20 p-2 border border-gray-200 rounded-md text-xs" value={m.group} onInput={(e) => updateModel(p.id, i, 'group', e.detail.value)} />
                      <View className="w-6 h-6 flex items-center justify-center text-red-500" onClick={() => removeModel(p.id, i)}>
                        <X size={12} color="#F5222D" />
                      </View>
                    </View>
                  ))}
                  <View className="flex items-center gap-1 px-2 py-1 bg-gray-50 text-gray-500 border border-gray-200 rounded text-xs mt-2" onClick={() => addModel(p.id)}>
                    <Plus size={14} color="#666" />
                    <Text className="text-xs text-gray-500">添加模型</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        ))}

        <View className="w-full py-3 bg-blue-500 text-white rounded-lg text-center text-sm font-bold" onClick={handleSave}>
          <Text className="text-sm font-bold text-white">保存配置</Text>
        </View>
        <View className="h-8" />
      </ScrollView>
    </View>
  )
}
