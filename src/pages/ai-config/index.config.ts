export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: 'AI模型配置' })
  : { navigationBarTitleText: 'AI模型配置' }
