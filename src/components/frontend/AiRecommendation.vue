<template>
  <div class="ai-recommendation-container">
    <!-- 输入区域 -->
    <div class="input-container">
      <el-input
        v-model="userInput"
        type="textarea"
        :rows="2"
        placeholder="告诉我你的旅游需求，例如：我想去看山水风景，预算500元左右..."
        :disabled="isLoading"
        @keydown.enter.ctrl="sendMessage"
        class="message-input"
      />
      <el-button
        type="primary"
        :loading="isLoading"
        :disabled="!userInput.trim()"
        @click="sendMessage"
        class="send-button"
      >
        <i class="fas fa-paper-plane"></i>
        {{ isLoading ? '正在推荐...' : '获取推荐' }}
      </el-button>
    </div>

    <!-- 快捷问题 -->
    <div v-if="recommendations.length === 0 && !isLoading" class="quick-questions">
      <p class="quick-title">快速开始：</p>
      <button 
        v-for="(q, index) in quickQuestions" 
        :key="index"
        @click="sendQuickQuestion(q)"
        class="quick-question-btn"
      >
        {{ q }}
      </button>
    </div>

    <!-- 推荐结果 -->
    <div v-if="recommendations.length > 0" class="recommendations-list">
      <h3 class="result-title">为您推荐以下景点：</h3>
      <div class="scenic-cards">
        <div 
          v-for="item in recommendations" 
          :key="item.scenicSpotId" 
          class="scenic-card"
          @click="viewDetail(item.scenicSpotId)"
        >
          <!-- 封面图 -->
          <div class="card-cover" :style="{ backgroundImage: `url('${getImageUrl(item.imageUrl)}')` }">
            <span class="card-badge">AI推荐</span>
          </div>

          <!-- 景点信息 -->
          <div class="card-content">
            <div class="card-header">
              <h4 class="card-title">{{ item.name }}</h4>
              <span v-if="item.categoryName" class="card-category">
                <i class="fas fa-tag"></i>
                {{ item.categoryName }}
              </span>
            </div>

            <!-- 位置和价格 -->
            <div class="card-meta">
              <span class="meta-item">
                <i class="fas fa-map-marker-alt"></i>
                {{ item.location || '未知' }}
              </span>
              <span class="meta-item price">
                <i class="fas fa-ticket-alt"></i>
                {{ formatPrice(item.price) }}
              </span>
            </div>

            <!-- AI推荐理由 -->
            <p class="card-reason">
              <i class="fas fa-lightbulb"></i>
              {{ item.reason }}
            </p>

            <!-- 评论数和评分 -->
            <div class="card-stats">
              <span class="stat-item">
                <i class="fas fa-star"></i>
                {{ formatRating(item.rating) }}
              </span>
              <span class="stat-item">
                <i class="fas fa-comment"></i>
                {{ item.commentCount || 0 }}条评论
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <el-skeleton :rows="3" animated />
      <p class="loading-text">AI正在分析您的需求...</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { getRecommendationsWithDetails } from '@/api/AiRecommendationApi'
const baseAPI = process.env.VUE_APP_BASE_API || '/api'
const router = useRouter()

// 用户输入
const userInput = ref('')

// 是否加载中
const isLoading = ref(false)

// 推荐列表（已包含完整景点信息）
const recommendations = ref([])

// 快捷问题
const quickQuestions = [
  '有什么适合周末游玩的景点？',
  '推荐一些免费的景点',
  '想去看自然风光',
  '适合亲子游的地方'
]

/**
 * 发送消息获取推荐
 */
const sendMessage = async () => {
  const message = userInput.value.trim()
  if (!message) return

  isLoading.value = true
  recommendations.value = []

  getRecommendationsWithDetails(
    { userMessage: message },
    {
      onSuccess: (data) => {
        if (data.recommendations && data.recommendations.length > 0) {
          // 直接使用完整数据，无需额外请求
          recommendations.value = data.recommendations
          ElMessage.success(`为您找到${data.recommendations.length}个推荐景点`)
        } else {
          ElMessage.info('暂无匹配的景点，请尝试其他描述')
        }
        isLoading.value = false
      },
      onError: (error) => {
        console.error('AI推荐失败:', error)
        ElMessage.error('AI推荐服务暂时不可用，请稍后重试')
        isLoading.value = false
      }
    }
  )
}

/**
 * 发送快捷问题
 */
const sendQuickQuestion = (question) => {
  userInput.value = question
  sendMessage()
}

/**
 * 获取景点封面图
 * 
 * 使用background-image方式加载图片，避免img标签的加载失败无限循环问题
 * 如果imageUrl为空，返回占位图URL
 */
