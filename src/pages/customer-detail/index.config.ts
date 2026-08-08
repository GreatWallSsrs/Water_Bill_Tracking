export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '客户详情', navigationStyle: 'custom' })
  : { navigationBarTitleText: '客户详情', navigationStyle: 'custom' }
