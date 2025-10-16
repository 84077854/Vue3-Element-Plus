# Vue3 + Element Plus 项目

这是一个使用 Vue3 和 Element Plus 组件库搭建的项目。

## 项目结构

```
vue3/
├── index.html          # HTML 入口文件
├── package.json        # 项目依赖配置
├── vite.config.js      # Vite 构建配置
└── src/
    ├── main.js         # 应用入口
    └── App.vue         # 根组件（包含布局）
```

## 安装依赖

```bash
npm install
```

## 运行开发服务器

```bash
npm run dev
```

项目将在 http://localhost:3000 自动打开

## 构建生产版本

```bash
npm run build
```

## 技术栈

- **Vue 3.4.0** - 渐进式JavaScript框架
- **Vue Router 4.2.5** - 官方路由管理器
- **Pinia 2.1.7** - 新一代状态管理库
- **Axios 1.6.0** - HTTP客户端
- **Element Plus 2.5.0** - Vue3 UI组件库
- **Element Plus Icons** - Element Plus图标库
- **Vite 5.0.0** - 下一代前端构建工具

## 项目特性

✅ **完整的路由配置** - 使用Vue Router进行页面导航
✅ **状态管理** - 集成Pinia进行全局状态管理
✅ **HTTP请求封装** - Axios请求拦截器和响应拦截器
✅ **API模块化** - 统一的API接口管理
✅ **环境变量配置** - 开发/生产环境分离
✅ **路径别名** - 使用@作为src目录别名
✅ **代理配置** - 开发环境API代理配置

## 目录结构

```
vue3/
├── src/
│   ├── api/              # API接口
│   │   └── example.js    # 示例API
│   ├── router/           # 路由配置
│   │   └── index.js      # 路由配置文件
│   ├── stores/           # Pinia状态管理
│   │   └── counter.js    # 示例store
│   ├── utils/            # 工具函数
│   │   └── request.js    # Axios封装
│   ├── views/            # 页面组件
│   │   └── Home.vue      # 首页
│   ├── App.vue           # 根组件
│   └── main.js           # 应用入口
├── .env.development      # 开发环境变量
├── .env.production       # 生产环境变量
├── index.html            # HTML入口
├── package.json          # 项目依赖
└── vite.config.js        # Vite配置

```

## 布局说明

项目使用 Element Plus 的 Container 布局容器组件：
- **Header**：顶部导航栏（蓝色背景）
- **Aside**：左侧边栏（深灰色背景，200px宽度）
- **Main**：主要内容区域（浅灰色背景）
- **Footer**：底部页脚（深色背景）

## 使用说明

### API调用示例

```javascript
import { getUserList } from '@/api/example'

// 在组件中使用
const fetchUsers = async () => {
  try {
    const data = await getUserList({ page: 1, size: 10 })
    console.log(data)
  } catch (error) {
    console.error(error)
  }
}
```

### 状态管理示例

```javascript
import { useCounterStore } from '@/stores/counter'

// 在组件中使用
const counterStore = useCounterStore()
counterStore.increment()
console.log(counterStore.count)
```

