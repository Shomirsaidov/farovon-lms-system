<template>
  <WidgetWrapper title="Наставничество">
    <template #icon>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-primary"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
    </template>

    <div class="mentor-card">
        <img :src="mentorship.mentor.photo" class="mentor-img" alt="Mentor" />
        <div class="mentor-info">
            <span class="m-label">Твой наставник</span>
            <span class="m-name">{{ mentorship.mentor.name }}</span>
            <span class="m-pos">{{ mentorship.mentor.position }}</span>
        </div>
    </div>

    <div class="meeting-list mt-6">
        <h4 class="sub-title">Предстоящие встречи</h4>
        <div v-if="mentorship.upcoming.length > 0">
            <div v-for="u in mentorship.upcoming" :key="u.id" class="meeting-item upcoming">
                <div class="m-date">
                    <span class="m-day">{{ formatDay(u.date) }}</span>
                    <span class="m-time">{{ u.time }}</span>
                </div>
                <div class="m-texts">
                    <span class="m-title">{{ u.title }}</span>
                    <span class="m-status">Запланировано</span>
                </div>
            </div>
        </div>
        <div v-else class="empty-list">Нет запланированных встреч</div>

        <h4 class="sub-title mt-4">Последние отзывы</h4>
        <div class="history-list">
            <div v-for="m in mentorship.meetings" :key="m.id" class="meeting-item past">
                <div class="past-info">
                    <div class="past-head">
                        <span class="past-date">{{ formatDate(m.date) }}</span>
                        <div class="past-score">
                            <span class="score-val">{{ m.score }}</span>
                            <span class="score-star">★</span>
                        </div>
                    </div>
                    <p class="past-comment">"{{ m.comment }}"</p>
                </div>
            </div>
        </div>
    </div>

    <template #footer>
      <div class="stat-item">
        <span class="stat-label">Средняя оценка</span>
        <span class="stat-value">{{ avgScore }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Встреч проведено</span>
        <span class="stat-value">{{ mentorship.meetings.length }}</span>
      </div>
    </template>
  </WidgetWrapper>
</template>

<script setup>
import { computed } from 'vue';
import WidgetWrapper from './WidgetWrapper.vue';
import { formatDate } from '../../utils/formatters';

const props = defineProps({
  mentorship: Object
});

const avgScore = computed(() => {
    if (props.mentorship.meetings.length === 0) return '—';
    const sum = props.mentorship.meetings.reduce((a, b) => a + b.score, 0);
    return (sum / props.mentorship.meetings.length).toFixed(1);
});

const formatDay = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};
</script>

<style scoped>
.icon-primary { color: var(--brand-primary); }

.mentor-card {
    display: flex;
    align-items: center;
    gap: 16px;
    background: var(--bg-main);
    padding: 16px;
    border-radius: 20px;
}

.mentor-img {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid white;
    box-shadow: var(--shadow-sm);
}

.mentor-info { display: flex; flex-direction: column; }
.m-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 2px; }
.m-name { font-size: 16px; font-weight: 800; color: var(--brand-navy); margin-bottom: 2px; }
.m-pos { font-size: 11px; font-weight: 600; color: var(--text-muted); }

.sub-title { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px; }

.meeting-item {
    display: flex;
    padding: 12px;
    border-radius: 16px;
    background: white;
    border: 1px solid var(--border-color);
    margin-bottom: 8px;
}

.meeting-item.upcoming { background: #FEF2F2; border-color: #FCA5A5; }

.m-date {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-right: 12px;
    border-right: 1px solid rgba(0,0,0,0.05);
    margin-right: 12px;
    min-width: 60px;
}

.m-day { font-size: 13px; font-weight: 800; color: var(--brand-navy); }
.m-time { font-size: 11px; font-weight: 600; color: var(--text-muted); }

.m-texts { display: flex; flex-direction: column; }
.m-title { font-size: 14px; font-weight: 700; color: var(--brand-navy); margin-bottom: 2px; }
.m-status { font-size: 11px; font-weight: 700; color: var(--brand-primary); text-transform: uppercase; }

.past-info { width: 100%; }
.past-head { display: flex; justify-content: space-between; align-items: start; margin-bottom: 6px; }
.past-date { font-size: 12px; font-weight: 700; color: var(--brand-navy); }
.past-score { display: flex; align-items: center; gap: 4px; color: #F59E0B; }
.score-val { font-size: 13px; font-weight: 800; }
.score-star { font-size: 14px; }
.past-comment { font-size: 12px; line-height: 1.5; color: var(--text-secondary); font-style: italic; margin: 0; }

.history-list { display: flex; flex-direction: column; gap: 8px; }

.empty-list { font-size: 12px; color: var(--text-muted); font-style: italic; padding: 12px; }

.stat-item { display: flex; flex-direction: column; }
.stat-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 2px; }
.stat-value { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); }

.mt-6 { margin-top: 24px; }
.mt-4 { margin-top: 16px; }
</style>
