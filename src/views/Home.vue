<template>
  <div class="common-layout">
    <el-container>
      <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar-transition">
        <div class="aside-title" v-if="!isCollapse">菜单导航</div>
        <div class="aside-title-collapsed" v-else>
          <el-icon><Menu /></el-icon>
        </div>
        <el-tree
          v-if="!isCollapse"
          :data="treeData"
          :props="defaultProps"
          @node-click="handleNodeClick"
          :default-expand-all="true"
          highlight-current
        >
          <template #default="{ node, data }">
            <span class="custom-tree-node">
              <el-icon v-if="data.icon">
                <component :is="data.icon" />
              </el-icon>
              <span>{{ node.label }}</span>
            </span>
          </template>
        </el-tree>
        <div v-else class="collapsed-menu">
          <el-tooltip 
            v-for="item in treeData" 
            :key="item.id"
            placement="right"
            trigger="manual"
            v-model:visible="rootVisibleMap[item.id]"
            popper-class="custom-menu-popper"
            effect="light"
          >
            <template #content>
              <div class="submenu-list" @mouseenter="onRootEnter(item.id)" @mouseleave="onRootLeave(item.id)">
                <div class="submenu-title">{{ item.label }}</div>
                <template v-if="item.children && item.children.length > 0">
                  <template v-for="child in item.children" :key="child.id">
                    <!-- 如果子菜单还有下一级，使用嵌套tooltip -->
                    <el-tooltip 
                      v-if="child.children && child.children.length > 0"
                      placement="right"
                      trigger="manual"
                      v-model:visible="childVisibleMap[child.id]"
                      popper-class="custom-menu-popper"
                      effect="light"
                    >
                      <template #content>
                        <div class="submenu-list" @mouseenter="onChildEnter(child.id, item.id)" @mouseleave="onChildLeave(child.id, item.id)">
                          <div class="submenu-title">{{ child.label }}</div>
                          <div 
                            v-for="subChild in child.children" 
                            :key="subChild.id"
                            class="submenu-item"
                            @click="handleNodeClick(subChild)"
                          >
                            <el-icon v-if="subChild.icon" class="submenu-icon">
                              <component :is="subChild.icon" />
                            </el-icon>
                            <span>{{ subChild.label }}</span>
                          </div>
                        </div>
                      </template>
                      <div class="submenu-item submenu-item-has-children" @mouseenter="onChildEnter(child.id, item.id)" @mouseleave="onChildLeave(child.id, item.id)">
                        <el-icon v-if="child.icon" class="submenu-icon">
                          <component :is="child.icon" />
                        </el-icon>
                        <span>{{ child.label }}</span>
                        <el-icon class="submenu-arrow">
                          <ArrowRight />
                        </el-icon>
                      </div>
                    </el-tooltip>
                    <!-- 如果没有下一级，直接显示并可点击 -->
                    <div 
                      v-else
                      class="submenu-item"
                      @click="handleNodeClick(child)"
                    >
                      <el-icon v-if="child.icon" class="submenu-icon">
                        <component :is="child.icon" />
                      </el-icon>
                      <span>{{ child.label }}</span>
                    </div>
                  </template>
                </template>
                <div v-else class="submenu-item" @click="handleNodeClick(item)">
                  <span>{{ item.label }}</span>
                </div>
              </div>
            </template>
            <div class="collapsed-menu-item" @mouseenter="onRootEnter(item.id)" @mouseleave="onRootLeave(item.id)">
              <el-icon size="20">
                <component :is="item.icon" />
              </el-icon>
            </div>
          </el-tooltip>
        </div>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-content">
            <div class="header-left">
              <el-button 
                :icon="isCollapse ? Expand : Fold" 
                circle 
                @click="toggleSidebar"
                class="collapse-btn"
              />
              <el-divider direction="vertical" class="header-divider" />
              <el-breadcrumb separator="/" v-if="currentMenu">
                <el-breadcrumb-item>首页</el-breadcrumb-item>
                <el-breadcrumb-item 
                  v-for="(item, index) in menuPath" 
                  :key="index"
                >
                  {{ item }}
                </el-breadcrumb-item>
              </el-breadcrumb>
              <span v-else class="breadcrumb-placeholder">欢迎使用</span>
            </div>
            <div class="header-right">
              <span class="header-title">后台管理系统</span>
            </div>
          </div>
        </el-header>
        <el-container direction="vertical" class="main-container">
          <div class="tabs-bar" v-if="openedTabs.length > 0">
            <el-scrollbar>
              <div class="tabs-content">
                <el-tag
                  v-for="tab in openedTabs"
                  :key="tab.id"
                  :type="activeTabId === tab.id ? 'primary' : 'info'"
                  :effect="activeTabId === tab.id ? 'dark' : 'plain'"
                  closable
                  @close="handleCloseTab(tab)"
                  @click="handleTabClick(tab)"
                  class="tab-item"
                >
                  <el-icon v-if="tab.icon" class="tab-icon">
                    <component :is="tab.icon" />
                  </el-icon>
                  <span>{{ tab.label }}</span>
                </el-tag>
              </div>
            </el-scrollbar>
          </div>
          <el-main>
            <div class="main-content" v-if="currentMenu">
              <h2>{{ currentMenu.label }}</h2>
              <el-divider />
              <div class="content-body">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="菜单ID">{{ currentMenu.id }}</el-descriptions-item>
                  <el-descriptions-item label="菜单名称">{{ currentMenu.label }}</el-descriptions-item>
                  <el-descriptions-item label="菜单路径" :span="2">
                    {{ getMenuPath(currentMenu) }}
                  </el-descriptions-item>
                </el-descriptions>
                
                <el-card class="mt-20" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <span>内容区域</span>
                    </div>
                  </template>
                  <div class="content-placeholder">
                    <el-icon size="48" color="#909399"><Document /></el-icon>
                    <p>这里是 <strong>{{ currentMenu.label }}</strong> 的内容展示区域</p>
                    <p class="tip">可以根据不同的菜单加载不同的组件或内容</p>
                  </div>
                </el-card>
              </div>
            </div>
            <div class="main-content empty" v-else>
              <el-empty description="请从左侧菜单选择一项" />
            </div>
          </el-main>
        </el-container>
        <el-footer>Footer</el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Folder, Document, Menu, Setting, User, DataAnalysis, Expand, Fold, ArrowRight } from '@element-plus/icons-vue'

