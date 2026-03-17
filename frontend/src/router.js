import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import BookDetail from './views/BookDetail.vue'
import AddBook from './views/AddBook.vue'
import EditBook from './views/EditBook.vue'
import Stats from './views/Stats.vue'
import Scan from './views/Scan.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/book/:id', name: 'BookDetail', component: BookDetail },
  { path: '/add', name: 'AddBook', component: AddBook },
  { path: '/edit/:id', name: 'EditBook', component: EditBook },
  { path: '/stats', name: 'Stats', component: Stats },
  { path: '/scan', name: 'Scan', component: Scan },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
