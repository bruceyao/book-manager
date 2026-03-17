<template>
  <div class="book-grid">
    <div
      v-for="book in books"
      :key="book.id"
      class="book-card"
      @click="$router.push(`/book/${book.id}`)"
    >
      <div class="book-cover">
        <img v-if="book.cover_url" :src="book.cover_url" :alt="book.title" />
        <div v-else class="book-cover-placeholder">📖</div>
        <span :class="['status-badge', `status-${getStatusClass(book.reading_status)}`]">
          {{ book.reading_status }}
        </span>
      </div>
      
      <div class="book-info">
        <h3 class="book-title">{{ book.title }}</h3>
        <p class="book-author">{{ book.authors || '未知作者' }}</p>
        
        <div v-if="book.rating" class="book-rating">
          <span class="rating-stars">{{ '★'.repeat(book.rating) }}</span>
          <span class="rating-empty">{{ '★'.repeat(5 - book.rating) }}</span>
        </div>
        
        <p v-if="book.location" class="book-location">📍 {{ book.location }}</p>
      </div>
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
.book-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1.25rem;
}

.book-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.12);
}

.book-cover {
  position: relative;
  aspect-ratio: 2/3;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.status-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 0.25rem 0.6rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.book-info {
  padding: 1rem;
}

.book-title {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 0.4rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: #2c3e50;
}

.book-author {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-rating {
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
}

.rating-empty {
  color: #ddd;
}

.book-location {
  font-size: 0.8rem;
  color: #888;
}

@media (max-width: 768px) {
  .book-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
  }
  
  .book-info {
    padding: 0.75rem;
  }
  
  .book-title {
    font-size: 0.85rem;
  }
  
  .book-author {
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .book-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
