import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 使用组合式API风格定义store
export const useCounterStore = defineStore('counter', () => {
    // 状态
    const count = ref(0)

    // 计算属性
    const doubleCount = computed(() => count.value * 2)

    // 方法
    function increment() {
        count.value++
    }

    function decrement() {
        count.value--
    }

    return {
        count,
        doubleCount,
        increment,
        decrement
    }
})

