<template>
  <div class="login-layout">
    <div class="container">
      <div class="login-wrapper">
        <!-- Logo -->
        <div class="login-brand">
          <img :src="logoSrc" alt="ФАРОВОН" class="login-logo">
          <p class="login-tagline">Платформа корпоративного обучения</p>
        </div>

        <!-- Card -->
        <div class="card login-card">
          <h1 class="mb-6">Добро пожаловать</h1>
          <p style="margin-bottom: 28px; color: var(--text-secondary); font-size: 15px;">Войдите в свой аккаунт</p>

          <div class="input-group">
            <label class="input-label" for="login-email">Email</label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              placeholder="name@farovon.tj"
              @keyup.enter="tryLogin"
            />
          </div>

          <div class="input-group" style="margin-bottom: 28px;">
            <label class="input-label" for="login-password">Пароль</label>
            <div class="password-field">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Введите пароль"
                @keyup.enter="tryLogin"
              />
              <button class="password-toggle" @click="showPassword = !showPassword" type="button" :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'">
                <!-- Eye icon -->
                <svg v-if="!showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <!-- Eye-off icon -->
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
          </div>

          <div v-if="error" class="error-banner mb-6">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {{ error }}
          </div>

          <button class="btn btn-primary" :disabled="loading || !isValid" @click="tryLogin">
            <span v-if="loading">
              <svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            </span>
            <span v-else>Войти в аккаунт</span>
          </button>

          <div class="login-divider">
            <span>или</span>
          </div>

          <button class="btn btn-secondary" @click="$router.push('/register')">
            Создать аккаунт
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../store';
import logoSrc from '../assets/logo.png';

const router = useRouter();
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');

const isValid = computed(() => email.value.includes('@') && password.value.length >= 6);

// Demo login: tries to find a user by email in the API
const tryLogin = async () => {
  if (!isValid.value || loading.value) return;
  
  loading.value = true;
  error.value = '';

  try {
    // Demo: fetch all users and match by email
    const res = await fetch(`http://localhost:5001/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value.trim(), password: password.value.trim() })
    });
    
    const data = await res.json();
    
    if (res.ok && data.user) {
      store.user = data.user;
      localStorage.setItem('farovon_user', JSON.stringify(data.user));
      router.push('/dashboard/feed');
    } else {
      error.value = data.error || 'Неверный email или пароль';
    }
  } catch (e) {
    error.value = 'Не удалось подключиться к серверу';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-layout {
  min-height: 100vh;
  background: var(--bg-main);
  display: flex;
  align-items: center;
}

.login-wrapper {
  padding: 40px 0 60px;
}

.login-brand {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  width: 72px;
  height: 72px;
  object-fit: contain;
  margin-bottom: 16px;
}

.login-tagline {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.login-card {
  max-width: 440px;
  margin: 0 auto;
}

.login-card h1 {
  font-size: 26px;
}

/* Password field */
.password-field {
  position: relative;
}

.password-field input {
  padding-right: 48px;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  transition: color 0.2s;
}

.password-toggle:hover {
  color: var(--text-secondary);
}

/* Error */
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  color: #B91C1C;
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
}

/* Divider */
.login-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
}

.login-divider::before,
.login-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-color);
}

/* Spinner */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.spin {
  animation: spin 0.8s linear infinite;
}
</style>
