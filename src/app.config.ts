export default typeof defineAppConfig === 'function'
  ? defineAppConfig({
    pages: [
      'pages/index/index',
      'pages/dashboard/index',
      'pages/profile/index',
      'pages/customer-detail/index',
      'pages/order-entry/index',
      'pages/settings/index',
      'pages/ai-config/index',
      'pages/customer-profiles/index',
      'pages/team-manage/index',
      'pages/login/index'
    ],
    window: {
      backgroundTextStyle: 'light',
      navigationBarBackgroundColor: '#fff',
      navigationBarTitleText: '桶装水记账',
      navigationBarTextStyle: 'black'
    },
    tabBar: {
      color: '#999999',
      selectedColor: '#1890FF',
      backgroundColor: '#ffffff',
      borderStyle: 'black',
      list: [
        {
          pagePath: 'pages/index/index',
          text: '客户',
          iconPath: './assets/tabbar/users.png',
          selectedIconPath: './assets/tabbar/users-active.png'
        },
        {
          pagePath: 'pages/dashboard/index',
          text: '工作台',
          iconPath: './assets/tabbar/clipboard-list.png',
          selectedIconPath: './assets/tabbar/clipboard-list-active.png'
        },
        {
          pagePath: 'pages/profile/index',
          text: '我的',
          iconPath: './assets/tabbar/user-circle.png',
          selectedIconPath: './assets/tabbar/user-circle-active.png'
        }
      ]
    }
  })
  : {
    pages: [
      'pages/index/index',
      'pages/dashboard/index',
      'pages/profile/index',
      'pages/customer-detail/index',
      'pages/order-entry/index',
      'pages/settings/index',
      'pages/ai-config/index',
      'pages/customer-profiles/index',
      'pages/team-manage/index'
    ],
    window: {
      backgroundTextStyle: 'light',
      navigationBarBackgroundColor: '#fff',
      navigationBarTitleText: '桶装水记账',
      navigationBarTextStyle: 'black'
    },
    tabBar: {
      color: '#999999',
      selectedColor: '#1890FF',
      backgroundColor: '#ffffff',
      borderStyle: 'black',
      list: [
        {
          pagePath: 'pages/index/index',
          text: '客户',
          iconPath: './assets/tabbar/users.png',
          selectedIconPath: './assets/tabbar/users-active.png'
        },
        {
          pagePath: 'pages/dashboard/index',
          text: '工作台',
          iconPath: './assets/tabbar/clipboard-list.png',
          selectedIconPath: './assets/tabbar/clipboard-list-active.png'
        },
        {
          pagePath: 'pages/profile/index',
          text: '我的',
          iconPath: './assets/tabbar/user-circle.png',
          selectedIconPath: './assets/tabbar/user-circle-active.png'
        }
      ]
    }
  }
