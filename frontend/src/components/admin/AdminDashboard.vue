<template>
  <div class="admin-dashboard">
    <div class="admin-topbar">
      <div>
        <h2 class="section-title">Панель управления</h2>
        <p class="section-sub">Добро пожаловать в HR-центр Farovon</p>
      </div>
      <div class="header-time">
          <div class="time-box">
              <span class="label">Сегодня</span>
              <span class="val">{{ todayDate }}</span>
          </div>
      </div>
    </div>

    <!-- MAIN STATS -->
    <div class="stats-row">
        <div class="stat-card">
            <div class="stat-icon users"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
            <div class="stat-info"><span class="label">Сотрудников</span><span class="val">1,248</span><span class="trend pos">↑ 12%</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon learn"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>
            <div class="stat-info"><span class="label">Курсов пройдено</span><span class="val">8,420</span><span class="trend pos">↑ 4%</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon tests"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
            <div class="stat-info"><span class="label">Тестов сдано</span><span class="val">12,156</span><span class="trend pos">↑ 18%</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon rating"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg></div>
            <div class="stat-info"><span class="label">Рейтинг знаний</span><span class="val">4.8</span><span class="trend">стабильно</span></div>
        </div>
    </div>

    <!-- COMPLEX WIDGETS -->
    <div class="dashboard-grid">
        <!-- 1. Team Analytics Preview -->
        <div class="panel-box widget-card clickable" @click="$emit('nav', 'team-analytics')">
            <div class="widget-header">
                <h3 class="widget-title">Аналитика команды</h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
            <div class="mini-analytics">
                <div class="mini-stat-item">
                    <span class="m-val">420</span>
                    <span class="m-label">Активных за месяц</span>
                </div>
                <div class="divider-v"></div>
                <div class="mini-stat-item">
                    <span class="m-val">82%</span>
                    <span class="m-label">Ср. балл тестов</span>
                </div>
                <div class="divider-v"></div>
                <div class="mini-stat-item">
                    <span class="m-val">68%</span>
                    <span class="m-label">Завершили курсы</span>
                </div>
            </div>
            <div class="sparkline-placeholder">
                <div v-for="h in 20" :key="h" class="spark-bar" :style="{ height: Math.random() * 40 + 20 + '%' }"></div>
            </div>
        </div>

        <!-- 2. Report History Card -->
        <div class="panel-box widget-card clickable" @click="$emit('nav', 'report-history')">
            <div class="widget-header">
                <h3 class="widget-title">История отчётов</h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
            <div class="report-preview">
                <div class="last-report">
                    <div class="rep-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg></div>
                    <div class="rep-meta">
                        <span class="m-label">Последний отчёт</span>
                        <span class="m-val-date">31 января 2026</span>
                    </div>
                </div>
                <div class="rep-total">
                    <span class="t-val">12</span>
                    <span class="t-label">Всего отправлено</span>
                </div>
            </div>
            <button class="btn-primary-small mt-auto" @click.stop="$emit('nav', 'report-builder')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Новый отчёт
            </button>
        </div>

        <!-- 3. Team Management (Employees List Widget) -->
        <div class="panel-box span-2">
            <div class="widget-header">
                <h3 class="widget-title">Управление командой</h3>
                <div class="header-search">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input v-model="search" placeholder="Поиск сотрудника..." />
                </div>
            </div>
            <div class="employee-list-mini">
                <div v-for="emp in filteredEmps" :key="emp.id" class="employee-item-mini">
                    <div class="emp-avatar">{{ emp.name.charAt(0) }}</div>
                    <div class="emp-info">
                        <span class="emp-name">{{ emp.name }}</span>
                        <span class="emp-role">{{ emp.pos }}</span>
                    </div>
                    <div class="emp-stats-mini">
                        <div class="e-stat"><span class="v">{{ emp.progress }}%</span><span class="l">обучение</span></div>
                        <div class="e-stat"><span class="v">{{ emp.score }}</span><span class="l">балл</span></div>
                    </div>
                    <button class="btn-ghost-sm" @click="$emit('open-profile', emp.id)">Профиль</button>
                </div>
            </div>
            <button class="btn-text-full mt-4" @click="$emit('nav', 'team-analytics')">Смотреть всех сотрудников</button>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const emit = defineEmits(['nav', 'open-profile']);

const search = ref('');
const todayDate = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

const employees = [
  { id: 1, name: 'Александр Колесников', pos: 'Project Manager', progress: 92, score: 88 },
  { id: 2, name: 'Марина Соколова', pos: 'Senior Sales', progress: 78, score: 82 },
  { id: 3, name: 'Дмитрий Белов', pos: 'Accountant', progress: 45, score: 94 },
  { id: 4, name: 'Елена Кузнецова', pos: 'HR Specialist', progress: 88, score: 91 },
];

