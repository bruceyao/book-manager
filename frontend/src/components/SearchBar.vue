<template>
  <div class="search-bar">
    <input
      v-model="searchQuery"
      @input="debouncedSearch"
      type="text"
      placeholder="搜索书名、作者、ISBN..."
      class="search-input"
    />
    <select v-model="statusFilter" @change="emitFilters" class="filter-select">
      <option value="">所有状态</option>
      <option value="未读">未读</option>
      <option value="在读">在读</option>
      <option value="已读">已读</option>
    </select>
    
    <select v-model="locationFilter" @change="emitFilters" class="filter-select">
      <option value="">所有位置</option>
      <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
    </select>
    
    <button @click="$emit('toggle-view')" class="view-toggle">
      {{ isGridView ? '☰' : '⊞' }}
    </button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  locations: {
    type: Array,
    default: () => []
  },
  isGridView: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['search', 'filter', 'toggle-view'])

const searchQuery = ref('')
const statusFilter = ref('')
const locationFilter = ref('')
let searchTimeout = null

function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    emitFilters()
  }, 300)
}

function emitFilters() {
  emit('search', {
    query: searchQuery.value,
    status: statusFilter.value,
    location: locationFilter.value
  })
}

watch([statusFilter, locationFilter], emitFilters)
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.search-input {
  flex: 1;
  min-width: 200px;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}

.search-input:focus {
  outline: none;
  border-color: #3498db;
}

.filter-select {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  min-width: 120px;
}

.view-toggle {
  width: 40px;
  height: 40px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-toggle:hover {
  background: #f5f5f5;
}

@media (max-width: 768px) {
  .search-bar {
    flex-direction: column;
  }
  
  .search-input,
  .filter-select {
    width: 100%;
  }
}
</style>
