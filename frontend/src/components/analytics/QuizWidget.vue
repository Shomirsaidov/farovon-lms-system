<template>
  <WidgetWrapper title="Тесты и знания">
    <template #icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-primary"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
    </template>

    <div class="chart-container">
      <apexchart
        type="bar"
        width="100%"
        height="100%"
        :options="chartOptions"
        :series="chartSeries"
      />
    </div>

    <div class="collapsible-section">
      <button @click="showHistory = !showHistory" class="collapse-btn">
        <span>История тестов ({{ quizzes.length }})</span>
        <svg :class="{ rotated: showHistory }" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
      </button>

      <div v-show="showHistory" class="history-list">
        <div v-for="q in quizzes" :key="q.id" class="history-item" :style="{ borderLeftColor: getScoreColor(q.score) }">
          <div class="history-info">
            <span class="history-course">{{ q.courseName }}</span>
            <span class="history-date text-muted">{{ formatDate(q.date) }}</span>
          </div>
          <div class="history-score" :style="{ color: getScoreColor(q.score) }">
            {{ q.score }}%
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="stat-item">
        <span class="stat-label">Средний балл</span>
        <span class="stat-value">{{ Math.round(stats.avg) }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Лучший</span>
        <span class="stat-value best-score">{{ stats.best }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Худший</span>
        <span class="stat-value worst-score">{{ stats.worst }}%</span>
      </div>
    </template>
  </WidgetWrapper>
</template>

<script setup>
import { ref, computed } from 'vue';
import WidgetWrapper from './WidgetWrapper.vue';
import { formatDate } from '../../utils/formatters';

const props = defineProps({
  quizzes: Array,
  stats: Object,
});

const showHistory = ref(false);

const getScoreColor = (score) => {
    if (score >= 80) return '#10B981';
    if (score >= 50) return '#F59E0B';
    return '#E30613';
};

const chartOptions = computed(() => ({
    chart: { toolbar: { show: false } },
    xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { max: 100, min: 0, labels: { style: { colors: '#94A3B8', fontWeight: 600 } } },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '60%', distributed: true } },
    colors: props.quizzes.map(q => getScoreColor(q.score)),
    dataLabels: { enabled: false },
    tooltip: { enabled: true, theme: 'dark' },
    grid: { show: false }
}));

const chartSeries = computed(() => [{
    name: 'Результат',
    data: props.quizzes.map(q => q.score)
}]);
</script>

<style scoped>
.icon-primary { color: var(--brand-primary); }

.chart-container { height: 192px; }

.collapsible-section {
    margin-top: var(--space-4);
    background: var(--bg-main);
    border-radius: var(--radius-lg);
    overflow: hidden;
}

.collapse-btn {
    width: 100%;
    padding: 12px 16px;
    border: none;
    background: transparent;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
    color: var(--brand-navy);
    cursor: pointer;
    transition: background 0.2s;
}

.collapse-btn:hover { background: rgba(0,0,0,0.02); }

.collapse-btn svg { transition: transform 0.3s; color: var(--text-muted); }
.collapse-btn svg.rotated { transform: rotate(180deg); }

.history-list {
    max-height: 240px;
    overflow-y: auto;
    padding: 8px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.history-item {
    background: white;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--border-color);
    border-left: 4px solid #F1F5F9;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.history-info { display: flex; flex-direction: column; gap: 2px; }
.history-course { font-size: 13px; font-weight: 700; color: var(--brand-navy); }
.history-date { font-size: 11px; font-weight: 600; }

.history-score { font-size: 14px; font-weight: 800; }

.stat-item { display: flex; flex-direction: column; }
.stat-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 2px; }
.stat-value { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); }

.best-score { color: #10B981; }
.worst-score { color: var(--brand-primary); }
</style>
