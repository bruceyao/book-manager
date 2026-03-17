<template>
  <div class="book-list">
    <div
      v-for="book in books"
      :key="book.id"
      class="book-list-item"
      @click="$router.push(`/book/${book.id}`)"
    >
      <div class="book-list-cover">
        <img v-if="book.cover_url" :src="book.cover_url" :alt="book.title" />
        <div v-else class="book-list-cover-placeholder">📖</div>
      </div>
      
      <div class="book-list-info">
        <h3 class="book-list-title">{{ book.title }}</h3>
        <p class="book-list-author">{{ book.authors || '未知作者' }}</p>
        <p v-if="book.publisher" class="book-list-publisher">{{ book.publisher }}</p>
        
        <div class="book-list-meta">
          <span :class="['status-badge', `status-${getStatusClass(book.reading_status)}`]">
            {{ book.reading_status }}
          </span>
          
          <span v-if="book.rating" class="rating-stars">{{ '★'.repeat(book.rating) }}</span>
          
          <span v-if="book.location" class="book-list-location">📍 {{ book.location }}</span>
        </div>
      </div>
      
      <div class="book-list-arrow">›</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  books: {
    type: Array,
    required: true
  }
})

function getStatusClass(status) {
  const map = {
    '未读': 'unread',
    '在读': 'reading',
    '已读': 'read'
  }
  return map[status] || 'unread'
}
</script>

<style scoped>
.book-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.book-list-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;
  transition: all 0.2s;
}

.book-list-item:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
  transform: translateX(4px);
}

.book-list-cover {
  width: 60px;
  height: 90px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.book-list-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-list-cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.book-list-info {
  flex: 1;
  min-width: 0;
}

.book-list-title {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.3rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-list-author {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.2rem;
}

.book-list-publisher {
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 0.4rem;
}

.book-list-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.book-list-location {
  font-size: 0.8rem;
  color: #888;
}

.book-list-arrow {
  font-size: 1.5rem;
  color: #ccc;
  padding: 0 0.5rem;
}

@media (max-width: 768px) {
  .book-list-item {
    padding: 0.75rem;
    gap: 0.75rem;
  }
  
  .book-list-cover {
    width: 50px;
    height: 75px;
  }
  
  .book-list-title {
    font-size: 0.9rem;
  }
  
  .book-list-author {
    font-size: 0.8rem;
  }
  
  .book-list-arrow {
    display: none;
  }
}
</style>
