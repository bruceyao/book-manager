<template>
  <div class="scan-page">
    <div class="scan-container">
      <h2>📷 扫描ISBN条码</h2>
      
      <div id="reader" class="reader-container">
        <div class="scan-frame">
          <div class="corner top-left"></div>
          <div class="corner top-right"></div>
          <div class="corner bottom-left"></div>
          <div class="corner bottom-right"></div>
          <div class="scan-line"></div>
        </div>
        <p class="scan-tip">将ISBN条码对准摄像头</p>
      </div>
      
      <div v-if="scanError" class="scan-error"
      >
        {{ scanError }}
      </div>
      
      <div class="scan-status" v-if="isScanning">
        正在扫描...
      </div>
      
      <div class="scan-actions">
        <button v-if="!isScanning" @click="startScan" class="btn btn-primary"
        >
          开始扫描
        </button>
        
        <button v-else @click="stopScan" class="btn btn-danger"
        >
          停止扫描
        </button>
        
        <router-link to="/" class="btn btn-secondary"
        >取消</router-link>
      </div>
      
      <div class="manual-input"
    >
        <p>或者</p>
        <div class="isbn-manual"
        >
          <input
            v-model="manualIsbn"
            type="text"
            placeholder="手动输入ISBN"
            class="form-input"
          />
          <button @click="searchManualIsbn" class="btn btn-success"
    >搜索</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { BarcodeScanner } from '@capacitor-community/barcode-scanner'
import axios from 'axios'

const router = useRouter()
const isScanning = ref(false)
const scanError = ref('')
const manualIsbn = ref('')

onMounted(() => {
  // 自动开始扫描
  startScan()
})

onUnmounted(() => {
  stopScan()
})

async function startScan() {
  scanError.value = ''
  
  try {
    // 请求权限
    const status = await BarcodeScanner.checkPermission({ force: true })
    
    if (!status.granted) {
      scanError.value = '需要摄像头权限才能扫码'
      return
    }
    
    // 隐藏背景以显示原生扫描界面
    document.querySelector('body')?.classList.add('scanner-active')
    
    isScanning.value = true
    
    // 开始扫描
    const result = await BarcodeScanner.startScan()
    
    // 扫描成功
    if (result.hasContent) {
      isScanning.value = false
      await stopScan()
      await searchIsbn(result.content)
    }
  } catch (err) {
    console.error('扫描失败:', err)
    scanError.value = '扫描失败，请重试'
    isScanning.value = false
  }
}

async function stopScan() {
  try {
    await BarcodeScanner.stopScan()
    document.querySelector('body')?.classList.remove('scanner-active')
  } catch (e) {
    // 忽略错误
  }
  isScanning.value = false
}

async function searchIsbn(isbn) {
  try {
    const response = await axios.get(`/api/search/isbn/${isbn}`)
    if (response.data.success) {
      router.push({
        path: '/add',
        query: { bookData: JSON.stringify(response.data.data) }
      })
    }
  } catch (error) {
    if (error.response?.status === 404) {
      alert('未找到该ISBN对应的书籍，请手动录入')
      router.push('/add')
    } else {
      alert('搜索失败，请稍后重试')
    }
  }
}

function searchManualIsbn() {
  if (!manualIsbn.value.trim()) {
    alert('请输入ISBN')
    return
  }
  searchIsbn(manualIsbn.value.trim())
}
</script>

<style scoped>
body.scanner-active {
  background: transparent !important;
  --background: transparent !important;
}

.scan-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 1rem;
}

.scan-container {
  background: #000;
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  min-height: 500px;
  display: flex;
  flex-direction: column;
}

.scan-container h2 {
  margin-bottom: 1.5rem;
  color: white;
}

.reader-container {
  width: 100%;
  max-width: 400px;
  margin: 0 auto 1.5rem;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.scan-frame {
  position: relative;
  width: 250px;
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
  margin-top: 20px;
  color: rgba(255,255,255,0.8);
  font-size: 14px;
}

.scan-error {
  color: #e74c3c;
  background: #fdf2f2;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.scan-status {
  color: #3498db;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.scan-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
}

.manual-input {
  border-top: 1px solid #333;
  padding-top: 1.5rem;
}

.manual-input p {
  color: #888;
  margin-bottom: 1rem;
}

.isbn-manual {
  display: flex;
  gap: 0.75rem;
}

.isbn-manual .form-input {
  flex: 1;
  background: #222;
  border: 1px solid #444;
  color: white;
  padding: 12px;
  border-radius: 8px;
}

.btn {
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-secondary {
  background: #666;
  color: white;
}

.btn-success {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

@media (max-width: 768px) {
  .scan-container {
    padding: 1.5rem 1rem;
  }
  
  .scan-actions {
    flex-direction: column;
  }
  
  .scan-actions .btn {
    width: 100%;
  }
  
  .isbn-manual {
    flex-direction: column;
  }
}
</style>