// 当前选中的菜单
const currentMenu = ref(null)

// 菜单路径记录（用于显示面包屑）
const menuPath = ref([])

// 已打开的标签页
const openedTabs = ref([])

// 当前激活的标签ID
const activeTabId = ref(null)

// 侧边栏是否折叠
const isCollapse = ref(false)

// 手动控制折叠态下各级弹框的可见性
const rootVisibleMap = ref({})
const childVisibleMap = ref({})

let rootHideTimers = {}
let childHideTimers = {}

const clearTimer = (map, id) => {
  if (map[id]) {
    clearTimeout(map[id])
    delete map[id]
  }
}

// 根级弹框进入/离开
const onRootEnter = (rootId) => {
  clearTimer(rootHideTimers, rootId)
  rootVisibleMap.value = { ...rootVisibleMap.value, [rootId]: true }
}

const onRootLeave = (rootId) => {
  clearTimer(rootHideTimers, rootId)
  rootHideTimers[rootId] = setTimeout(() => {
    rootVisibleMap.value = { ...rootVisibleMap.value, [rootId]: false }
  }, 600) // 留更长的缓冲时间
}

// 子级弹框进入/离开（保持父级可见）
const onChildEnter = (childId, rootId) => {
  clearTimer(childHideTimers, childId)
  clearTimer(rootHideTimers, rootId)
  // 显示父级与子级
  rootVisibleMap.value = { ...rootVisibleMap.value, [rootId]: true }
  childVisibleMap.value = { ...childVisibleMap.value, [childId]: true }
}

const onChildLeave = (childId, rootId) => {
  clearTimer(childHideTimers, childId)
  childHideTimers[childId] = setTimeout(() => {
    childVisibleMap.value = { ...childVisibleMap.value, [childId]: false }
  }, 600)
  // 父级稍后隐藏（若未再次进入）
  clearTimer(rootHideTimers, rootId)
  rootHideTimers[rootId] = setTimeout(() => {
    rootVisibleMap.value = { ...rootVisibleMap.value, [rootId]: false }
  }, 650)
}

