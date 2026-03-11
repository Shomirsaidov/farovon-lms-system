<template>
  <WidgetWrapper title="Обучение и контент">
    <template #icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
    </template>

    <template #header-right>
      <div class="filter-group">
        <button 
          v-for="f in filters" 
          :key="f.id"
          @click="toggleFilter(f.id)"
          class="filter-pill"
          :class="{ active: activeFilters.includes(f.id) }"
        >
          {{ f.label }}
        </button>
      </div>
    </template>

    <div class="chart-container">
      <apexchart
        type="line"
        width="100%"
        height="100%"
        :options="chartOptions"
        :series="chartSeries"
      />
    </div>

    <template #footer>
      <div class="stat-item">
        <span class="stat-label">Курсов пройдено</span>
        <span class="stat-value">{{ stats.courses }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Материалов изучено</span>
        <span class="stat-value">{{ stats.materials }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">За текущий период</span>
        <span class="stat-value period-accent">+{{ stats.periodCompleted }}</span>
      </div>
    </template>
  </WidgetWrapper>
</template>

<script setup>
import { ref, computed } from 'vue';
import WidgetWrapper from './WidgetWrapper.vue';

const props = defineProps({
  stats: Object,
  activityData: Array,
});

const filters = [
  { id: 'courses', label: 'Завершено курсов' },
  { id: 'materials', label: 'Просмотрено материалов' }
];

const activeFilters = ref(['courses', 'materials']);

const toggleFilter = (id) => {
    if (activeFilters.value.includes(id)) {
        if (activeFilters.value.length === 1) return;
        activeFilters.value = activeFilters.value.filter(f => f !== id);
    } else {
        activeFilters.value.push(id);
    }
};

const chartOptions = computed(() => ({
    chart: { 
        id: 'progress-line', toolbar: { show: false }, zoom: { enabled: false } ,
        background: 'transparent'
    },
    xaxis: { 
        labels: { show: false },
        axisBorder: { show: false }, axisTicks: { show: false }
    },
    yaxis: { labels: { style: { colors: '#94A3B8', fontWeight: 600 } } },
    colors: ['#E30613', '#0F172A'],
    stroke: { curve: 'smooth', width: 4 },
    dataLabels: { enabled: false },
    tooltip: { enabled: true, theme: 'dark' },
    grid: { borderColor: '#E2E8F0', strokeDashArray: 4 },
    markers: { size: 0, hover: { size: 6 } }
}));

const chartSeries = computed(() => {
    const series = [];
    if (activeFilters.value.includes('courses')) {
        series.push({
            name: 'Курсы',
            data: props.activityData.map((a, i) => Math.floor(a.score / 4) + i % 3)
        });
    }
    if (activeFilters.value.includes('materials')) {
        series.push({
            name: 'Материалы',
            data: props.activityData.map((a, i) => Math.floor(a.score / 2) + i % 5)
        });
    }
    return series;
});
</script>

<style scoped>
.icon-primary { color: var(--brand-primary); }

.filter-group {
    display: flex;
    gap: 8px;
}

.filter-pill {
    padding: 6px 16px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border: 1px solid var(--border-color);
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-pill:hover {
    border-color: var(--brand-primary);
    color: var(--brand-primary);
}

.filter-pill.active {
    background: var(--brand-primary);
    border-color: var(--brand-primary);
    color: white;
    box-shadow: var(--shadow-red);
}

.chart-container {
    height: 224px;
}

.stat-item {
    display: flex;
    flex-direction: column;
}

.stat-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 2px;
}

.stat-value {
    font-family: var(--font-heading);
    font-size: 20px;
    font-weight: 800;
    color: var(--brand-navy);
}

.period-accent {
    color: var(--brand-primary);
}
</style>
