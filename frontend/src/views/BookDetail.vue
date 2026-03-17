<template>
  <div class="book-detail">
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="!book" class="empty">
      <p>书籍不存在</p>
      <router-link to="/books" class="btn-primary">返回列表</router-link>
    </div>
    
    <div v-else class="content">
      <!-- 头部 -->
      <div class="header">
        <button @click="$router.back()" class="btn-back">← 返回</button>
        <div class="header-actions">
          <button v-if="!isEditing" @click="isEditing = true" class="btn-edit">✏️ 编辑</button>
          <button v-if="isEditing" @click="saveBook" class="btn-save">💾 保存</button>
          <button @click="deleteBook" class="btn-delete">🗑️ 删除</button>
        </div>
      </div>
      
      <!-- 书籍信息 -->
      <div class="book-content">
        <div class="book-main">
          <img :src="editedBook.cover_url || defaultCover" :alt="editedBook.title" class="book-cover">
          
          <div class="book-info">
            <!-- 标题 -->
            <div v-if="!isEditing" class="info-row">
              <h1 class="book-title">{{ book.title }}</h1>
            </div>
            <div v-else class="info-row">
              <label>书名</label>
              <input v-model="editedBook.title" type="text" class="input">
            </div>
            
            <!-- 作者 -->
            <div v-if="!isEditing" class="info-row">
              <span class="label">作者：</span>
              <span class="value">{{ book.authors || '未知' }}</span>
            </div>
            <div v-else class="info-row">
              <label>作者</label>
              <input v-model="editedBook.authors" type="text" class="input" placeholder="多个作者用逗号分隔">
            </div>
            
            <!-- ISBN -->
            <div v-if="!isEditing" class="info-row">
              <span class="label">ISBN：</span>
              <span class="value">{{ book.isbn || '无' }}</span>
            </div>
            <div v-else class="info-row">
              <label>ISBN</label>
              <input v-model="editedBook.isbn" type="text" class="input">
            </div>
            
            <!-- 出版社 -->
            <div v-if="!isEditing" class="info-row">
              <span class="label">出版社：</span>
              <span class="value">{{ book.publisher || '未知' }}</span>
            </div>
            <div v-else class="info-row">
              <label>出版社</label>
              <input v-model="editedBook.publisher" type="text" class="input">
            </div>
            
            <!-- 出版日期 -->
            <div v-if="!isEditing" class="info-row">
              <span class="label">出版日期：</span>
              <span class="value">{{ book.publish_date || '未知' }}</span>
            </div>
            <div v-else class="info-row">
              <label>出版日期</label>
              <input v-model="editedBook.publish_date" type="text" class="input" placeholder="如：2023-01">
            </div>
            
            <!-- 页数 -->
            <div v-if="!isEditing && book.page_count" class="info-row">
              <span class="label">页数：</span>
              <span class="value">{{ book.page_count }} 页</span>
            </div>
            <div v-else-if="isEditing" class="info-row">
              <label>页数</label>
              <input v-model="editedBook.page_count" type="number" class="input">
            </div>
          </div>
        </div>
        
        <!-- 个人管理信息 -->
        <div class="management-section">
          <h3>📋 管理信息</h3>
          
          <div class="form-grid">
            <!-- 阅读状态 -->
            <div class="form-group">
              <label>阅读状态</label>
              <div v-if="!isEditing" class="display-value">
                <span class="status-badge" :class="book.reading_status">{{ book.reading_status }}</span>
              </div>
              <select v-else v-model="editedBook.reading_status" class="input">
                <option value="未读">未读</option>
                <option value="在读">在读</option>
                <option value="已读">已读</option>
              </select>
            </div>
            
            <!-- 存放位置 -->
            <div class="form-group">
              <label>存放位置</label>
              <div v-if="!isEditing" class="display-value">{{ book.location || '未设置' }}</div>
              <input v-else v-model="editedBook.location" type="text" class="input" placeholder="如：客厅书架">
            </div>
            
            <!-- 购买价格 -->
            <div class="form-group">
              <label>购买价格</label>
              <div v-if="!isEditing" class="display-value">{{ book.purchase_price ? '¥' + book.purchase_price : '未记录' }}</div>
              <input v-else v-model="editedBook.purchase_price" type="number" step="0.01" class="input" placeholder="元">
            </div>
            
            <!-- 购买日期 -->
            <div class="form-group">
              <label>购买日期</label>
              <div v-if="!isEditing" class="display-value">{{ book.purchase_date || '未记录' }}</div>
              <input v-else v-model="editedBook.purchase_date" type="date" class="input">
            </div>
            
            <!-- 评分 -->
            <div class="form-group">
              <label>个人评分</label>
              <div v-if="!isEditing" class="display-value">{{ book.rating ? '⭐'.repeat(book.rating) : '未评分' }}</div>
              <select v-else v-model="editedBook.rating" class="input">
                <option :value="null">未评分</option>
                <option :value="1">⭐ 1分</option>
                <option :value="2">⭐⭐ 2分</option>
                <option :value="3">⭐⭐⭐ 3分</option>
                <option :value="4">⭐⭐⭐⭐ 4分</option>
                <option :value="5">⭐⭐⭐⭐⭐ 5分</option>
              </select>
            </div>
          </div>
        </div>
        
        <!-- 简介 -->
        <div v-if="book.description || isEditing" class="description-section">
          <h3>📝 简介</h3>
          <p v-if="!isEditing" class="description">{{ book.description }}</p>
          <textarea v-else v-model="editedBook.description" class="textarea" rows="5" placeholder="书籍简介..."></textarea>
        </div>
        
        <!-- 笔记 -->
        <div class="notes-section">
          <h3>📔 读书笔记</h3>
          <p v-if="!isEditing && !book.notes" class="empty-text">暂无笔记</p>
          <p v-else-if="!isEditing" class="notes">{{ book.notes }}</p>
          <textarea v-else v-model="editedBook.notes" class="textarea" rows="5" placeholder="记录你的读书心得..."></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'BookDetail',
  data() {
    return {
      book: null,
      editedBook: {},
      loading: true,
      isEditing: false,
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="280"%3E%3Crect fill="%23ddd" width="200" height="280"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="16" dy=".3em" text-anchor="middle" x="100" y="140"%3E无封面%3C/text%3E%3C/svg%3E'
    }
  },
  mounted() {
    this.loadBook()
  },
  methods: {
    async loadBook() {
      this.loading = true
      try {
        const res = await axios.get(`/api/books/${this.$route.params.id}`)
        if (res.data.success) {
          this.book = res.data.data
          this.editedBook = { ...res.data.data }
        }
      } catch (err) {
        console.error('加载书籍失败:', err)
        alert('加载书籍失败')
      } finally {
        this.loading = false
      }
    },
    async saveBook() {
      try {
        // 转换数据类型
        const data = {
          ...this.editedBook,
          page_count: this.editedBook.page_count ? parseInt(this.editedBook.page_count) : null,
          purchase_price: this.editedBook.purchase_price ? parseFloat(this.editedBook.purchase_price) : null,
          rating: this.editedBook.rating ? parseInt(this.editedBook.rating) : null
        }
        
        const res = await axios.put(`/api/books/${this.$route.params.id}`, data)
        if (res.data.success) {
          this.book = { ...data }
          this.isEditing = false
          alert('保存成功')
        }
      } catch (err) {
        console.error('保存失败:', err)
        alert('保存失败')
      }
    },
    async deleteBook() {
      if (!confirm('确定要删除这本书吗？')) return
      
      try {
        const res = await axios.delete(`/api/books/${this.$route.params.id}`)
        if (res.data.success) {
          alert('删除成功')
          this.$router.push('/books')
        }
      } catch (err) {
        console.error('删除失败:', err)
        alert('删除失败')
      }
    }
  }
}
</script>

