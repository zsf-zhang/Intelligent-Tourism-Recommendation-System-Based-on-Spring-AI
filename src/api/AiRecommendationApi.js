import request from '@/utils/request'

/**
 * AI景点推荐API
 * 
 * @module AiRecommendationApi
 */

/**
 * 获取结构化景点推荐（原始版本）
 * 
 * 直接返回景点ID和推荐理由列表，不包含景点详细信息
 * 
 * @param {object} params - 请求参数
 * @param {string} params.userMessage - 用户需求描述
 * @param {object} callbacks - 回调函数
 * @param {Function} callbacks.onSuccess - 成功回调，参数为推荐列表
 * @param {Function} callbacks.onError - 错误回调
 * @returns {Promise}
 * @deprecated 请使用 getRecommendationsWithDetails() 获取完整数据
 */
export function getRecommendations(params, callbacks) {
  return request.post('/ai/recommendation/recommend', params, callbacks)
}

/**
 * 获取完整的景点推荐（推荐使用）
 * 
 * 返回包含景点详细信息的推荐列表，包括：
 * - 景点名称、图片、位置、价格
 * - 景点分类、评分、评论数
 * - 推荐理由
 * 
 * 前端可直接渲染，无需额外请求景点详情
 * 
 * @param {object} params - 请求参数
 * @param {string} params.userMessage - 用户需求描述
 * @param {object} callbacks - 回调函数
 * @param {Function} callbacks.onSuccess - 成功回调，参数为完整推荐列表
 * @param {Function} callbacks.onError - 错误回调
 * @returns {Promise}
 */
export function getRecommendationsWithDetails(params, callbacks) {
  return request.post('/ai/recommendation/recommend-with-details', params, callbacks)
}

// 已移除旧的对话式API方法:
// - createSession: 创建会话（不再需要）
// - streamChat: 流式对话（不再需要）
// - chat: 非流式对话（不再需要）
// - getSessionHistory: 获取历史（不再需要）
// - clearSessionMemory: 清除记忆（不再需要）
