export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '客户管理', navigationStyle: 'custom' })
  : { navigationBarTitleText: '客户管理', navigationStyle: 'custom' }
