export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '录入订单', navigationStyle: 'custom' })
  : { navigationBarTitleText: '录入订单', navigationStyle: 'custom' }
