<template>
  <div class="registration-step">
    <div class="step-header mb-8">
      <h1>Контакты</h1>
      <p>Эти данные помогут нам связаться с вами в экстренных случаях</p>
    </div>

    <div class="input-group">
      <label class="input-label" for="em-phone">Резервный номер</label>
      <input id="em-phone" v-model="store.registrationData.emergency_phone" type="tel" placeholder="+992 900 000 000" />
    </div>

    <div class="input-group" style="margin-bottom: 32px;">
      <label class="input-label" for="em-email">Резервная почта</label>
      <input id="em-email" v-model="store.registrationData.emergency_email" type="email" placeholder="backup@farovon.tj" />
    </div>

    <div class="actions-stack">
      <button
        class="btn btn-primary"
        :disabled="!isValid"
        @click="store.nextStep()"
      >
        Продолжить
      </button>

      <button class="btn btn-secondary" @click="store.prevStep()">
        Назад
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { store } from '../../store';

const isValid = computed(() => {
  const d = store.registrationData;
  return d.emergency_phone && d.emergency_email && d.emergency_email.includes('@');
});
</script>

<style scoped>
.step-header h1 { margin-bottom: 6px; font-size: 26px; }
.step-header p { color: var(--text-secondary); font-size: 15px; font-weight: 500; }

.actions-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
