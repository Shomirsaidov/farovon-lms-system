<template>
  <div class="registration-step">
    <div class="step-header mb-8">
      <h1>Добро пожаловать</h1>
      <p>Выберите ваш профиль в системе ФАРОВОН</p>
    </div>

    <div class="roles-grid">
      <button
        v-for="role in roles"
        :key="role.id"
        class="role-card"
        :class="{ active: store.registrationData.registration_role === role.id }"
        @click="store.setRole(role.id)"
      >
        <div class="role-icon-box">
          <!-- Intern icon (person) -->
          <svg v-if="role.id === 'Intern'" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <!-- HR icon (users) -->
          <svg v-if="role.id === 'HR'" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <!-- Management icon (bar chart) -->
          <svg v-if="role.id === 'Management'" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
          </svg>
        </div>

        <div class="role-info">
          <p class="role-name">{{ role.name }}</p>
          <p class="role-desc">{{ role.desc }}</p>
        </div>

        <svg class="role-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { store } from '../../store';

const roles = [
  { id: 'Intern', name: 'Сотрудник / Стажер', desc: 'Доступ к обучению и базе знаний' },
  { id: 'HR', name: 'HR / Наставник', desc: 'Управление кадрами и аналитика' },
  { id: 'Management', name: 'Руководство', desc: 'Отчетность и стратегические цели' }
];
</script>

<style scoped>
.step-header h1 { margin-bottom: 6px; font-size: 26px; }
.step-header p { color: var(--text-secondary); font-size: 15px; font-weight: 500; }

.roles-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.role-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: var(--surface);
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: left;
  width: 100%;
}

.role-card:hover {
  border-color: var(--brand-primary);
  box-shadow: var(--shadow-md);
  transform: translateX(3px);
}

.role-card.active {
  border-color: var(--brand-primary);
  background: var(--brand-primary-light);
}

.role-icon-box {
  width: 52px;
  height: 52px;
  background: var(--bg-main);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  transition: all 0.2s ease;
}

.role-card.active .role-icon-box,
.role-card:hover .role-icon-box {
  color: var(--brand-primary);
  border-color: rgba(227, 6, 19, 0.2);
  background: var(--brand-primary-light);
}

.role-info { flex: 1; }

.role-name {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  color: var(--brand-navy);
  margin-bottom: 2px;
  line-height: 1.3;
}

.role-desc {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
  line-height: 1.4;
}

.role-arrow {
  color: var(--text-muted);
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.role-card:hover .role-arrow,
.role-card.active .role-arrow {
  color: var(--brand-primary);
  transform: translateX(3px);
}
</style>
