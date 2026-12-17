export interface MenuItemData {
  index: string
  label: string
  icon?: string
  isImg?: boolean
  disabled?: boolean
  /** 与路由 `meta.navHot` 同步，在导航文案旁显示角标 */
  navHot?: boolean
  /** 路由 `meta.navAggregate` 控制的分组菜单 */
  navAggregate?: boolean
  externalUrl?: string
  children?: MenuItemData[]
}

export interface MenuProps {
  mode?: 'horizontal' | 'vertical'
  defaultActive?: string
  defaultOpeneds?: string[]
  uniqueOpened?: boolean
  backgroundColor?: string
  textColor?: string
  activeTextColor?: string
  popupBorderColor?: string
  popupBackgroundColor?: string
  collapse?: boolean
  closeOnSelect?: boolean
}

export interface MenuItemProps {
  index: string
  disabled?: boolean
  backgroundColor?: string
}

export interface SubMenuProps {
  index: string
  disabled?: boolean
  popupBorderColor?: string
  popupBackgroundColor?: string
  hideArrow?: boolean
}

export interface MenuContext {
  activeIndex: string
  openedMenus: string[]
  mode: 'horizontal' | 'vertical'
  backgroundColor?: string
  textColor?: string
  activeTextColor?: string
  popupBorderColor?: string
  popupBackgroundColor?: string
  collapse: boolean
  closeOnSelect: boolean
  handleMenuItemClick: (index: string) => void
  handleSubMenuClick: (index: string) => void
}
