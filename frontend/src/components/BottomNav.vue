<template>
  <nav class="bottom-nav">
    <router-link to="/dashboard" class="nav-item" :class="{ active: currentTab === 'profile' }" @click="$emit('tab-change', 'profile')">
      <div class="nav-icon">👤</div>
      <span>Профиль</span>
    </router-link>
    <router-link to="/dashboard" class="nav-item" :class="{ active: currentTab === 'courses' }" @click="$emit('tab-change', 'courses')">
      <div class="nav-icon">📚</div>
      <span>Библиотека</span>
    </router-link>
    <div class="nav-item">
      <div class="nav-icon">🏆</div>
      <span>Топ</span>
    </div>
    <div class="nav-item">
      <div class="nav-icon">⭐</div>
      <span>Бонусы</span>
    </div>
  </nav>
</template>

<script setup>
defineProps(['currentTab']);
defineEmits(['tab-change']);
</script>
