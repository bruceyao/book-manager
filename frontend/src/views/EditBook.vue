<template>
  <div class="edit-book"
    >
    <div class="page-header"
    >
      <h1>编辑书籍</h1>
    </div>
    
    <div v-if="loading" class="loading"
    >加载中...</div>
    
    <form v-else @submit.prevent="saveBook" class="book-form"
    >
      <!-- 基本信息 -->
      <div class="form-section"
    >
        <h3>基本信息</h3>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >ISBN</label>
            <input
              v-model="form.isbn"
              type="text"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group required"
    >
            <label class="form-label"
    >书名 *</label>
            <input
              v-model="form.title"
              type="text"
              class="form-input"
              required
            />
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >作者</label>
            <input
              v-model="form.authors"
              type="text"
              class="form-input"
              placeholder="多位作者用逗号分隔"
            />
          </div>
        </div>
        
        <div class="form-row two-col"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >出版社</label>
            <input
              v-model="form.publisher"
              type="text"
              class="form-input"
            />
          </div>
          
          <div class="form-group"
    >
            <label class="form-label"
    >出版日期</label>
            <input
              v-model="form.publish_date"
              type="text"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >封面链接</label>
            <input
              v-model="form.cover_url"
              type="url"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >简介</label>
            <textarea
              v-model="form.description"
              class="form-textarea"
              rows="4"
            ></textarea>
          </div>
        </div>
      </div>
      
      <!-- 管理信息 -->
      <div class="form-section"
    >
        <h3>管理信息</h3>
        
        <div class="form-row two-col"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >购买价格 (¥)</label>
            <input
              v-model.number="form.purchase_price"
              type="number"
              step="0.01"
              class="form-input"
            />
          </div>
          
          <div class="form-group"
    >
            <label class="form-label"
    >购买日期</label>
            <input
              v-model="form.purchase_date"
              type="date"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-row two-col"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >阅读状态</label>
            <select v-model="form.reading_status" class="form-select"
    >
              <option value="未读"
    >未读</option>
              <option value="在读"
    >在读</option>
              <option value="已读"
    >已读</option>
            </select>
          </div>
          
          <div class="form-group"
    >
            <label class="form-label"
    >评分 (1-5)</label>
            <select v-model.number="form.rating" class="form-select"
    >
              <option :value="null"
    >未评分</option>
              <option :value="1"
    >⭐</option>
              <option :value="2"
    >⭐⭐</option>
              <option :value="3"
    >⭐⭐⭐</option>
              <option :value="4"
    >⭐⭐⭐⭐</option>
              <option :value="5"
    >⭐⭐⭐⭐⭐</option>
            </select>
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >存放位置</label>
            <input
              v-model="form.location"
              type="text"
              class="form-input"
              placeholder="如：客厅书架A-3层"
            />
          </div>
        </div>
        
        <div class="form-row"
    >
          <div class="form-group"
    >
            <label class="form-label"
    >备注</label>
            <textarea
              v-model="form.notes"
              class="form-textarea"
              rows="3"
            ></textarea>
          </div>
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="form-actions"
    >
        <button type="submit" class="btn btn-success" :disabled="saving"
    >
          {{ saving ? '保存中...' : '保存修改' }}
        </button>
        
        <router-link :to="`/book/${$route.params.id}`" class="btn btn-secondary"
    >取消</router-link>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

const form = ref({
  isbn: '',
  title: '',
  authors: '',
  publisher: '',
  publish_date: '',
  description: '',
  cover_url: '',
  purchase_price: null,
  purchase_date: '',
  reading_status: '未读',
  location: '',
  rating: null,
  notes: ''
})

const loading = ref(true)
const saving = ref(false)

onMounted(async () => {
  try {
    const response = await axios.get(`/api/books/${route.params.id}`)
    const book = response.data.data
    Object.assign(form.value, book)
  } catch (error) {
    console.error('获取书籍失败:', error)
    alert('获取书籍信息失败')
    router.push('/')
  } finally {
    loading.value = false
  }
})

async function saveBook() {
  if (!form.value.title.trim()) {
    alert('请输入书名')
    return
  }

  saving.value = true
  try {
    await axios.put(`/api/books/${route.params.id}`, form.value)
    alert('保存成功')
    router.push(`/book/${route.params.id}`)
  } catch (error) {
    console.error('保存失败:', error)
    alert('保存失败，请重试')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.edit-book {
  max-width: 700px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1.5rem;
}

.page-header h1 {
  font-size: 1.5rem;
  color: #2c3e50;
}

.book-form {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
}

.form-section {
  margin-bottom: 2rem;
}

.form-section h3 {
  font-size: 1.1rem;
  color: #2c3e50;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #eee;
}

.form-row {
  margin-bottom: 1rem;
}

.form-row.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group.required .form-label::after {
  content: '';
  color: #e74c3c;
}

.form-actions {
  display: flex;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

@media (max-width: 768px) {
  .book-form {
    padding: 1rem;
  }
  
  .form-row.two-col {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions .btn {
    width: 100%;
  }
}
</style>
