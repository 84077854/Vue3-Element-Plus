import request from '@/utils/request'

// 示例：获取用户列表
export function getUserList(params) {
    return request({
        url: '/users',
        method: 'get',
        params
    })
}

// 示例：获取用户详情
export function getUserDetail(id) {
    return request({
        url: `/users/${id}`,
        method: 'get'
    })
}

// 示例：创建用户
export function createUser(data) {
    return request({
        url: '/users',
        method: 'post',
        data
    })
}

// 示例：更新用户
export function updateUser(id, data) {
    return request({
        url: `/users/${id}`,
        method: 'put',
        data
    })
}

// 示例：删除用户
export function deleteUser(id) {
    return request({
        url: `/users/${id}`,
        method: 'delete'
    })
}

