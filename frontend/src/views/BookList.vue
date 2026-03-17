<template>
  <div class="book-list-page">
    <div class="header">
      <h1>📖 我的藏书</h1>
      <div class="header-actions">
        <button @click="showFilters = !showFilters" class="btn-filter">
          🔍 筛选
        </button>
        <a href="/api/export/csv" class="btn-export">📥 导出</a>
      </div>
    </div>
    
    <!-- 搜索和筛选 -->
    <div class="filters" v-if="showFilters">
      <div class="filter-row">
        <input 
          v-model="searchQuery" 
          @input="handleSearch"
          type="text" 
          placeholder="搜索书名、作者、ISBN..."
          class="search-input"
        >
      </div>
      <div class="filter-row">
        <select v-model="filterStatus" @change="applyFilters" class="filter-select">
          <option value="">全部状态</option>
          <option value="未读">未读</option>
          <option value="在读">在读</option>
          <option value="已读">已读</option>
        </select>
        
        <select v-model="filterLocation" @change="applyFilters" class="filter-select">
          <option value="">全部位置</option>
          <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
        </select>
      </div>
    </div>
    
    <!-- 书籍列表 -->
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="books.length === 0" class="empty">
      <div class="empty-icon">📚</div>
      <p>还没有书籍，去添加一本吧！</p>
      <router-link to="/scan" class="btn-primary">扫码录入</router-link>
    </div>
    
    <div v-else class="books-container">
      <!-- 网格视图（桌面端） -->
      <div class="books-grid" v-if="!isMobile">
        <div v-for="book in books" :key="book.id" class="book-card" @click="goToDetail(book.id)">
          <div class="book-cover-wrapper">
            <img :src="book.cover_url || defaultCover" :alt="book.title" class="book-cover">
            <div class="book-status-badge" :class="book.reading_status">{{ book.reading_status }}</div>
          </div>
          <div class="book-info">
            <div class="book-title" :title="book.title">{{ book.title }}</div>
            <div class="book-author">{{ book.authors || '未知作者' }}</div>
            <div class="book-meta" v-if="book.location">
              <span class="location">📍 {{ book.location }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 列表视图（移动端） -->
      <div class="books-list" v-else>
        <div v-for="book in books" :key="book.id" class="book-item" @click="goToDetail(book.id)">
          <img :src="book.cover_url || defaultCover" :alt="book.title" class="book-cover">
          <div class="book-info">
            <div class="book-title">{{ book.title }}</div>
            <div class="book-author">{{ book.authors || '未知作者' }}</div>
            <div class="book-meta">
              <span class="status" :class="book.reading_status">{{ book.reading_status }}</span>
              <span v-if="book.location" class="location">📍 {{ book.location }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'BookList',
  data() {
    return {
      books: [],
      loading: true,
      searchQuery: '',
      filterStatus: '',
      filterLocation: '',
      showFilters: false,
      locations: [],
      isMobile: false,
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="160"%3E%3Crect fill="%23ddd" width="120" height="160"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="12" dy=".3em" text-anchor="middle" x="60" y="80"%3E无封面%3C/text%3E%3C/svg%3E'
    }
  },
  mounted() {
    this.checkDevice()
    window.addEventListener('resize', this.checkDevice)
    this.loadBooks()
    this.loadLocations()
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.checkDevice)
  },
  methods: {
    checkDevice() {
      this.isMobile = window.innerWidth <= 768
    },
    async loadBooks() {
      this.loading = true
      try {
        const params = {}
        if (this.filterStatus) params.status = this.filterStatus
        if (this.filterLocation) params.location = this.filterLocation
        if (this.searchQuery) params.search = this.searchQuery
        
        const res = await axios.get('/api/books', { params })
        if (res.data.success) {
          this.books = res.data.data
        }
      } catch (err) {
        console.error('加载书籍失败:', err)
        alert('加载书籍失败')
      } finally {
        this.loading = false
      }
    },
    async loadLocations() {
      try {
        const res = await axios.get('/api/stats')
        if (res.data.success && res.data.data.byLocation) {
          this.locations = res.data.data.byLocation.map(l => l.location).filter(Boolean)
        }
      } catch (err) {
        console.error('加载位置失败:', err)
      }
    },
    handleSearch() {
      this.debounceSearch()
    },
    debounceSearch() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.loadBooks()
      }, 300)
    },
    applyFilters() {
      this.loadBooks()
    },
    goToDetail(id) {
      this.$router.push(`/books/${id}`)
    }
  }
}
</script>

<style scoped>
.book-list-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.header h1 {
  font-size: 24px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-filter,
.btn-export {
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  background: white;
  color: #333;
  cursor: pointer;
  text-decoration: none;
  font-size: 14px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.btn-primary {
  display: inline-block;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  margin-top: 15px;
}

.filters {
  background: white;
  padding: 15px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.filter-row {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.filter-row:last-child {
  margin-bottom: 0;
}

.search-input {
  flex: 1;
  padding: 10px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.filter-select {
  padding: 10px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  flex: 1;
}

.loading,
.empty {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty p {
  margin-bottom: 10px;
  color: #666;
}

/* 网格视图 */
.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 20px;
}

.book-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: transform 0.2s;
}

.book-card:hover {
  transform: translateY(-4px);
}

.book-cover-wrapper {
  position: relative;
  padding-top: 133%; /* 3:4 ratio */
  background: #f5f5f5;
}

.book-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-status-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 3px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: bold;
}

.book-status-badge.未读 {
  background: #e3f2fd;
  color: #1976d2;
}

.book-status-badge.在读 {
  background: #fff3e0;
  color: #f57c00;
}

.book-status-badge.已读 {
  background: #e8f5e9;
  color: #388e3c;
}

.book-card .book-info {
  padding: 12px;
}

.book-card .book-title {
  font-weight: bold;
  font-size: 14px;
  color: #333;
  margin-bottom: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-card .book-author {
  font-size: 12px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-card .book-meta {
  margin-top: 8px;
  font-size: 11px;
  color: #999;
}

/* 列表视图 */
.books-list {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.book-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.book-item:last-child {
  border-bottom: none;
}

.book-item .book-cover {
  width: 70px;
  height: 95px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}

.book-item .book-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.book-item .book-title {
  font-weight: bold;
  font-size: 16px;
  color: #333;
  margin-bottom: 6px;
  line-height: 1.3;
}

.book-item .book-author {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.book-item .book-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.book-item .status {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
}

.book-item .status.未读 {
  background: #e3f2fd;
  color: #1976d2;
}

.book-item .status.在读 {
  background: #fff3e0;
  color: #f57c00;
}

.book-item .status.已读 {
  background: #e8f5e9;
  color: #388e3c;
}

.book-item .location {
  font-size: 12px;
  color: #999;
}
</style>