<style scoped>
.book-detail {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.loading,
.empty {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-back {
  background: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-edit,
.btn-save {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.btn-delete {
  background: #ff5252;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.book-content {
  background: white;
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.book-main {
  display: flex;
  gap: 25px;
  margin-bottom: 30px;
}

.book-cover {
  width: 150px;
  height: 210px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.book-info {
  flex: 1;
}

.info-row {
  margin-bottom: 12px;
}

.book-title {
  font-size: 22px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.3;
}

.info-row label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.info-row .label {
  color: #999;
  font-size: 14px;
}

.info-row .value {
  color: #333;
  font-size: 14px;
}

.input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.management-section,
.description-section,
.notes-section {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 1px solid #f0f0f0;
}

.management-section h3,
.description-section h3,
.notes-section h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 15px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.form-group label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
}

.display-value {
  font-size: 14px;
  color: #333;
  padding: 10px 0;
}

.status-badge {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: bold;
}

.status-badge.未读 {
  background: #e3f2fd;
  color: #1976d2;
}

.status-badge.在读 {
  background: #fff3e0;
  color: #f57c00;
}

.status-badge.已读 {
  background: #e8f5e9;
  color: #388e3c;
}

.textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
  line-height: 1.6;
}

.description,
.notes {
  color: #555;
  line-height: 1.8;
  font-size: 14px;
}

.empty-text {
  color: #999;
  font-style: italic;
}

@media (max-width: 600px) {
  .book-main {
    flex-direction: column;
    align-items: center;
  }
  
  .book-cover {
    width: 120px;
    height: 168px;
  }
  
  .book-info {
    width: 100%;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