/**
 * 获取图片完整URL
 */
const getImageUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/300x200?text=暂无图片'
  return url.startsWith('http') ? url : baseAPI + url
}

/**
 * 格式化景点价格
 */
const formatPrice = (price) => {
  if (price === null || price === undefined) return '暂无价格'
  if (price === 0) return '免费'
  return `¥${price}`
}

/**
 * 格式化景点评分
 */
const formatRating = (rating) => {
  return rating ? rating.toFixed(1) : '暂无评分'
}

/**
 * 查看景点详情
 */
const viewDetail = (id) => {
  router.push(`/scenic/${id}`)
}
</script>

<style lang="scss" scoped>
.ai-recommendation-container {
  background: white;
  border-radius: 12px;
  padding: 32px;

}

.quick-questions {
  margin: 24px 0;

  .quick-title {
    color: #2d3748;
    font-size: 16px;
    margin-bottom: 16px;
    font-weight: 600;
  }

  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.quick-question-btn {
  background: #f8f9fa;
  border: 2px solid #e5e7eb;
  color: #4b5563;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  font-weight: 500;

  &:hover {
    background: #3b82f6;
    color: white;
    border-color: #3b82f6;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  }
}

.recommendations-list {
  margin-top: 32px;

  .result-title {
    color: #2d3748;
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 8px;

    &::before {
      content: '✨';
      font-size: 24px;
    }
  }
}

.scenic-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.scenic-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #e5e7eb;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    border-color: #3b82f6;

    .card-cover {
      transform: scale(1.05);
    }
  }

  .card-cover {
    position: relative;
    width: 100%;
    height: 200px;
    overflow: hidden;
    background: #f3f4f6 center / cover no-repeat;
    background-size: cover;
    background-position: center;
    transition: transform 0.3s ease;

    .card-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
    }
  }

  .card-content {
    padding: 16px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;

    .card-title {
      font-size: 18px;
      font-weight: 700;
      color: #1f2937;
      margin: 0;
      flex: 1;
      line-height: 1.4;
    }

    .card-category {
      background: #eff6ff;
      color: #3b82f6;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;

      i {
        margin-right: 4px;
      }
    }
  }

  .card-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e5e7eb;

    .meta-item {
      font-size: 13px;
      color: #6b7280;
      display: flex;
      align-items: center;
      gap: 4px;

      i {
        color: #9ca3af;
      }

      &.price {
        color: #ef4444;
        font-weight: 600;

        i {
          color: #ef4444;
        }
      }
    }
  }

  .card-reason {
    color: #4b5563;
    font-size: 14px;
    line-height: 1.6;
    margin: 12px 0;
    padding: 10px;
    background: #fef3c7;
    border-left: 3px solid #fbbf24;
    border-radius: 4px;

    i {
      color: #f59e0b;
      margin-right: 6px;
    }
  }

  .card-stats {
    display: flex;
    gap: 16px;
    padding-top: 12px;
    border-top: 1px solid #e5e7eb;

    .stat-item {
      font-size: 13px;
      color: #6b7280;
      display: flex;
      align-items: center;
      gap: 4px;

      i {
        color: #fbbf24;
      }
    }
  }
}

.loading-state {
  margin-top: 32px;
  padding: 24px;
  background: #f8f9fa;
  border-radius: 12px;
  border: 2px dashed #e5e7eb;

  .loading-text {
    text-align: center;
    color: #3b82f6;
    font-size: 16px;
    margin-top: 16px;
    font-weight: 600;
  }
}

.input-container {
  display: flex;
  gap: 12px;
  align-items: flex-end;

  .message-input {
    flex: 1;

    :deep(.el-textarea__inner) {
      border-radius: 8px;
      border: 2px solid #e5e7eb;
      background: white;
      font-size: 15px;
      padding: 12px 16px;
      transition: all 0.3s ease;
      
      &:hover {
        border-color: #cbd5e1;
      }
      
      &:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
    }
  }

  .send-button {
    height: 48px;
    padding: 0 24px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    background: #3b82f6;
    color: white;
    border: none;
    transition: all 0.3s ease;

    i {
      margin-right: 6px;
    }

    &:hover {
      background: #2563eb;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    &:active {
      transform: scale(0.98);
    }

    &.is-loading {
      background: #93c5fd;
      cursor: not-allowed;
    }
  }
}

/* 响应式样式 */
@media (max-width: 768px) {
  .ai-recommendation-container {
    padding: 20px;
    margin: 20px 0;
  }

  .scenic-cards {
    grid-template-columns: 1fr;
  }

  .quick-question-btn {
    padding: 10px 16px;
    font-size: 13px;
  }
}
</style>
