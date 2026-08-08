export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '团队管理', navigationStyle: 'custom' })
  : { navigationBarTitleText: '团队管理', navigationStyle: 'custom' }
