export const abpTabBar = {
  color: '#7d877f' as const,
  selectedColor: '#146c5b' as const,
  backgroundColor: '#fffdf9' as const,
  borderStyle: 'white' as const,
  list: [
    {
      pagePath: 'pages/home/index/index',
      text: '首页',
      iconPath: 'static/tabbar/home.png',
      selectedIconPath: 'static/tabbar/home-active.png',
    },
    {
      pagePath: 'pages/home/todo/index',
      text: '待办',
      iconPath: 'static/tabbar/todo.png',
      selectedIconPath: 'static/tabbar/todo-active.png',
    },
    {
      pagePath: 'pages/home/message/index',
      text: '消息',
      iconPath: 'static/tabbar/message.png',
      selectedIconPath: 'static/tabbar/message-active.png',
    },
    {
      pagePath: 'pages/home/mine/index',
      text: '我的',
      iconPath: 'static/tabbar/mine.png',
      selectedIconPath: 'static/tabbar/mine-active.png',
    },
  ],
}
