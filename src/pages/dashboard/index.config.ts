export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '工作台', navigationStyle: 'custom' })
  : { navigationBarTitleText: '工作台', navigationStyle: 'custom' }
