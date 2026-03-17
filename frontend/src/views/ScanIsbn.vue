<template>
  <div class="scan-page">
    <!-- 头部 -->
    <div class="header">
      <button @click="$router.back()" class="btn-close">✕</button>
      <h1>扫码录入</h1>
      <div class="placeholder"></div>
    </div>
    
    <!-- 扫码区域 -->
    <div v-if="!foundBook && !notFound" class="scan-container">
      <div id="reader" class="reader"></div>
      <div class="scan-overlay">
        <div class="scan-frame">
          <div class="corner top-left"></div>
          <div class="corner top-right"></div>
          <div class="corner bottom-left"></div>
          <div class="corner bottom-right"></div>
          <div class="scan-line"></div>
        </div>
        <p class="scan-tip">将ISBN条码放入框内</p>
      </div>
      
      <div class="scan-actions-overlay">
        <button @click="toggleFlash" class="btn-flash">
          {{ flashOn ? '🔦 关闭闪光灯' : '🔦 开启闪光灯' }}
        </button>
        <button @click="switchCamera" class="btn-switch">
          🔄 切换摄像头
        </button>
      </div>
    </div>
    
    <!-- 手动输入 -->
    <div v-if="!foundBook && !notFound" class="manual-input">
      <p class="or-divider">或</p>
      <div class="input-group">
        <input 
          v-model="manualIsbn" 
          type="text" 
          placeholder="手动输入ISBN号"
          class="isbn-input"
          @keyup.enter="searchIsbn"
        >
        <button @click="searchIsbn" class="btn-search" :disabled="searching"
>
          {{ searching ? '搜索中...' : '搜索' }}
        </button>
      </div>
    </div>
    
    <!-- 找到的书籍 -->
    <div v-if="foundBook" class="book-result">
      <div class="result-header">
        <h2>📚 找到书籍</h2>
      </div>
      
      <div class="book-card">
        <img :src="foundBook.cover_url || defaultCover" :alt="foundBook.title" class="book-cover"
>
        
        <div class="book-info">
          <h3 class="book-title">{{ foundBook.title }}</h3>
          <p class="book-author">{{ foundBook.authors || '未知作者' }}</p>
          <p class="book-publisher" v-if="foundBook.publisher">{{ foundBook.publisher }}</p>
          <p class="book-isbn">ISBN: {{ foundBook.isbn }}</p>
        </div>
      </div>
      
      <div class="form-section">
        <h4>补充信息（可选）</h4>
        
        <div class="form-row">
          <div class="form-group">
            <label>购买价格</label>
            <input v-model="bookData.purchase_price" type="number" step="0.01" placeholder="元"
>
          </div>
          
          <div class="form-group">
            <label>购买日期</label>
            <input v-model="bookData.purchase_date" type="date"
>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>存放位置</label>
            <input v-model="bookData.location" type="text" placeholder="如：客厅书架"
>
          </div>
          
          <div class="form-group">
            <label>阅读状态</label>
            <select v-model="bookData.reading_status"
>
              <option value="未读">未读</option>
              <option value="在读">在读</option>
              <option value="已读">已读</option>
            </select>
          </div>
        </div>
      </div>
      
      <div class="actions">
        <button @click="cancel" class="btn-cancel">重新扫描</button>
        <button @click="saveBook" class="btn-save" :disabled="saving"
>
          {{ saving ? '保存中...' : '保存到书架' }}
        </button>
      </div>
    </div>
    
    <!-- 未找到 -->
    <div v-if="notFound" class="not-found">
      <div class="not-found-icon">😕</div>
      <h3>未找到书籍</h3>      <p>ISBN: {{ scannedIsbn }}</p>
      <div class="actions">
        <button @click="goToManual" class="btn-primary">手动录入</button>
        <button @click="retry" class="btn-secondary">重新扫描</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { BarcodeScanner } from '@capacitor-community/barcode-scanner'

