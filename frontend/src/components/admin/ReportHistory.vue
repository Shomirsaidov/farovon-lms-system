<template>
  <div class="report-history">
    <header class="admin-topbar">
      <div>
        <h2 class="section-title">История отчётов</h2>
        <p class="section-sub">Просмотр и управление всеми подготовленными документами</p>
      </div>
      <div class="header-actions">
        <div class="filter-pills">
          <button v-for="tag in filterTags" :key="tag.id" 
            :class="{ active: filter === tag.id }" @click="filter = tag.id" class="tag-pill">
            {{ tag.label }}
          </button>
        </div>
        <button class="btn-primary-admin ml-4" @click="$emit('new-report')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Новый отчёт
        </button>
      </div>
    </header>

    <div class="report-list">
      <div v-for="rep in filteredReports" :key="rep.id" class="report-card">
        <div class="card-left">
          <div class="card-icon" :class="rep.status">
            <svg v-if="rep.status === 'sent'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </div>
          <div class="card-info">
            <h4 class="report-period">{{ rep.period }}</h4>
            <div class="report-meta">
              <span class="meta-item"><b>Создан:</b> {{ formatDate(rep.date) }}</span>
              <span v-if="rep.sentAt" class="meta-item"><b>Отправлен:</b> {{ formatDate(rep.sentAt) }}</span>
              <span class="meta-item"><b>Получатель:</b> {{ rep.recipient }}</span>
            </div>
          </div>
        </div>
        
        <div class="card-right">
          <div class="status-badge" :class="rep.status">
            {{ rep.status === 'sent' ? 'Отправлен' : 'Черновик' }}
          </div>
          
          <div class="card-actions">
            <button class="action-btn" @click="$emit('view', rep.id)">Просмотреть</button>
            <div class="dropdown-wrap">
              <button class="action-btn-outline" @click="activeDrop = (activeDrop === rep.id ? null : rep.id)">
                Скачать
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <transition name="fade">
                <div v-if="activeDrop === rep.id" class="download-drop">
                  <button @click="download(rep, 'pdf')">Adobe PDF (.pdf)</button>
                  <button @click="download(rep, 'docx')">MS Word (.docx)</button>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredReports.length === 0" class="empty-state-list">
          <p>Отчёты не найдены</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const emit = defineEmits(['new-report', 'view']);

const filter = ref('all');
const activeDrop = ref(null);

const filterTags = [
  { id: 'all', label: 'Все отчёты' },
  { id: 'sent', label: 'Отправленные' },
  { id: 'draft', label: 'Черновики' }
];

const reports = ref([
    { id: 1, period: 'Январь 2026', date: '2026-01-31T10:00:00Z', sentAt: '2026-01-31T14:30:00Z', recipient: 'Алишер Саидов (COO)', status: 'sent' },
    { id: 2, period: 'Декабрь 2025', date: '2025-12-30T16:00:00Z', sentAt: '2025-12-31T09:15:00Z', recipient: 'Алишер Саидов (COO)', status: 'sent' },
    { id: 3, period: 'Март 2026 (Черновик)', date: '2026-03-04T08:20:00Z', sentAt: null, recipient: 'Алишер Саидов (COO)', status: 'draft' }
]);

const filteredReports = computed(() => {
    if (filter.value === 'all') return reports.value;
    return reports.value.filter(r => r.status === filter.value);
});

const formatDate = (iso) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
};

const download = (rep, format) => {
    alert(`Генерация ${format.toUpperCase()} для отчёта за ${rep.period}...`);
    activeDrop.value = null;
};
</script>

<style scoped>
.report-list { display: flex; flex-direction: column; gap: 16px; margin-top: 24px; }
.report-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: 20px; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; transition: all 0.2s; box-shadow: var(--shadow-sm); }
.report-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); border-color: var(--brand-primary); }

.card-left { display: flex; align-items: center; gap: 20px; }
.card-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: var(--bg-main); color: var(--text-muted); }
.card-icon.sent { background: #F0FDF4; color: #10B981; }
.card-icon.draft { background: #F8FAFC; color: var(--text-muted); }

.report-period { margin: 0 0 6px 0; font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: var(--brand-navy); }
.report-meta { display: flex; gap: 20px; }
.meta-item { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.meta-item b { color: var(--brand-navy); margin-right: 4px; }

.card-right { display: flex; align-items: center; gap: 24px; }
.status-badge { font-size: 11px; font-weight: 800; text-transform: uppercase; padding: 4px 10px; border-radius: 8px; }
.status-badge.sent { background: #16A34A; color: white; }
.status-badge.draft { background: var(--bg-main); color: var(--text-muted); }

.card-actions { display: flex; gap: 8px; }
.action-btn { background: var(--bg-main); border: none; border-radius: 10px; padding: 10px 16px; font-size: 13px; font-weight: 700; color: var(--brand-navy); cursor: pointer; transition: all 0.2s; }
.action-btn:hover { background: #E2E8F0; }

.dropdown-wrap { position: relative; }
.action-btn-outline { background: transparent; border: 1.5px solid var(--border-color); border-radius: 10px; padding: 8px 16px; font-size: 13px; font-weight: 700; color: var(--brand-navy); cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
.action-btn-outline:hover { border-color: var(--brand-primary); color: var(--brand-primary); }

.download-drop { position: absolute; right: 0; top: calc(100% + 8px); background: white; border: 1px solid var(--border-color); border-radius: 14px; padding: 8px; width: 180px; box-shadow: var(--shadow-lg); z-index: 10; display: flex; flex-direction: column; }
.download-drop button { border: none; background: transparent; text-align: left; padding: 10px 12px; font-size: 13px; font-weight: 700; color: var(--brand-navy); cursor: pointer; border-radius: 8px; transition: all 0.2s; }
.download-drop button:hover { background: var(--bg-main); color: var(--brand-primary); }

.filter-pills { background: var(--bg-main); padding: 4px; border-radius: 14px; display: flex; gap: 4px; }
.tag-pill { border: none; background: transparent; padding: 8px 16px; border-radius: 10px; font-size: 13px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.tag-pill.active { background: white; color: var(--brand-primary); box-shadow: var(--shadow-sm); }

.empty-state-list { padding: 80px 0; text-align: center; color: var(--text-muted); font-size: 14px; font-weight: 600; }
</style>
