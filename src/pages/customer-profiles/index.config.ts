export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '客户档案管理', navigationStyle: 'custom' })
  : { navigationBarTitleText: '客户档案管理', navigationStyle: 'custom' }
