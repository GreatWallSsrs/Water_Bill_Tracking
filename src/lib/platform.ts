import Taro from "@tarojs/taro"

export const canUseDOM = () => typeof window !== "undefined" && typeof document !== "undefined"

export const isH5 = () => {
  try {
    return Taro.getEnv() === Taro.ENV_TYPE.WEB
  } catch {
    return canUseDOM()
  }
}

/** 状态栏高度（px）：H5 为 0，小程序为真实状态栏高度，用于自定义导航栏顶部避让 */
export const getStatusBarHeight = (): number => {
  if (isH5()) return 0
  try {
    const info = Taro.getWindowInfo
      ? Taro.getWindowInfo()
      : Taro.getSystemInfoSync()
    return info.statusBarHeight || 0
  } catch {
    return 0
  }
}

