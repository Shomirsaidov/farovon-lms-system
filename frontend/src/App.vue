<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { store } from './store';

onMounted(() => {
  // Global initialization if needed
});
</script>

<style>
#app {
  min-height: 100vh;
}
</style>