const filteredEmps = computed(() => {
    if (!search.value) return employees;
    const q = search.value.toLowerCase();
    return employees.filter(e => e.name.toLowerCase().includes(q));
});
</script>

<style scoped>
.stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 32px; }
.stat-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: 20px; padding: 20px; display: flex; align-items: center; gap: 16px; box-shadow: var(--shadow-sm); }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-icon.users { background: #EEF2FF; color: #4F46E5; }
.stat-icon.learn { background: #F0FDF4; color: #16A34A; }
.stat-icon.tests { background: #FEF2F2; color: #E30613; }
.stat-icon.rating { background: #FFF7ED; color: #F97316; }

.stat-info .label { display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; }
.stat-info .val { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); margin-right: 8px; }
.trend { font-size: 11px; font-weight: 800; color: var(--text-muted); }
.trend.pos { color: #10B981; }

.dashboard-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px; }
.widget-card { padding: 32px; display: flex; flex-direction: column; transition: all 0.2s; border: 1.5px solid var(--border-color); }
.widget-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--brand-primary); }
.widget-card.clickable { cursor: pointer; }
.span-2 { grid-column: span 2; }

.widget-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.widget-title { font-family: var(--font-heading); font-size: 18px; font-weight: 900; color: var(--brand-navy); margin: 0; }
.widget-header svg { color: var(--text-muted); transition: transform 0.2s; }
.widget-card:hover .widget-header svg { color: var(--brand-primary); transform: translateX(4px); }

.mini-analytics { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; }
.mini-stat-item { flex: 1; text-align: center; }
.mini-stat-item .m-val { display: block; font-family: var(--font-heading); font-size: 24px; font-weight: 800; color: var(--brand-primary); margin-bottom: 4px; }
.mini-stat-item .m-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; line-height: 1.2; }
.divider-v { width: 1px; height: 32px; background: var(--bg-main); }

.sparkline-placeholder { display: flex; align-items: flex-end; gap: 4px; height: 80px; margin-top: auto; }
.spark-bar { flex: 1; background: var(--bg-main); border-radius: 4px 4px 1px 1px; transition: height 0.3s; }
.widget-card:hover .spark-bar { background: var(--brand-primary-light); }

.report-preview { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
.last-report { display: flex; align-items: center; gap: 12px; }
.rep-icon { width: 44px; height: 44px; border-radius: 12px; background: var(--bg-main); color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.rep-meta { display: flex; flex-direction: column; gap: 2px; }
.rep-meta .m-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
.rep-meta .m-val-date { font-size: 14px; font-weight: 800; color: var(--brand-navy); }

.rep-total { text-align: right; }
.t-val { display: block; font-family: var(--font-heading); font-size: 28px; font-weight: 900; color: var(--brand-navy); line-height: 1; }
.t-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

.btn-primary-small { background: var(--brand-primary); color: white; border: none; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 8px; font-family: var(--font-heading); font-size: 14px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
.btn-primary-small:hover { background: var(--brand-primary-dark); }

.header-search { display: flex; align-items: center; gap: 12px; background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 12px; padding: 0 16px; height: 40px; color: var(--text-muted); }
.header-search input { border: none; background: transparent; font-size: 14px; font-weight: 600; color: var(--brand-navy); width: 220px; }
.header-search input:focus { outline: none; }

.employee-list-mini { display: flex; flex-direction: column; gap: 12px; }
.employee-item-mini { display: flex; align-items: center; gap: 16px; padding: 12px; border-radius: 16px; transition: background 0.2s; border: 1px solid transparent; }
.employee-item-mini:hover { background: var(--bg-main); border-color: var(--border-color); }

.emp-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--brand-navy); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; }
.emp-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.emp-name { font-size: 14px; font-weight: 700; color: var(--brand-navy); }
.emp-role { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; }

.emp-stats-mini { display: flex; gap: 24px; margin-right: 24px; }
.e-stat { display: flex; flex-direction: column; text-align: center; }
.e-stat .v { font-size: 14px; font-weight: 800; color: var(--brand-navy); }
.e-stat .l { font-size: 9px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

.btn-ghost-sm { background: transparent; border: 1.5px solid var(--border-color); border-radius: 10px; padding: 6px 14px; font-size: 12px; font-weight: 700; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
.btn-ghost-sm:hover { background: white; border-color: var(--brand-primary); color: var(--brand-primary); }

.btn-text-full { width: 100%; border: none; background: var(--bg-main); height: 40px; border-radius: 12px; font-size: 13px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.btn-text-full:hover { color: var(--brand-primary); background: var(--brand-primary-light); }

.header-time { text-align: right; }
.time-box .label { display: block; font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 2px; }
.time-box .val { font-size: 13px; font-weight: 800; color: var(--brand-navy); }
</style>
