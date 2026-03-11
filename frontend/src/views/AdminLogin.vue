<template>
  <div class="admin-login-page">
    <div class="admin-login-box">

      <div class="admin-brand">
        <img :src="logoSrc" alt="ФАРОВОН" class="admin-logo" />
        <div class="admin-brand-text">
          <span class="admin-label">Панель управления</span>
          <h1>Вход для администратора</h1>
        </div>
      </div>

      <div class="admin-form">
        <div class="input-group">
          <label class="input-label" for="a-email">Email</label>
          <input id="a-email" v-model="email" type="email" placeholder="admin@farovon.tj" @keyup.enter="login" />
        </div>

        <div class="input-group" style="margin-bottom: 32px;">
          <label class="input-label" for="a-pass">Пароль</label>
          <div class="pw-wrap">
            <input
              id="a-pass"
              v-model="password"
              :type="showPw ? 'text' : 'password'"
              placeholder="········"
              @keyup.enter="login"
            />
            <button class="pw-toggle" @click="showPw = !showPw" type="button" :aria-label="showPw ? 'Скрыть' : 'Показать'">
              <svg v-if="!showPw" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
        </div>

        <div v-if="error" class="error-msg">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {{ error }}
        </div>

        <button class="btn btn-primary" :disabled="loading" @click="login">
          <svg v-if="loading" class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          <span v-else>Войти в панель</span>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import logoSrc from '../assets/logo.png';

const router = useRouter();
const email = ref('admin@farovon.tj');
const password = ref('');
const showPw = ref(false);
const loading = ref(false);
const error = ref('');

const login = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  try {
    const res = await fetch('http://localhost:5001/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value }),
    });
    const data = await res.json();
    if (res.ok && data.admin) {
      localStorage.setItem('farovon_admin', JSON.stringify(data.admin));
      router.push('/admin/panel');
    } else {
      error.value = data.error || 'Ошибка входа';
    }
  } catch {
    error.value = 'Не удалось подключиться к серверу';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  background: var(--bg-main);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
}

.admin-login-box {
  width: 100%;
  max-width: 460px;
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 48px;
  box-shadow: var(--shadow-lg);
}

/* Brand */
.admin-brand {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 40px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--border-color);
}

.admin-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  flex-shrink: 0;
}

.admin-brand-text .admin-label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--brand-primary);
  margin-bottom: 4px;
}

.admin-brand-text h1 {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 800;
  color: var(--brand-navy);
  line-height: 1.2;
}

/* Form overrides for light theme */
.admin-form .input-label { color: var(--text-muted); }

.admin-form input {
  background: var(--bg-main);
  border: 1.5px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 12px;
  height: 48px;
  padding: 0 16px;
  width: 100%;
  transition: all 0.2s;
}

.admin-form input::placeholder { color: var(--text-muted); }
.admin-form input:focus { border-color: var(--brand-primary); outline: none; box-shadow: 0 0 0 3px var(--brand-primary-light); }

.pw-wrap { position: relative; }
.pw-wrap input { padding-right: 48px; }

.pw-toggle {
  position: absolute; right: 12px; top: 50%;
  transform: translateY(-50%);
  background: none; border: none; cursor: pointer;
  color: var(--text-muted); display: flex; align-items: center;
  transition: color 0.2s;
}
.pw-toggle:hover { color: var(--brand-navy); }

.error-msg {
  display: flex; align-items: center; gap: 8px;
  background: #FEF2F2;
  border: 1px solid #FCA5A5;
  color: #B91C1C;
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
}

@keyframes spin { to { transform: rotate(360deg); } }
.spin { animation: spin 0.8s linear infinite; }
</style>
