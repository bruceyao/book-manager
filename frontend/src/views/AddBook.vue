<template>
  <div class="add-book">
    <div class="header">
      <button @click="$router.back()" class="btn-back">← 返回</button>
      <h1>添加书籍</h1>
    </div>
    
    <!-- ISBN搜索 -->
    <div class="search-section">
      <h3>🔍 通过ISBN或书名搜索</h3>
      <div class="search-box">
        <input 
          v-model="searchIsbn" 
          type="text" 
          placeholder="输入ISBN号"
          class="search-input"
          @keyup.enter="searchByIsbn"
        >
        <button @click="searchByIsbn" class="btn-search" :disabled="searching"
>
          {{ searching ? '搜索中...' : '搜索ISBN' }}
        </button>
      </div>
      
      <div class="search-box">
        <input 
          v-model="searchTitle" 
          type="text" 
          placeholder="输入书名搜索"
          class="search-input"
          @keyup.enter="searchByTitle"
        >
        <button @click="searchByTitle" class="btn-search" :disabled="searching"
>
          {{ searching ? '搜索中...' : '搜索书名' }}
        </button>
      </div>
    </div>
    
    <!-- 搜索结果 -->
    <div v-if="searchResults.length > 0" class="search-results">
      <h4>搜索结果</h4>
      <div v-for="book in searchResults" :key="book.isbn" class="result-item" @click="selectBook(book)"
>
        <img :src="book.cover_url || defaultCover" :alt="book.title" class="result-cover"
>
        <div class="result-info">
          <div class="result-title">{{ book.title }}</div>
          <div class="result-author">{{ book.authors || '未知作者' }}</div>
          <div class="result-isbn" v-if="book.isbn">ISBN: {{ book.isbn }}</div>
        </div>
      </div>
    </div>
    
    <!-- 手动录入表单 -->
    <div class="form-section">
      <h3>📝 手动录入</h3>
      
      <form @submit.prevent="saveBook">
        <div class="form-grid">
          <div class="form-group">
            <label>书名 *</label>
            <input v-model="book.title" type="text" required class="input" placeholder="书名"
>
          </div>
          
          <div class="form-group">
            <label>ISBN</label>
            <input v-model="book.isbn" type="text" class="input" placeholder="ISBN号"
>
          </div>
          
          <div class="form-group">
            <label>作者</label>
            <input v-model="book.authors" type="text" class="input" placeholder="多个作者用逗号分隔"
>
          </div>
          
          <div class="form-group">
            <label>出版社</label>
            <input v-model="book.publisher" type="text" class="input" placeholder="出版社"
>
          </div>
          
          <div class="form-group">
            <label>出版日期</label>
            <input v-model="book.publish_date" type="text" class="input" placeholder="如：2023-01"
>
          </div>
          
          <div class="form-group">
            <label>页数</label>
            <input v-model="book.page_count" type="number" class="input" placeholder="页数"
>
          </div>
          
          <div class="form-group">
            <label>分类</label>
            <input v-model="book.categories" type="text" class="input" placeholder="多个分类用逗号分隔"
>
          </div>
          
          <div class="form-group">
            <label>封面URL</label>
            <input v-model="book.cover_url" type="text" class="input" placeholder="封面图片链接"
>
          </div>
          
          <div class="form-group">
            <label>购买价格</label>
            <input v-model="book.purchase_price" type="number" step="0.01" class="input" placeholder="元"
>
          </div>
          
          <div class="form-group">
            <label>购买日期</label>
            <input v-model="book.purchase_date" type="date" class="input"
>
          </div>
          
          <div class="form-group">
            <label>存放位置</label>
            <input v-model="book.location" type="text" class="input" placeholder="如：客厅书架"
>
          </div>
          
          <div class="form-group">
            <label>阅读状态</label>
            <select v-model="book.reading_status" class="input"
>
              <option value="未读">未读</option>
              <option value="在读">在读</option>
              <option value="已读">已读</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>评分</label>
            <select v-model="book.rating" class="input"
>
              <option :value="null">未评分</option>
              <option :value="1">⭐ 1分</option>
              <option :value="2">⭐⭐ 2分</option>
              <option :value="3">⭐⭐⭐ 3分</option>
              <option :value="4">⭐⭐⭐⭐ 4分</option>
              <option :value="5">⭐⭐⭐⭐⭐ 5分</option>
            </select>
          </div>
        </div>
        
        <div class="form-group full-width">
          <label>简介</label>
          <textarea v-model="book.description" class="textarea" rows="4" placeholder="书籍简介..."
