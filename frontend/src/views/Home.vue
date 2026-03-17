<template>
  <div class="home">
    <div class="hero">
      <h1>📚 家庭图书管理</h1>
      <p class="subtitle">轻松管理您的藏书</p>
      <div class="quick-stats" v-if="stats">
        <div class="stat-card">
          <div class="stat-number">{{ stats.total?.[0]?.count || 0 }}</div>
          <div class="stat-label">总藏书</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ readCount }}</div>
          <div class="stat-label">已读</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ readingCount }}</div>
          <div class="stat-label">在读</div>
        </div>
      </div>
    </div>
    
    <div class="quick-actions">
      <h2>快速操作</h2>
      <div class="action-grid">
        <router-link to="/scan" class="action-card">
          <div class="action-icon">📷</div>
          <div class="action-title">扫码录入</div>
          <div class="action-desc">扫描ISBN快速添加</div>
        </router-link>
        
        <router-link to="/add" class="action-card">
          <div class="action-icon">✏️</div>
          <div class="action-title">手动录入</div>
          <div class="action-desc">手动输入书籍信息</div>
        </router-link>
        
        <router-link to="/books" class="action-card">
          <div class="action-icon">📖</div>
          <div class="action-title">查看藏书</div>
          <div class="action-desc">浏览全部书籍</div>
        </router-link>
        
        <router-link to="/stats" class="action-card">
          <div class="action-icon">📊</div>
          <div class="action-title">数据统计</div>
          <div class="action-desc">查看阅读统计</div>
        </router-link>
      </div>
    </div>
    
    <div class="recent-books" v-if="recentBooks.length > 0">
      <div class="section-header">
        <h2>最近添加</h2>
        <router-link to="/books" class="view-all">查看全部 →</router-link>
      </div>
      <div class="book-list">
        <div v-for="book in recentBooks" :key="book.id" class="book-item" @click="goToDetail(book.id)">
          <img :src="book.cover_url || '/default-cover.png'" :alt="book.title" class="book-cover">
          <div class="book-info">
            <div class="book-title">{{ book.title }}</div>
            <div class="book-author">{{ book.authors || '未知作者' }}</div>
            <div class="book-status" :class="book.reading_status">{{ book.reading_status }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Home',
  data() {
    return {
      stats: null,
      recentBooks: []
    }
  },
  computed: {
    readCount() {
      if (!this.stats?.byStatus) return 0
      const read = this.stats.byStatus.find(s => s.reading_status === '已读')
      return read?.count || 0
    },
    readingCount() {
      if (!this.stats?.byStatus) return 0
      const reading = this.stats.byStatus.find(s => s.reading_status === '在读')
      return reading?.count || 0
    }
  },
  async mounted() {
    await this.loadData()
  },
  methods: {
    async loadData() {
      try {
        // 获取统计数据
        const statsRes = await axios.get('/api/stats')
        if (statsRes.data.success) {
          this.stats = statsRes.data.data
        }
        
        // 获取最近添加的书籍
        const booksRes = await axios.get('/api/books?limit=5')
        if (booksRes.data.success) {
          this.recentBooks = booksRes.data.data.slice(0, 5)
        }
      } catch (err) {
        console.error('加载数据失败:', err)
      }
    },
    goToDetail(id) {
      this.$router.push(`/books/${id}`)
    }
  }
}
</script>

<style scoped>
.home {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.hero {
  text-align: center;
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  margin-bottom: 30px;
}

.hero h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.subtitle {
  opacity: 0.9;
  margin-bottom: 25px;
}

.quick-stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.stat-card {
  background: rgba(255,255,255,0.2);
  padding: 15px 30px;
  border-radius: 12px;
  backdrop-filter: blur(10px);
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

.quick-actions {
  margin-bottom: 30px;
}

.quick-actions h2 {
  margin-bottom: 20px;
  font-size: 20px;
  color: #333;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 15px;
}

.action-card {
  background: white;
  padding: 25px 15px;
  border-radius: 12px;
  text-align: center;
  text-decoration: none;
  color: #333;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.action-icon {
  font-size: 36px;
  margin-bottom: 10px;
}

.action-title {
  font-weight: bold;
  margin-bottom: 5px;
}

.action-desc {
  font-size: 12px;
  color: #999;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 20px;
  color: #333;
}

.view-all {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
}

.book-list {
  background: white;
  border-radius: 12px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.book-item {
  display: flex;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.book-item:last-child {
  border-bottom: none;
}

.book-cover {
  width: 60px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  background: #f0f0f0;
}

.book-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.book-title {
  font-weight: bold;
  margin-bottom: 5px;
  color: #333;
}

.book-author {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.book-status {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
  width: fit-content;
}

.book-status.未读 {
  background: #e3f2fd;
  color: #1976d2;
}

.book-status.在读 {
  background: #fff3e0;
  color: #f57c00;
}

.book-status.已读 {
  background: #e8f5e9;
  color: #388e3c;
}

@media (min-width: 769px) {
  .action-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
