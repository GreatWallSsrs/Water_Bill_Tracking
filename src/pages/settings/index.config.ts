export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '参数设置', navigationStyle: 'custom' })
  : { navigationBarTitleText: '参数设置', navigationStyle: 'custom' }
