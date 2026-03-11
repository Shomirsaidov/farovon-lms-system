<template>
  <WidgetWrapper title="Время на обучение">
    <template #icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-primary"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
    </template>

    <div class="chart-container">
      <apexchart
        type="area"
        width="100%"
        height="100%"
        :options="chartOptions"
        :series="chartSeries"
      />
    </div>

    <template #footer>
      <div class="stat-item">
        <span class="stat-label">Всего за период</span>
        <span class="stat-value">{{ formatDuration(totalSeconds) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Среднее в день</span>
        <span class="stat-value">{{ formatDuration(dailyAvgSeconds) }}</span>
      </div>
    </template>
  </WidgetWrapper>
</template>

<script setup>
import { computed } from 'vue';
import WidgetWrapper from './WidgetWrapper.vue';
import { formatDuration } from '../../utils/formatters';

const props = defineProps({
  timeData: Array,
  totalSeconds: Number,
  dailyAvgSeconds: Number,
});

const chartOptions = computed(() => ({
    chart: { toolbar: { show: false }, zoom: { enabled: false }, sparkline: { enabled: false } },
    xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { labels: { style: { colors: '#94A3B8', fontWeight: 600 }, formatter: v => `${Math.floor(v/60)}м` } },
    colors: ['#E30613'],
    stroke: { curve: 'smooth', width: 3 },
    fill: { 
        type: 'gradient', 
        gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [20, 100] } 
    },
    dataLabels: { enabled: false },
    tooltip: { enabled: true, theme: 'dark' },
    grid: { show: false }
}));

const chartSeries = computed(() => [{
    name: 'Минуты',
    data: props.timeData.map(d => Math.floor(d.duration / 60))
}]);
</script>

<style scoped>
.icon-primary { color: var(--brand-primary); }

.chart-container {
    height: 192px;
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
</style>