export default {
  name: 'ScanIsbn',
  data() {
    return {
      manualIsbn: '',
      scannedIsbn: '',
      searching: false,
      saving: false,
      foundBook: null,
      notFound: false,
      flashOn: false,
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="160"%3E%3Crect fill="%23ddd" width="120" height="160"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="12" dy=".3em" text-anchor="middle" x="60" y="80"%3E无封面%3C/svg%3E',
      bookData: {
        purchase_price: '',
        purchase_date: '',
        location: '',
        reading_status: '未读'
      }
    }
  },
  async mounted() {
    await this.initScanner()
  },
  beforeUnmount() {
    this.stopScanner()
  },
  methods: {
    async initScanner() {
      try {
        // 请求权限
        const status = await BarcodeScanner.checkPermission({ force: true })
        
        if (status.granted) {
          // 隐藏背景以显示原生扫描界面
          document.querySelector('body')?.classList.add('scanner-active')
          
          // 开始扫描
          const result = await BarcodeScanner.startScan()
          
          // 扫描结果处理
          if (result.hasContent) {
            const isbn = result.content.replace(/[^0-9X]/gi, '')
            if (isbn.length === 10 || isbn.length === 13) {
              this.scannedIsbn = isbn
              await this.searchByIsbn(isbn)
            } else {
              alert('扫描的不是有效的ISBN条码')
              this.initScanner()
            }
          }
        } else {
          alert('需要摄像头权限才能扫码')
        }
      } catch (err) {
        console.error('初始化扫码失败:', err)
        // 静默失败，用户可以手动输入
      }
    },
    async stopScanner() {
      try {
        await BarcodeScanner.stopScan()
        document.querySelector('body')?.classList.remove('scanner-active')
      } catch (e) {
        // 忽略错误
      }
    },
    async toggleFlash() {
      try {
        if (this.flashOn) {
          await BarcodeScanner.disableTorch()
        } else {
          await BarcodeScanner.enableTorch()
        }
        this.flashOn = !this.flashOn
      } catch (e) {
        console.error('切换闪光灯失败:', e)
      }
    },
    async switchCamera() {
      try {
        await BarcodeScanner.flipCamera()
      } catch (e) {
        console.error('切换摄像头失败:', e)
      }
    },
    async searchIsbn() {
      if (!this.manualIsbn.trim()) return
      this.scannedIsbn = this.manualIsbn.trim()
      await this.stopScanner()
      await this.searchByIsbn(this.scannedIsbn)
    },
    async searchByIsbn(isbn) {
      this.searching = true
      
      try {
        const res = await axios.get(`/api/search/isbn/${isbn}`)
        if (res.data.success) {
          this.foundBook = res.data.data
          this.notFound = false
        }
      } catch (err) {
        this.notFound = true
        this.foundBook = null
      } finally {
        this.searching = false
      }
    },
    async saveBook() {
      this.saving = true
      
      try {
        const data = {
          ...this.foundBook,
          purchase_price: this.bookData.purchase_price ? parseFloat(this.bookData.purchase_price) : null,
          purchase_date: this.bookData.purchase_date || null,
          location: this.bookData.location || null,
          reading_status: this.bookData.reading_status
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
        this.saving = false
      }
    },
    cancel() {
      this.foundBook = null
      this.notFound = false
      this.manualIsbn = ''
      this.bookData = {
        purchase_price: '',
        purchase_date: '',
        location: '',
        reading_status: '未读'
      }
      this.initScanner()
    },
    retry() {
      this.notFound = false
      this.manualIsbn = ''
      this.initScanner()
    },
    goToManual() {
      this.$router.push({
        path: '/add',
        query: { isbn: this.scannedIsbn }
      })
    }
  }
}
</script>

<style scoped>
body.scanner-active {
  background: transparent !important;
  --background: transparent !important;
}

.scan-page {
  min-height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: rgba(0,0,0,0.8);
  color: white;
}

.btn-close {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  padding: 5px;
}

.header h1 {
  font-size: 18px;
  font-weight: normal;
}

.placeholder {
  width: 34px;
}

.scan-container {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #000;
}

.reader {
  width: 100%;
  max-width: 500px;
  aspect-ratio: 1;
}

.scan-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.scan-frame {
  position: relative;
  width: 280px;
  height: 180px;
  border: 2px solid rgba(255,255,255,0.3);
}

.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: #667eea;
  border-style: solid;
}

.corner.top-left {
  top: -2px;
  left: -2px;
  border-width: 4px 0 0 4px;
}

.corner.top-right {
  top: -2px;
  right: -2px;
  border-width: 4px 4px 0 0;
}

.corner.bottom-left {
  bottom: -2px;
  left: -2px;
  border-width: 0 0 4px 4px;
}

.corner.bottom-right {
  bottom: -2px;
  right: -2px;
  border-width: 0 4px 4px 0;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #667eea, transparent);
  animation: scan 2s linear infinite;
}

@keyframes scan {
  0% { top: 0; }
  100% { top: 100%; }
}

.scan-tip {
  margin-top: 30px;
  color: rgba(255,255,255,0.8);
  font-size: 14px;
}

.scan-actions-overlay {
  position: absolute;
  bottom: 100px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 0 20px;
}

.btn-flash,
.btn-switch {
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.3);
  color: white;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

.manual-input {
  background: white;
  padding: 20px;
  border-radius: 20px 20px 0 0;
}

.or-divider {
  text-align: center;
  color: #999;
  margin-bottom: 15px;
  font-size: 14px;
}

.input-group {
  display: flex;
  gap: 10px;
}

.isbn-input {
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
}

.btn-search:disabled {
  opacity: 0.6;
}

.book-result,
.not-found {
  flex: 1;
  background: white;
  padding: 20px;
  overflow-y: auto;
}

.result-header h2 {
  font-size: 18px;
  margin-bottom: 20px;
}

.book-card {
  display: flex;
  gap: 20px;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;
}

.book-cover {
  width: 100px;
  height: 140px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.book-info {
  flex: 1;
}

.book-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #333;
}

.book-author,
.book-publisher {
  color: #666;
  font-size: 14px;
  margin-bottom: 5px;
}

.book-isbn {
  color: #999;
  font-size: 13px;
  margin-top: 10px;
}

.form-section {
  margin-bottom: 25px;
}

.form-section h4 {
  font-size: 15px;
  margin-bottom: 15px;
  color: #333;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.actions button {
  flex: 1;
  padding: 14px;
  border-radius: 8px;
  border: none;
  font-size: 15px;
  cursor: pointer;
}

.btn-cancel {
  background: #f0f0f0;
  color: #666;
}

.btn-save {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-save:disabled {
  opacity: 0.6;
}

.not-found {
  text-align: center;
  padding-top: 60px;
}

.not-found-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.not-found h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.not-found p {
  color: #999;
  margin-bottom: 30px;
  font-family: monospace;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-bottom: 10px;
}

.btn-secondary {
  background: #f0f0f0;
  color: #666;
}
</style>
