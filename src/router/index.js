import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Home',
        component: () => import('../views/Home.vue')
    },
    // 你可以在这里添加更多路由
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router

