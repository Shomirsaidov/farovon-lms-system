<template>
  <div class="registration-step">
    <div class="step-header mb-8">
      <h1>Основная информация</h1>
      <p>Создайте ваш профессиональный аккаунт</p>
    </div>
    
    <div class="form-container">
      <div class="input-group">
        <label class="input-label">ВАШЕ ИМЯ</label>
        <input v-model="store.registrationData.full_name" type="text" placeholder="Алишер Саидов" />
      </div>

      <div class="input-group">
        <label class="input-label">EMAIL</label>
        <input v-model="store.registrationData.email" type="email" placeholder="name@farovon.tj" />
      </div>

      <div class="input-group">
        <label class="input-label">ТЕЛЕФОН</label>
        <div class="phone-input-wrap">
            <span class="prefix">+992</span>
            <input v-model="store.registrationData.phone" type="tel" placeholder="000 000 000" />
        </div>
      </div>

      <div class="input-group">
        <label class="input-label">ПАРОЛЬ</label>
        <input v-model="store.registrationData.password" type="password" placeholder="Мин. 6 символов" />
      </div>
      
      <div class="actions mt-10">
        <button 
          class="btn btn-primary" 
          :disabled="!isValid"
          @click="store.nextStep()"
        >
          Далее
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>

        <button class="btn btn-secondary mt-4" @click="store.prevStep()">
          Вернуться назад
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { store } from '../../store';

const isValid = computed(() => {
  const d = store.registrationData;
  return d.full_name && d.full_name.length > 2 && 
         d.email && d.email.includes('@') && 
         d.phone && d.phone.length > 4 && 
         d.password && d.password.length >= 6;
});
</script>

<style scoped>
.step-header h1 { margin-bottom: 4px; font-size: 28px; color: var(--brand-navy); }
.step-header p { color: var(--text-secondary); font-weight: 500; font-size: 15px; }

.phone-input-wrap {
    display: flex;
    align-items: center;
    background: #FFFFFF;
    border: 1.5px solid var(--border-color);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: all 0.2s ease;
}

.phone-input-wrap:focus-within {
    border-color: var(--brand-primary);
    box-shadow: 0 0 0 4px rgba(227, 6, 19, 0.1);
}

.prefix {
    padding: 0 16px;
    font-weight: 700;
    color: var(--text-secondary);
    border-right: 1.5px solid var(--border-color);
    font-size: 16px;
}

.phone-input-wrap input {
    border: none;
    box-shadow: none;
}

.mt-10 { margin-top: 40px; }
</style>
