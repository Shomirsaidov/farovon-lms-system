<template>
  <WidgetWrapper title="Активность">
    <template #icon>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
    </template>

    <div class="activity-container">
      <template v-if="period === 'week'">
        <apexchart
          type="bar"
          width="100%"
          height="100%"
          :options="chartOptions"
          :series="chartSeries"
        />
      </template>
      <template v-else>
        <!-- HEATMAP -->
        <div class="heatmap-scroll">
          <div class="heatmap-grid">
              <div 
                v-for="day in activity" 
                :key="day.date"
                class="heatmap-cell"
                :style="{ backgroundColor: getColor(day.score) }"
                :title="`${day.date}: ${day.score} pts`"
              ></div>
          </div>
        </div>
      </template>
    </div>

    <template #footer>
      <div class="stat-item">
        <span class="stat-label">Дней активности</span>
        <span class="stat-value">{{ activeDays }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Текущая серия 🔥</span>
        <span class="stat-value">{{ currentStreak }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Лучшая серия</span>
        <span class="stat-value">{{ bestStreak }}</span>
      </div>
    </template>
  </WidgetWrapper>
</template>

<script setup>
import { computed } from 'vue';
import WidgetWrapper from './WidgetWrapper.vue';

const props = defineProps({
  activity: Array,
  activeDays: Number,
  currentStreak: Number,
  bestStreak: Number,
  period: String,
});

const getColor = (score) => {
    if (score === 0) return '#F1F5F9';
    if (score <= 5) return '#FEF2F2';
    if (score <= 15) return '#FCA5A5';
    return '#E30613';
};

const chartOptions = computed(() => ({
    chart: { id: 'activity-bar', toolbar: { show: false }, zoom: { enabled: false } },
    xaxis: { 
        categories: props.activity.map(a => new Date(a.date).toLocaleDateString('ru-RU', { weekday: 'short' })),
        labels: { style: { colors: '#94A3B8', fontWeight: 600 } }
    },
    yaxis: { show: false },
    plotOptions: { 
        bar: { 
            borderRadius: 6,
            columnWidth: '60%',
            distributed: true 
        } 
    },
    colors: props.activity.map(a => getColor(a.score)),
    dataLabels: { enabled: false },
    tooltip: { enabled: true, theme: 'dark' },
    grid: { show: false }
}));

const chartSeries = computed(() => [{
    name: 'Активность',
    data: props.activity.map(a => a.score)
}]);
</script>

<style scoped>
.icon-primary {
  color: var(--brand-primary);
}

.activity-container {
  height: 192px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: var(--space-4) 0;
}

.heatmap-scroll {
  width: 100%;
  overflow-x: auto;
  padding-bottom: var(--space-4);
}

.heatmap-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
  padding: 0 var(--space-2);
}

.heatmap-cell {
  width: 14px;
  height: 14px;
  border-radius: 2px;
  flex-shrink: 0;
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

@media (min-width: 768px) {
  .heatmap-cell {
    width: 16px;
    height: 16px;
  }
  .heatmap-grid {
    gap: 8px;
  }
}
</style>
