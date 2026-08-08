export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: 'AI模型配置', navigationStyle: 'custom' })
  : { navigationBarTitleText: 'AI模型配置', navigationStyle: 'custom' }