></textarea>
        </div>
        
        <div class="form-group full-width">
          <label>读书笔记</label>
          <textarea v-model="book.notes" class="textarea" rows="4" placeholder="记录你的读书心得..."
></textarea>
        </div>
        
        <div class="form-actions">
          <button type="submit" class="btn-primary" :disabled="saving"
>
            {{ saving ? '保存中...' : '保存书籍' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'AddBook',
  data() {
    return {
      searchIsbn: '',
      searchTitle: '',
      searching: false,
      searchResults: [],
      saving: false,
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="110"%3E%3Crect fill="%23ddd" width="80" height="110"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="10" dy=".3em" text-anchor="middle" x="40" y="55"%3E无封面%3C/text%3E%3C/svg%3E',
      book: {
        title: '',
        isbn: '',
        authors: '',
        publisher: '',
        publish_date: '',
        page_count: '',
        categories: '',
        cover_url: '',
        description: '',
        purchase_price: '',
        purchase_date: '',
        location: '',
        reading_status: '未读',
        rating: null,
        notes: ''
      }
    }
  },
  methods: {
    async searchByIsbn() {
      if (!this.searchIsbn.trim()) {
        alert('请输入ISBN号')
        return
      }
      
      this.searching = true
      this.searchResults = []
      
      try {
        const res = await axios.get(`/api/search/isbn/${this.searchIsbn.trim()}`)
        if (res.data.success) {
          this.searchResults = [res.data.data]
        }
      } catch (err) {
        if (err.response?.status === 404) {
          alert('未找到该ISBN对应的书籍')
        } else {
          alert('搜索失败')
        }
      } finally {
        this.searching = false
      }
    },
    async searchByTitle() {
      if (!this.searchTitle.trim()) {
        alert('请输入书名')
        return
      }
      
      this.searching = true
      this.searchResults = []
      
      try {
        const res = await axios.get(`/api/search/title?q=${encodeURIComponent(this.searchTitle.trim())}`)
        if (res.data.success) {
          this.searchResults = res.data.data
        }
      } catch (err) {
        if (err.response?.status === 404) {
          alert('未找到相关书籍')
        } else {
          alert('搜索失败')
        }
      } finally {
        this.searching = false
      }
    },
    selectBook(selected) {
      this.book = {
        ...this.book,
        ...selected,
        page_count: selected.page_count || '',
        reading_status: '未读',
        rating: null
      }
      this.searchResults = []
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
    },
    async saveBook() {
      if (!this.book.title.trim()) {
        alert('请输入书名')
        return
      }
      
      this.saving = true
      
      try {
        const data = {
          ...this.book,
          page_count: this.book.page_count ? parseInt(this.book.page_count) : null,
          purchase_price: this.book.purchase_price ? parseFloat(this.book.purchase_price) : null,
          rating: this.book.rating ? parseInt(this.book.rating) : null
        }
        
        const res = await axios.post('/api/books', data)
        if (res.data.success) {
          alert('添加成功')
          this.$router.push('/books')
        }
      } catch (err) {
        if (err.response?.data?.error?.includes('UNIQUE')) {
          alert('该ISBN已存在')
        } else {
          alert('添加失败')
        }
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.add-book {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.btn-back {
  background: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.header h1 {
  font-size: 20px;
  color: #333;
}

.search-section,
.form-section {
  background: white;
  border-radius: 16px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.search-section h3,
.form-section h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 20px;
}

.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.search-box:last-child {
  margin-bottom: 0;
}

.search-input {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.btn-search {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}

.btn-search:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.search-results {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.search-results h4 {
  margin-bottom: 15px;
  color: #333;
}

.result-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.result-item:hover {
  background: #f8f9fa;
}

.result-cover {
  width: 60px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}

.result-info {
  flex: 1;
}

.result-title {
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.result-author {
  font-size: 13px;
  color: #666;
  margin-bottom: 3px;
}

.result-isbn {
  font-size: 12px;
  color: #999;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
}

.form-actions {
  margin-top: 30px;
  text-align: center;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 14px 40px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .search-box {
    flex-direction: column;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
