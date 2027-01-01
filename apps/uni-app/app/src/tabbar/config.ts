export const abpTabBar = {
  color: '#7d877f' as const,
  selectedColor: '#146c5b' as const,
  backgroundColor: '#fffdf9' as const,
  borderStyle: 'white' as const,
  list: [
    {
      pagePath: 'pages/home/index/index',
      text: '%tabbar.home%',
      iconPath: 'static/tabbar/home.png',
      selectedIconPath: 'static/tabbar/home-active.png',
    },
    {
      pagePath: 'pages/home/todo/index',
      text: '%tabbar.todo%',
      iconPath: 'static/tabbar/todo.png',
      selectedIconPath: 'static/tabbar/todo-active.png',
    },
    {
      pagePath: 'pages/home/message/index',
      text: '%tabbar.message%',
      iconPath: 'static/tabbar/message.png',
      selectedIconPath: 'static/tabbar/message-active.png',
    },
    {
      pagePath: 'pages/home/mine/index',
      text: '%tabbar.mine%',
      iconPath: 'static/tabbar/mine.png',
      selectedIconPath: 'static/tabbar/mine-active.png',
    },
  ],
}