// 树形菜单数据
const treeData = ref([
  {
    id: 1,
    label: '系统管理',
    icon: Setting,
    children: [
      {
        id: 11,
        label: '用户管理',
        icon: User
      },
      {
        id: 12,
        label: '角色管理',
        icon: Menu
      },
      {
        id: 13,
        label: '权限管理',
        icon: Document
      }
    ]
  },
  {
    id: 2,
    label: '数据分析',
    icon: DataAnalysis,
    children: [
      {
        id: 21,
        label: '销售数据',
        icon: Document
      },
      {
        id: 22,
        label: '用户数据',
        icon: Document
      },
      {
        id: 23,
        label: '财务数据',
        icon: Document
      }
    ]
  },
  {
    id: 3,
    label: '文档中心',
    icon: Folder,
    children: [
      {
        id: 31,
        label: '产品文档',
        icon: Document
      },
      {
        id: 32,
        label: '技术文档',
        icon: Document
      },
      {
        id: 33,
        label: '使用手册',
        icon: Document,
        children: [
          {
            id: 331,
            label: '快速入门',
            icon: Document
          },
          {
            id: 332,
            label: '高级功能',
            icon: Document
          }
        ]
      }
    ]
  }
])

// 树形配置
const defaultProps = {
  children: 'children',
  label: 'label'
}

// 查找菜单路径
const findMenuPath = (menus, targetId, path = []) => {
  for (const menu of menus) {
    const currentPath = [...path, menu.label]
    if (menu.id === targetId) {
      return currentPath
    }
    if (menu.children) {
      const result = findMenuPath(menu.children, targetId, currentPath)
      if (result) return result
    }
  }
  return null
}

// 获取菜单路径字符串
const getMenuPath = (menu) => {
  if (!menu) return ''
  const path = findMenuPath(treeData.value, menu.id)
  return path ? path.join(' / ') : menu.label
}

// 节点点击事件
const handleNodeClick = (data) => {
  console.log('点击了菜单项：', data)
  
  // 如果有子菜单，不打开页面，只展开/收起
  if (data.children && data.children.length > 0) {
    console.log('该菜单有子菜单，不打开页面')
    return
  }
  
  // 检查标签是否已存在
  const existingTab = openedTabs.value.find(tab => tab.id === data.id)
  
  if (!existingTab) {
    // 不存在则添加新标签
    openedTabs.value.push({
      id: data.id,
      label: data.label,
      icon: data.icon
    })
  }
  
  // 设置当前激活的标签和菜单
  activeTabId.value = data.id
  currentMenu.value = data
  menuPath.value = findMenuPath(treeData.value, data.id) || [data.label]
}

// 标签点击事件
const handleTabClick = (tab) => {
  activeTabId.value = tab.id
  // 根据标签ID找到对应的菜单数据
  const findMenuById = (menus, id) => {
    for (const menu of menus) {
      if (menu.id === id) return menu
      if (menu.children) {
        const found = findMenuById(menu.children, id)
        if (found) return found
      }
    }
    return null
  }
  
  const menu = findMenuById(treeData.value, tab.id)
  if (menu) {
    currentMenu.value = menu
    menuPath.value = findMenuPath(treeData.value, menu.id) || [menu.label]
  }
}

// 关闭标签事件
const handleCloseTab = (tab) => {
  const index = openedTabs.value.findIndex(t => t.id === tab.id)
  openedTabs.value.splice(index, 1)
  
  // 如果关闭的是当前激活的标签
  if (activeTabId.value === tab.id) {
    if (openedTabs.value.length > 0) {
      // 激活相邻的标签
      const newActiveTab = openedTabs.value[Math.max(0, index - 1)]
      handleTabClick(newActiveTab)
    } else {
      // 没有标签了，清空当前菜单
      activeTabId.value = null
      currentMenu.value = null
      menuPath.value = []
    }
  }
}

// 切换侧边栏折叠状态
const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}
</script>

<style scoped>
.common-layout {
  height: 100%;
}

.el-container {
  height: 100%;
}

.el-header {
  background-color: #409EFF;
  color: white;
  padding: 0 20px;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.collapse-btn {
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
}

.collapse-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
  color: white;
}

.header-divider {
  height: 20px;
  margin: 0;
  border-color: rgba(255, 255, 255, 0.3);
}

.header-title {
  font-size: 20px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
}

.el-breadcrumb {
  font-size: 14px;
}

:deep(.el-breadcrumb__item) {
  display: inline-flex;
  align-items: center;
}

:deep(.el-breadcrumb__inner) {
  color: rgba(255, 255, 255, 0.85);
  font-weight: normal;
}

:deep(.el-breadcrumb__separator) {
  color: rgba(255, 255, 255, 0.65);
  margin: 0 8px;
}

:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: white;
  font-weight: 500;
}

