<template>
  <div class="hr-employee-profile">
    <header class="admin-topbar">
      <div class="header-left">
        <button class="back-btn" @click="$emit('back')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div>
          <h2 class="section-title">Профиль сотрудника</h2>
          <p class="section-sub">Просмотр данных, аналитики и наставничества</p>
        </div>
      </div>
      <div class="header-status">
          <div class="status-indicator active">В штате</div>
      </div>
    </header>

    <div class="profile-layout">
        <!-- LEFT: INFO CARD -->
        <aside class="sidebar-info">
            <div class="panel-box profile-card">
                <div class="avatar-large">{{ employee.name.charAt(0) }}</div>
                <h3 class="emp-name">{{ employee.name }}</h3>
                <span class="emp-pos">{{ employee.pos }}</span>
                <div class="divider"></div>
                <div class="info-list">
                    <div class="info-item"><span class="label">Email:</span><span class="val">{{ employee.email }}</span></div>
                    <div class="info-item"><span class="label">Телефон:</span><span class="val">{{ employee.phone }}</span></div>
                    <div class="info-item"><span class="label">Объект:</span><span class="val">{{ employee.object }}</span></div>
                    <div class="info-item"><span class="label">Отдел:</span><span class="val">{{ employee.dept }}</span></div>
                    <div class="info-item"><span class="label">Дата приёма:</span><span class="val">{{ employee.joinDate }}</span></div>
                </div>
            </div>
            
            <div class="panel-box mentorship-card mt-6">
                <h4 class="card-title">Программа наставничества</h4>
                <div class="mentor-info">
                    <div class="mentor-avatar">A</div>
                    <div class="mentor-meta">
                        <span class="label">Наставник:</span>
                        <span class="val">Алишер Каримов</span>
                        <span class="sub">Senior Project Manager</span>
                    </div>
                </div>
                <div class="mentorship-stats mt-4">
                    <div class="m-stat"><span class="m-val">12</span><span class="m-label">Встреч</span></div>
                    <div class="m-stat"><span class="m-val">85%</span><span class="m-label">Прогресс</span></div>
                </div>
            </div>
        </aside>

        <!-- MAIN: ANALYTICS & DETAILS -->
        <main class="main-content-profile">
            <div class="tab-nav">
                <button v-for="t in tabs" :key="t.id" :class="{ active: activeTab === t.id }" @click="activeTab = t.id">{{ t.label }}</button>
            </div>

            <section v-if="activeTab === 'analytics'" class="analytics-viewer">
                <div class="analytics-row">
                    <div class="panel-box flex-1">
                        <h4 class="card-title">Активность</h4>
                        <div class="heatmap-placeholder">
                            <!-- Simplified heatmap representation -->
                            <div v-for="n in 35" :key="n" class="heat-cell" :class="'level-' + Math.floor(Math.random() * 4)"></div>
                        </div>
                    </div>
                    <div class="panel-box stats-column">
                        <div class="mini-stat"><span class="label">Дней активности</span><span class="val">24</span></div>
                        <div class="mini-stat"><span class="label">Текущая серия</span><span class="val">🔥 5</span></div>
                        <div class="mini-stat"><span class="label">Лучшая серия</span><span class="val">12</span></div>
                    </div>
                </div>
                <div class="panel-box mt-4">
                    <h4 class="card-title">Прогресс по курсам</h4>
                    <div class="simple-bar-list">
                        <div v-for="c in 3" :key="c" class="bar-item">
                            <div class="bar-meta"><span>Курс {{ c }}</span><span>{{ 100 - (c * 15) }}%</span></div>
                            <div class="bar-track"><div class="bar-fill" :style="{ width: (100 - (c * 15)) + '%' }"></div></div>
                        </div>
                    </div>
                </div>
            </section>

            <section v-if="activeTab === 'mentorship'" class="mentorship-details">
                <div class="panel-box">
                    <h4 class="card-title">История встреч и фидбек</h4>
                    <div class="meeting-timeline">
                        <div v-for="m in 3" :key="m" class="timeline-item">
                            <div class="time-dot"></div>
                            <div class="time-content">
                                <div class="time-header"><b>Встреча #{{ 4-m }}</b><span>1{{ m }}-го марта, 2026</span></div>
                                <p class="time-text">Обсудили текущий прогресс по модулю управления рисками. Сотрудник демонстрирует хорошие успехи в анализе кейсов.</p>
                                <div class="evaluation">Оценка: <b>4.5 / 5.0</b></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="panel-box mt-6">
                    <h4 class="card-title">Рекомендованные курсы</h4>
                    <div class="rec-grid">
                        <div v-for="r in 2" :key="r" class="rec-card">
                            <div class="rec-icon">🎯</div>
                            <div class="rec-info">
                                <b>Advanced Leadership Skills</b>
                                <span>Назначено наставником</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
    employeeId: Number
});

const emit = defineEmits(['back']);

const activeTab = ref('analytics');
const tabs = [
    { id: 'analytics', label: 'Аналитика' },
    { id: 'mentorship', label: 'Наставничество' }
];

const employee = ref({
    name: 'Александр Колесников',
    pos: 'Project Manager',
    email: 'kolesnikov@farovon.tj',
    phone: '+992 93 123 4567',
    object: 'Khujand Branch',
    dept: 'Operations',
    joinDate: '12 сен 2024'
});
</script>

