export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationStyle: 'custom',
    navigationBarTitleText: '登录'
  })
  : { navigationStyle: 'custom', navigationBarTitleText: '登录' }
