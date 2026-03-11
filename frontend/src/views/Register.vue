<template>
  <div class="register-layout">
    <div class="container py-10">

      <!-- Logo -->
      <div class="flex flex-col items-center mb-8">
        <img :src="logoSrc" alt="ФАРОВОН" class="register-logo">
      </div>

      <!-- Card -->
      <div class="card register-card">
        <!-- Step progress bar -->
        <div class="step-progress mb-8" v-if="store.registrationStep > 1">
          <div
            v-for="step in 5"
            :key="step"
            class="step-dot"
            :class="{
              active: store.registrationStep >= step,
              current: store.registrationStep === step
            }"
          ></div>
        </div>

        <transition name="fade-slide" mode="out-in">
          <div :key="store.registrationStep">
            <Step1Role v-if="store.registrationStep === 1" />
            <Step2Basic v-if="store.registrationStep === 2" />
            <Step3Position v-if="store.registrationStep === 3" />
            <Step4Contact v-if="store.registrationStep === 4" />
            <Step5Interests v-if="store.registrationStep === 5" />
          </div>
        </transition>
      </div>

      <div class="text-center mt-8">
        <p style="font-size:14px; color: var(--text-secondary); font-weight: 500;">
          Уже есть аккаунт?
          <router-link to="/" style="color: var(--brand-primary); font-weight: 700; text-decoration: none;">Войти</router-link>
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { store } from '../store';
import logoSrc from '../assets/logo.png';
import Step1Role from '../components/registration/Step1Role.vue';
import Step2Basic from '../components/registration/Step2Basic.vue';
import Step3Position from '../components/registration/Step3Position.vue';
import Step4Contact from '../components/registration/Step4Contact.vue';
import Step5Interests from '../components/registration/Step5Interests.vue';
</script>

<style scoped>
.register-layout {
  min-height: 100vh;
  background-color: var(--bg-main);
}

.register-logo {
  width: 64px;
  height: 64px;
  object-fit: contain;
  margin-bottom: 4px;
}

.register-card {
  max-width: 480px;
  margin: 0 auto;
}

.step-progress {
  display: flex;
  gap: 8px;
}

.step-dot {
  flex: 1;
  height: 4px;
  background: var(--border-color);
  border-radius: 2px;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.step-dot.active {
  background: var(--brand-primary);
}

.step-dot.current {
  flex: 1.8;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
