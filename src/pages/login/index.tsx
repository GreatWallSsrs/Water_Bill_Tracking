import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Droplets, Eye, EyeOff, Phone, Lock } from 'lucide-react-taro'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getStatusBarHeight } from '@/lib/platform'
import { Network } from '@/network'
import { setLoginUser, setAuthToken } from '@/utils/store'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!phone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!password) {
      Taro.showToast({ title: '请输入密码', icon: 'none' })
      return
    }
    setLoading(true)
    try {
      console.log('[Login] 请求登录:', { url: '/api/auth/login', method: 'POST', data: { phone, password } })
      const res = await Network.request({
        url: '/api/auth/login',
        method: 'POST',
        data: { phone: phone.trim(), password }
      })
      console.log('[Login] 登录响应:', res.data)
      const { code, msg, data } = res.data || {}
      if (code === 0 && data) {
        setAuthToken(data.token)
        setLoginUser(data.user)
        Taro.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => {
          Taro.switchTab({ url: '/pages/profile/index' })
        }, 800)
      } else {
        Taro.showToast({ title: msg || '登录失败', icon: 'none' })
      }
    } catch (err: any) {
      console.error('[Login] 登录失败:', err)
      const msg = err?.data?.message || err?.errMsg || '网络异常，请重试'
      Taro.showToast({ title: msg, icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="flex flex-col h-full" style={{ backgroundColor: '#f5f7fa' }}>
      {/* 顶部蓝色渐变区域 */}
      <View
        className="w-full flex items-center justify-center"
        style={{
          paddingTop: getStatusBarHeight() + 60,
          paddingBottom: 60,
          background: 'linear-gradient(135deg, #1890FF, #69c0ff)',
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
        }}
      >
        <View className="w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
          <Droplets size={44} color="#fff" />
        </View>
      </View>

      {/* 登录表单 */}
      <View className="flex-1 px-6 -mt-8">
        <View className="bg-white rounded-2xl shadow-sm px-6 py-8">
          <Text className="block text-xl font-bold text-center mb-1">桶装水记账</Text>
          <Text className="block text-xs text-gray-400 text-center mb-8">欢迎登录，管理您的客户与配送</Text>

          {/* 手机号输入 */}
          <View className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 mb-4">
            <Phone size={18} color="#999" />
            <Input
              className="flex-1 bg-transparent"
              placeholder="请输入手机号"
              value={phone}
              maxlength={11}
              type="number"
              onInput={(e) => setPhone(e.detail.value)}
            />
          </View>

          {/* 密码输入 */}
          <View className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 mb-6">
            <Lock size={18} color="#999" />
            <Input
              className="flex-1 bg-transparent"
              placeholder="请输入密码"
              value={password}
              password={!showPwd}
              onInput={(e) => setPassword(e.detail.value)}
            />
            <View onClick={() => setShowPwd(!showPwd)}>
              {showPwd ? <Eye size={18} color="#999" /> : <EyeOff size={18} color="#999" />}
            </View>
          </View>

          {/* 登录按钮 */}
          <Button className="w-full" onClick={handleLogin}>
            <Text>{loading ? '登录中...' : '登 录'}</Text>
          </Button>

          <Text className="block text-xs text-gray-400 text-center mt-4">
            演示账号: 13534102134 / 123456
          </Text>
        </View>

        <Text className="block text-xs text-gray-400 text-center mt-6">
          登录即表示同意《用户协议》和《隐私政策》
        </Text>
      </View>
    </View>
  )
}