.breadcrumb-placeholder {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.el-aside {
  background-color: #304156;
  color: white;
  overflow-x: hidden;
  overflow-y: auto;
}

.sidebar-transition {
  transition: width 0.3s ease;
}

.aside-title {
  padding: 20px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background-color: #263445;
  border-bottom: 1px solid #1f2d3d;
}

.aside-title-collapsed {
  padding: 20px 0;
  text-align: center;
  font-size: 24px;
  color: #fff;
  background-color: #263445;
  border-bottom: 1px solid #1f2d3d;
  display: flex;
  justify-content: center;
  align-items: center;
}

.collapsed-menu {
  padding: 10px 0;
}

.collapsed-menu-item {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50px;
  cursor: pointer;
  color: #bfcbd9;
  transition: all 0.3s;
}

.collapsed-menu-item:hover {
  background-color: #263445;
  color: white;
}

.submenu-list {
  min-width: 200px;
  padding: 8px;
  background: #48576a;
  border-radius: 4px;
  overflow: visible;
  box-shadow: none;
  border: none;
  position: relative;
}

.submenu-list::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 0;
  width: 8px;
  height: 100%;
  background: transparent;
}

.submenu-title {
  padding: 10px 12px;
  font-weight: bold;
  font-size: 13px;
  color: #e8eaed;
  background: transparent;
  margin: 0 0 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: none;
}

.submenu-item {
  padding: 10px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #d3d7de;
  background: transparent;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  border-radius: 4px;
  margin: 2px 0;
}

.submenu-item:last-child {
  border-bottom: none;
}

.submenu-item::before {
  display: none;
}

.submenu-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding-left: 12px;
}

.submenu-icon {
  font-size: 16px;
  transition: none;
}

.submenu-item:hover .submenu-icon {
  transform: none;
}

.submenu-item-has-children {
  position: relative;
  padding-right: 30px;
}

.submenu-item-has-children::after {
  content: '';
  position: absolute;
  right: -15px;
  top: -4px;
  width: 15px;
  height: calc(100% + 8px);
  background: transparent;
  z-index: 1000;
}

.submenu-arrow {
  position: absolute;
  right: 12px;
  font-size: 14px;
  transition: transform 0.3s ease;
}

.submenu-item-has-children:hover .submenu-arrow {
  transform: translateX(3px);
}

.el-tree {
  background-color: transparent;
  color: #bfcbd9;
  padding: 10px 0;
}

:deep(.el-tree-node__content) {
  height: 40px;
  padding: 0 10px;
  color: #bfcbd9;
}

:deep(.el-tree-node__content:hover) {
  background-color: #263445;
}

:deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: #409EFF;
  color: white;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.custom-tree-node .el-icon {
  font-size: 16px;
}

:deep(.el-tree-node__expand-icon) {
  color: #bfcbd9;
}

:deep(.el-tree-node__expand-icon.is-leaf) {
  color: transparent;
}

/* 滚动条样式 */
.el-aside::-webkit-scrollbar {
  width: 6px;
}

.el-aside::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.el-aside::-webkit-scrollbar-thumb:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.main-container {
  flex: 1;
  overflow: hidden;
}

.tabs-bar {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 8px 10px;
  min-height: 48px;
}

.tabs-content {
  display: flex;
  gap: 8px;
  flex-wrap: nowrap;
  padding: 2px 0;
}

.tab-item {
  cursor: pointer;
  padding: 8px 16px;
  font-size: 14px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s;
}

.tab-item:hover {
  transform: translateY(-2px);
}

.tab-icon {
  font-size: 14px;
}

.el-main {
  background-color: #f0f2f5;
  color: #333;
  padding: 20px;
  flex: 1;
  overflow: auto;
}

.main-content h2 {
  color: #303133;
  margin-bottom: 20px;
}

.content-body {
  margin-top: 20px;
}

.mt-20 {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.content-placeholder {
  text-align: center;
  padding: 40px 20px;
  color: #606266;
}

.content-placeholder p {
  margin: 10px 0;
  font-size: 16px;
}

.content-placeholder .tip {
  color: #909399;
  font-size: 14px;
}

.main-content.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.el-footer {
  background-color: #303133;
  color: white;
  text-align: center;
  line-height: 60px;
}
</style>

<style>
/* 自定义菜单弹出框样式 */
.custom-menu-popper {
  padding: 0 !important;
  background: transparent !important;
  border: none !important;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.15) !important;
}

.custom-menu-popper.is-light {
  border: none !important;
  background: transparent !important;
}

.custom-menu-popper .el-popper__arrow {
  display: none !important;
}

.custom-menu-popper.el-popper {
  border: none !important;
  background: transparent !important;
}
</style>