<style scoped>
.profile-layout { display: grid; grid-template-columns: 320px 1fr; gap: 32px; align-items: flex-start; }
.sidebar-info { position: sticky; top: 0; }
.profile-card { text-align: center; padding: 40px 24px; border-radius: 24px; box-shadow: var(--shadow-sm); }
.avatar-large { width: 96px; height: 96px; border-radius: 50%; background: var(--brand-primary-light); color: var(--brand-primary); display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 800; margin: 0 auto 24px; }
.emp-name { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); margin-bottom: 8px; }
.emp-pos { font-size: 14px; color: var(--text-muted); font-weight: 600; }

.info-list { margin-top: 24px; display: flex; flex-direction: column; gap: 12px; }
.info-item { display: flex; justify-content: space-between; font-size: 13px; text-align: left; }
.info-item .label { color: var(--text-muted); font-weight: 600; }
.info-item .val { color: var(--brand-navy); font-weight: 700; }

.card-title { font-family: var(--font-heading); font-size: 14px; font-weight: 800; text-transform: uppercase; color: var(--brand-navy); margin-bottom: 16px; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; }

.mentor-info { display: flex; align-items: center; gap: 12px; background: var(--bg-main); padding: 12px; border-radius: 12px; }
.mentor-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--brand-navy); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; }
.mentor-meta { display: flex; flex-direction: column; line-height: 1.2; }
.mentor-meta .label { font-size: 10px; color: var(--text-muted); text-transform: uppercase; font-weight: 700; margin-bottom: 2px; }
.mentor-meta .val { font-size: 13px; font-weight: 700; color: var(--brand-navy); }
.mentor-meta .sub { font-size: 11px; color: var(--text-muted); font-weight: 600; }

.mentorship-stats { display: flex; gap: 8px; }
.m-stat { flex: 1; background: var(--bg-main); border-radius: 12px; padding: 10px; text-align: center; }
.m-val { display: block; font-family: var(--font-heading); font-size: 18px; font-weight: 800; color: var(--brand-primary); }
.m-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

.tab-nav { display: flex; gap: 12px; margin-bottom: 24px; background: var(--bg-main); padding: 6px; border-radius: 16px; width: fit-content; }
.tab-nav button { border: none; background: transparent; padding: 10px 24px; border-radius: 12px; font-size: 14px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.tab-nav button.active { background: white; color: var(--brand-primary); box-shadow: var(--shadow-sm); }

.analytics-row { display: flex; gap: 24px; }
.stats-column { width: 220px; display: flex; flex-direction: column; gap: 16px; }
.mini-stat { background: var(--bg-main); padding: 16px; border-radius: 16px; }
.mini-stat .label { display: block; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; }
.mini-stat .val { display: block; font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); }

.heatmap-placeholder { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; padding: 10px; }
.heat-cell { width: 100%; aspect-ratio: 1; border-radius: 4px; background: var(--bg-main); }
.heat-cell.level-1 { background: #fee2e2; }
.heat-cell.level-2 { background: #fca5a5; }
.heat-cell.level-3 { background: #ef4444; }

.simple-bar-list { display: flex; flex-direction: column; gap: 16px; }
.bar-item { display: flex; flex-direction: column; gap: 6px; }
.bar-meta { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: var(--brand-navy); }
.bar-track { height: 8px; background: var(--bg-main); border-radius: 4px; overflow: hidden; }
.bar-fill { height: 100%; background: var(--brand-primary); border-radius: 4px; }

.timeline-item { position: relative; padding-left: 24px; border-left: 2px dashed var(--border-color); padding-bottom: 24px; }
.timeline-item:last-child { border-left-color: transparent; }
.time-dot { position: absolute; left: -7px; top: 0; width: 12px; height: 12px; border-radius: 50%; background: var(--brand-primary); border: 2px solid white; }
.time-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 14px; }
.time-text { font-size: 13px; line-height: 1.5; color: var(--text-secondary); margin-bottom: 8px; }
.evaluation { font-size: 12px; color: var(--text-muted); }
.evaluation b { color: var(--brand-navy); }

.rec-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.rec-card { display: flex; align-items: center; gap: 14px; background: var(--bg-main); padding: 16px; border-radius: 16px; border: 1.5px solid transparent; transition: all 0.2s; }
.rec-card:hover { border-color: var(--brand-primary); }
.rec-icon { font-size: 24px; }
.rec-info { display: flex; flex-direction: column; line-height: 1.2; }
.rec-info b { font-size: 14px; color: var(--brand-navy); margin-bottom: 4px; }
.rec-info span { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.back-btn { background: var(--bg-main); border: none; width: 40px; height: 40px; border-radius: 12px; cursor: pointer; color: var(--brand-navy); display: flex; align-items: center; justify-content: center; margin-right: 16px; transition: all 0.2s; }
.back-btn:hover { background: var(--border-color); color: var(--brand-primary); }
.header-left { display: flex; align-items: center; }

.status-indicator { background: #F0FDF4; color: #16A34A; padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: 800; text-transform: uppercase; }
.status-indicator.active { box-shadow: 0 0 10px rgba(22, 163, 74, 0.1); }
</style>
