import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'

// 导入页面组件
import Home from './views/Home.vue'
import BookList from './views/BookList.vue'
import BookDetail from './views/BookDetail.vue'
import AddBook from './views/AddBook.vue'
import ScanIsbn from './views/ScanIsbn.vue'
import Stats from './views/Stats.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/books', component: BookList },
  { path: '/books/:id', component: BookDetail },
  { path: '/add', component: AddBook },
  { path: '/scan', component: ScanIsbn },
  { path: '/stats', component: Stats }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
