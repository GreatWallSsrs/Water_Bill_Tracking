export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '参数设置' })
  : { navigationBarTitleText: '参数设置' }
