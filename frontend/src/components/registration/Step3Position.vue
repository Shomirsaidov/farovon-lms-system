<template>
  <div class="registration-step">
    <div class="header-v2 mb-8">
      <h1>Ваша позиция</h1>
      <p>Укажите место работы и вашу должность</p>
    </div>
    
    <div class="form-nm">
      <div class="input-group">
        <label class="input-label">ОБЪЕКТ КОМПАНИИ</label>
        <select v-model="store.registrationData.location_id">
          <option value="" disabled>Выберите объект</option>
          <option v-for="loc in locations" :key="loc.id" :value="loc.id">{{ loc.name }}</option>
        </select>
      </div>

      <div class="input-group">
        <label class="input-label">ДОЛЖНОСТЬ</label>
        <select v-model="store.registrationData.position_id">
          <option value="" disabled>Выберите должность</option>
          <option v-for="pos in positions" :key="pos.id" :value="pos.id">{{ pos.title }}</option>
        </select>
      </div>

      <div class="input-group">
        <label class="input-label">СТАТУС В КОМПАНИИ</label>
        <div class="status-selector-nm">
          <button 
            class="status-tab" 
            :class="{ active: store.registrationData.status === 'Intern' }"
            @click="store.registrationData.status = 'Intern'"
          >
            Стажер
          </button>
          <button 
            class="status-tab" 
            :class="{ active: store.registrationData.status === 'Full-time' }"
            @click="store.registrationData.status = 'Full-time'"
          >
            В штате
          </button>
        </div>
      </div>

      <transition name="fade">
        <div v-if="store.registrationData.status === 'Full-time'" class="input-group">
          <label class="input-label">СТАЖ РАБОТЫ</label>
          <select v-model="store.registrationData.experience">
            <option value="<1 year">&lt; 1 года</option>
            <option value="1-3 years">1–3 года</option>
            <option value="3-5 years">3–5 лет</option>
            <option value="5+ years">5+ лет</option>
          </select>
        </div>
      </transition>
      
      <div class="actions mt-8">
        <button 
          class="btn btn-primary w-full" 
          :disabled="!isValid"
          @click="store.nextStep()"
        >
          Далее
        </button>
        
        <button class="btn-nm mt-4 py-4" @click="store.prevStep()">
          Назад
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { store } from '../../store';

const locations = ref([]);
const positions = ref([]);

onMounted(async () => {
  try {
    const locRes = await fetch('http://localhost:5001/api/locations');
    locations.value = await locRes.json();
    const posRes = await fetch('http://localhost:5001/api/positions');
    positions.value = await posRes.json();
  } catch (e) {
    console.error("Failed to load positions/locations", e);
  }
});

const isValid = computed(() => {
  const d = store.registrationData;
  return d.location_id && d.position_id && d.status;
});
</script>

<style scoped>
.header-v2 { text-align: left; padding-bottom: 20px; }
.header-v2 h1 { font-size: 32px; color: var(--brand-dark); }
.header-v2 p { color: var(--text-secondary); font-weight: 500; }

.status-selector-nm {
  display: flex;
  background: var(--surface);
  box-shadow: var(--nm-in-sm);
  border-radius: var(--radius-lg);
  padding: 8px;
  gap: 8px;
}

.status-tab {
  flex: 1;
  height: 48px;
  border: none;
  background: transparent;
  border-radius: 16px;
  font-weight: 700;
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.3s ease;
}

.status-tab.active {
  background: var(--surface);
  box-shadow: var(--nm-out-sm);
  color: var(--brand-primary);
}

.btn-nm {
    background: var(--surface);
    border: none;
    border-radius: var(--radius-lg);
    color: var(--text-secondary);
    font-weight: 700;
    cursor: pointer;
    width: 100%;
    text-align: center;
    box-shadow: var(--nm-out-sm);
    transition: all 0.2s ease;
}

.btn-nm:active {
  box-shadow: var(--nm-in-sm);
  transform: scale(0.98);
}

.py-4 { padding-top: 16px; padding-bottom: 16px; }

.fade-enter-active, .fade-leave-active {
  transition: all 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
