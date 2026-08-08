export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '录入订单' })
  : { navigationBarTitleText: '录入订单' }
