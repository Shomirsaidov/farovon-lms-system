<template>
  <div class="analytics-view">
    <!-- STICKY HEADER -->
    <header class="analytics-header">
      <div class="container header-inner">
        <div class="title-section">
          <button @click="$router.push('/dashboard/profile')" class="back-btn">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div class="texts">
            <h1 class="page-title">Моя аналитика</h1>
            <p class="page-subtitle">Активность и личный прогресс</p>
          </div>
        </div>

        <!-- PERIOD SELECTOR -->
        <div class="period-selector">
          <button 
            v-for="p in periods" 
            :key="p.id"
            @click="period = p.id"
            class="period-btn"
            :class="{ active: period === p.id }"
          >
            {{ p.label }}
          </button>
        </div>
      </div>
    </header>

    <!-- CONTENT -->
    <div class="container analytics-content">
      <div class="widgets-grid">
        <ActivityWidget 
            :activity="activity"
            :active-days="activeDaysCount"
            :current-streak="currentStreak"
            :best-streak="bestStreak"
            :period="period"
        />

        <ProgressWidget 
            :stats="progressStats"
            :activity-data="activity"
        />

        <TimeSpentWidget 
            :time-data="timeEntries"
            :total-seconds="totalTimeSeconds"
            :daily-avg-seconds="dailyAverageSeconds"
        />

        <QuizWidget 
            :quizzes="quizzes"
            :stats="quizStats"
        />

        <MentorshipWidget 
            :mentorship="mentorship"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAnalytics } from '../hooks/useAnalytics';

import ActivityWidget from '../components/analytics/ActivityWidget.vue';
import ProgressWidget from '../components/analytics/ProgressWidget.vue';
import TimeSpentWidget from '../components/analytics/TimeSpentWidget.vue';
import QuizWidget from '../components/analytics/QuizWidget.vue';
import MentorshipWidget from '../components/analytics/MentorshipWidget.vue';

const period = ref('month');
const periods = [
    { id: 'week', label: 'Неделя' },
    { id: 'month', label: 'Месяц' },
    { id: 'year', label: 'Год' },
    { id: 'all', label: 'Всё время' }
];

const { 
  activity, activeDaysCount, currentStreak, bestStreak,
  quizzes, quizStats,
  timeEntries, totalTimeSeconds, dailyAverageSeconds,
  progressStats, mentorship
} = useAnalytics(period);
</script>

<style scoped>
.analytics-view {
  min-height: 100vh;
  background: var(--bg-main);
  padding-bottom: 80px;
}

.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.analytics-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-color);
  padding: 16px 0;
}

.header-inner {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--brand-navy);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.back-btn:hover { background: var(--brand-primary-light); color: var(--brand-primary); }

.texts { display: flex; flex-direction: column; }
.page-title { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); margin: 0; }
.page-subtitle { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin: 0; }

.period-selector {
  background: var(--bg-main);
  padding: 6px;
  border-radius: 9999px;
  display: flex;
  gap: 4px;
  border: 1px solid rgba(0,0,0,0.05);
}

.period-btn {
  flex: 1;
  padding: 10px 16px;
  border: none;
  background: transparent;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.period-btn.active {
  background: white;
  color: var(--brand-primary);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.analytics-content { margin-top: 32px; }

.widgets-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 1024px) {
  .widgets-grid { grid-template-columns: 1fr 1fr; }
  .header-inner { flex-direction: row; justify-content: space-between; align-items: center; }
  .period-selector { width: auto; min-width: 400px; }
}
</style>
