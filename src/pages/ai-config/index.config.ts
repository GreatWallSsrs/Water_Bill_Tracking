export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: 'AI 模型配置' })
  : { navigationBarTitleText: 'AI 模型配置' }
