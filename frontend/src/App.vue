<template>
  <div id="app">
    <nav class="navbar" v-if="showNav">
      <div class="nav-brand">📚 图书管理</div>
      <div class="nav-links" v-show="!isMobile">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/books" class="nav-link">藏书</router-link>
        <router-link to="/add" class="nav-link">添加</router-link>
        <router-link to="/stats" class="nav-link">统计</router-link>
      </div>
      <button class="menu-btn" v-show="isMobile" @click="showMenu = !showMenu">
        ☰
      </button>
    </nav>
    
    <!-- 移动端菜单 -->
    <div class="mobile-menu" v-if="isMobile && showMenu" @click="showMenu = false">
      <router-link to="/" class="mobile-link">🏠 首页</router-link>
      <router-link to="/books" class="mobile-link">📖 藏书列表</router-link>
      <router-link to="/add" class="mobile-link">➕ 添加书籍</router-link>
      <router-link to="/scan" class="mobile-link">📷 扫码录入</router-link>
      <router-link to="/stats" class="mobile-link">📊 统计数据</router-link>
    </div>
    
    <main class="main-content" :class="{ 'no-nav': !showNav }">
      <router-view></router-view>
    </main>
    
    <!-- 底部导航（仅移动端） -->
    <nav class="bottom-nav" v-if="isMobile && showNav">
      <router-link to="/" class="bottom-link">
        <span class="icon">🏠</span>
        <span class="label">首页</span>
      </router-link>
      <router-link to="/books" class="bottom-link">
        <span class="icon">📖</span>
        <span class="label">藏书</span>
      </router-link>
      <router-link to="/scan" class="bottom-link highlight">
        <span class="icon">📷</span>
        <span class="label">扫码</span>
      </router-link>
      <router-link to="/stats" class="bottom-link">
        <span class="icon">📊</span>
        <span class="label">统计</span>
      </router-link>
    </nav>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      isMobile: false,
      showMenu: false
    }
  },
  computed: {
    showNav() {
      // 在扫码页面和添加页面隐藏顶部导航
      return !['/scan'].includes(this.$route.path)
    }
  },
  mounted() {
    this.checkDevice()
    window.addEventListener('resize', this.checkDevice)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.checkDevice)
  },
  methods: {
    checkDevice() {
      this.isMobile = window.innerWidth <= 768
    }
  }
}
</script>

<style>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nav-brand {
  font-size: 18px;
  font-weight: bold;
}

.nav-links {
  display: flex;
  gap: 20px;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 20px;
  transition: background 0.3s;
}

.nav-link:hover,
.nav-link.router-link-active {
  background: rgba(255,255,255,0.2);
}

.menu-btn {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
}

.mobile-menu {
  position: fixed;
  top: 56px;
  left: 0;
  right: 0;
  background: white;
  z-index: 99;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  padding: 10px 0;
}

.mobile-link {
  display: block;
  padding: 15px 20px;
  color: #333;
  text-decoration: none;
  border-bottom: 1px solid #f0f0f0;
}

.mobile-link:last-child {
  border-bottom: none;
}

.main-content {
  padding-top: 56px;
  padding-bottom: 70px;
  min-height: 100vh;
}

.main-content.no-nav {
  padding-top: 0;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  z-index: 100;
}

.bottom-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: #999;
  padding: 5px 15px;
}

.bottom-link .icon {
  font-size: 22px;
  margin-bottom: 2px;
}

.bottom-link .label {
  font-size: 11px;
}

.bottom-link.router-link-active {
  color: #667eea;
}

.bottom-link.highlight {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  width: 56px;
  height: 56px;
  margin-top: -20px;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.bottom-link.highlight .icon {
  font-size: 24px;
  margin-bottom: 0;
}

.bottom-link.highlight .label {
  display: none;
}

@media (min-width: 769px) {
  .main-content {
    padding-bottom: 0;
  }
}
</style>
