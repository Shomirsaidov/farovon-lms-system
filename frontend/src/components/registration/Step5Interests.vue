<template>
  <div class="registration-step">
    <div class="step-header mb-8">
      <h1>Ваши интересы</h1>
      <p>Выберите темы для профессионального роста</p>
    </div>

    <div v-for="cat in categories" :key="cat" class="category-block mb-8">
      <p class="category-label">{{ translateCategory(cat) }}</p>
      <div class="chips-wrap">
        <button
          v-for="item in interests.filter(i => i.category === cat)"
          :key="item.id"
          class="chip"
          :class="{ 'chip--active': isSelected(item.id) }"
          @click="toggleInterest(item.id)"
          :aria-pressed="isSelected(item.id)"
        >
          <svg v-if="isSelected(item.id)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          {{ item.name }}
        </button>
      </div>
    </div>

    <div class="actions-stack mt-4">
      <button
        class="btn btn-primary"
        :disabled="store.registrationData.selected_interests.length === 0 || loading"
        @click="finish"
      >
        <svg v-if="loading" class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        <span v-else>Завершить регистрацию</span>
      </button>

      <button class="btn btn-secondary" @click="store.prevStep()">
        Назад
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { store } from '../../store';
import { useRouter } from 'vue-router';

const router = useRouter();
const interests = ref([]);
const categories = ['Professional', 'Skills', 'Personal'];
const loading = ref(false);

onMounted(async () => {
  try {
    const res = await fetch('http://localhost:5001/api/interests');
    interests.value = await res.json();
  } catch (e) {
    console.error('Failed to load interests', e);
  }
});

const isSelected = (id) => store.registrationData.selected_interests.includes(id);

const toggleInterest = (id) => {
  const idx = store.registrationData.selected_interests.indexOf(id);
  if (idx > -1) {
    store.registrationData.selected_interests.splice(idx, 1);
  } else {
    store.registrationData.selected_interests.push(id);
  }
};

const translateCategory = (cat) => {
  const map = { 'Professional': 'Профессия', 'Skills': 'Навыки', 'Personal': 'Личность' };
  return map[cat] || cat;
};

const finish = async () => {
  loading.value = true;
  const success = await store.submitRegistration();
  loading.value = false;
  if (success) router.push('/dashboard');
};
</script>

<style scoped>
.step-header h1 { margin-bottom: 6px; font-size: 26px; }
.step-header p { color: var(--text-secondary); font-size: 15px; font-weight: 500; }

.category-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: var(--surface);
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.chip:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

.chip--active {
  background: var(--brand-primary-light);
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

.actions-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
.spin { animation: spin 0.8s linear infinite; }
</style>
