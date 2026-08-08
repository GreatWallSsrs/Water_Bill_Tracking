import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Plus } from 'lucide-react-taro'

/** 快速录入悬浮按钮：在客户/工作台/我的三个 Tab 页展示，点击进入录入订单页 */
export default function QuickEntryFab() {
  const goEntry = () => {
    Taro.navigateTo({ url: '/pages/order-entry/index' })
  }
  return (
    <View
      style={{
        position: 'fixed',
        right: 20,
        bottom: 80,
        zIndex: 95
      }}
      onClick={goEntry}
    >
      <View className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
        <Plus size={24} color="#fff" />
      </View>
    </View>
  )
}
