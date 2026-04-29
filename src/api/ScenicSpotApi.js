import request from '@/utils/request'

/**
 * 获取景点详情
 * @param {number} id - 景点ID
 * @param {object} callbacks - 回调函数 { onSuccess, onError }
 * @returns {Promise}
 */
export function getScenicSpotById(id, callbacks) {
  return request.get(`/scenic-spot/${id}`, null, callbacks)
}

/**
 * 批量获取景点详情
 * @param {Array<number>} ids - 景点ID数组
 * @param {object} callbacks - 回调函数 { onSuccess, onError }
 * @returns {Promise}
 */
export function getBatchScenicSpots(ids, callbacks) {
  // 如果后端支持批量查询，可以使用这个接口
  // 否则需要前端并发调用单个查询接口
  return request.post('/scenic-spot/batch', { ids }, callbacks)
}
