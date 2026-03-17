<template>
  <div class="stats-page">
    <div class="header">
      <h1>📊 数据统计</h1>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else class="stats-content">
      <!-- 总览卡片 -->
      <div class="overview-cards">
        <div class="stat-card total">
          <div class="stat-icon">📚</div>
          <div class="stat-number">{{ stats.total?.[0]?.count || 0 }}</div>
          <div class="stat-label">总藏书</div>
        </div>
        
        <div class="stat-card value">
          <div class="stat-icon">💰</div>
          <div class="stat-number">¥{{ totalValue }}</div>
          <div class="stat-label">总价值</div>
        </div>
      </div>
      
      <!-- 阅读状态分布 -->
      <div class="section" v-if="statusData.length > 0">
        <h2>📖 阅读状态</h2>
        
        <div class="status-chart">
          <div class="chart-bar">
            <div 
              v-for="item in statusData" 
              :key="item.status"
              class="bar-segment"
              :class="item.status"
              :style="{ width: item.percentage + '%' }"
            ></div>
          </div>
          
          <div class="chart-legend">
            <div v-for="item in statusData" :key="item.status" class="legend-item">
              <span class="dot" :class="item.status"></span>
              <span class="label">{{ item.status }}</span>
              <span class="count">{{ item.count }}本</span>
              <span class="percent">{{ item.percentage }}%</span>
            </div>
          </div>
        </div>      </div>
      
      <!-- 存放位置分布 -->
      <div class="section" v-if="locationData.length > 0">
        <h2>📍 存放位置</h2>
        
        <div class="location-list">
          <div v-for="item in locationData" :key="item.location" class="location-item">
            <div class="location-info">
              <span class="location-name">{{ item.location }}</span>
              <span class="location-count">{{ item.count }}本</span>
            </div>
            
            <div class="location-bar">
              <div class="location-progress" :style="{ width: item.percentage + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 导出 -->
      <div class="section">
        <h2>📥 数据导出</h2>
        
        <div class="export-actions">
          <a href="/api/export/csv" class="btn-export">
            <span class="icon">📄</span>
            <span>导出CSV</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Stats',
  data() {
    return {
      loading: true,
      stats: {}
    }
  },
  computed: {
    totalValue() {
      const total = this.stats.totalValue?.[0]?.total
      return total ? parseFloat(total).toFixed(2) : '0.00'
    },
    statusData() {
      if (!this.stats.byStatus) return []
      
      const total = this.stats.total?.[0]?.count || 0
      if (total === 0) return []
      
      const statusOrder = ['已读', '在读', '未读']
      
      return this.stats.byStatus
        .map(item => ({
          status: item.reading_status,
          count: item.count,
          percentage: Math.round((item.count / total) * 100)
        }))
        .sort((a, b) => {
          const idxA = statusOrder.indexOf(a.status)
          const idxB = statusOrder.indexOf(b.status)
          return idxA - idxB
        })
    },
    locationData() {
      if (!this.stats.byLocation) return []
      
      const total = this.stats.total?.[0]?.count || 0
      if (total === 0) return []
      
      return this.stats.byLocation
        .filter(item => item.location)
        .map(item => ({
          location: item.location,
          count: item.count,
          percentage: Math.round((item.count / total) * 100)
        }))
        .sort((a, b) => b.count - a.count)
    }
  },
  mounted() {
    this.loadStats()
  },
  methods: {
    async loadStats() {
      this.loading = true
      try {
        const res = await axios.get('/api/stats')
        if (res.data.success) {
          this.stats = res.data.data
        }
      } catch (err) {
        console.error('加载统计失败:', err)
        alert('加载统计数据失败')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.stats-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  margin-bottom: 25px;
}

.header h1 {
  font-size: 24px;
  color: #333;
}

.loading {
  text-align: center;
  padding: 60px;
  color: #999;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  padding: 25px 20px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.stat-card.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-card.value {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 10px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.section {
  background: white;
  border-radius: 16px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.section h2 {
  font-size: 16px;
  color: #333;
  margin-bottom: 20px;
}

/* 状态图表 */
.status-chart {
  margin-top: 15px;
}

.chart-bar {
  display: flex;
  height: 30px;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 20px;
}

.bar-segment {
  height: 100%;
  transition: width 0.5s ease;
}

.bar-segment.已读 {
  background: linear-gradient(90deg, #4caf50, #81c784);
}

.bar-segment.在读 {
  background: linear-gradient(90deg, #ff9800, #ffb74d);
}

.bar-segment.未读 {
  background: linear-gradient(90deg, #2196f3, #64b5f6);
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.legend-item .dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-item .dot.已读 {
  background: #4caf50;
}

.legend-item .dot.在读 {
  background: #ff9800;
}

.legend-item .dot.未读 {
  background: #2196f3;
}

.legend-item .label {
  color: #666;
}

.legend-item .count {
  color: #999;
}

.legend-item .percent {
  font-weight: bold;
  color: #333;
}

/* 位置列表 */
.location-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.location-item {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 12px;
}

.location-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.location-name {
  font-weight: bold;
  color: #333;
}

.location-count {
  color: #999;
  font-size: 13px;
}

.location-bar {
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.location-progress {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: width 0.5s ease;
}

/* 导出 */
.export-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.btn-export {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 25px;
  background: #f5f5f5;
  border-radius: 12px;
  text-decoration: none;
  color: #333;
  font-size: 14px;
  transition: background 0.2s;
}

.btn-export:hover {
  background: #e8e8e8;
}

.btn-export .icon {
  font-size: 20px;
}

@media (max-width: 480px) {
  .overview-cards {
    grid-template-columns: 1fr;
  }
}
</style>
