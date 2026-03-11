<template>
  <div class="team-analytics">
    <div class="admin-topbar">
      <div>
        <h2 class="section-title">Аналитика команды</h2>
        <p class="section-sub">Обзор активности и успеваемости всех сотрудников</p>
      </div>
      <div class="filter-actions">
        <div class="filter-pill-selector">
          <button 
            v-for="s in scopes" 
            :key="s.id" 
            @click="scope = s.id"
            class="scope-btn"
            :class="{ active: scope === s.id }"
          >
            {{ s.label }}
          </button>
        </div>
        
        <select v-if="scope !== 'all'" v-model="scopeValue" class="filter-select ml-2">
            <option value="">{{ scope === 'object' ? 'Выберите объект' : 'Выберите отдел' }}</option>
            <option v-for="opt in (scope === 'object' ? objects : departments)" :key="opt" :value="opt">{{ opt }}</option>
        </select>

        <div class="period-selector-mini ml-4">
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
    </div>

    <!-- CHARTS GRID -->
    <div class="analytics-grid">
      <!-- 1. Activity Chart -->
      <section class="chart-card span-2">
        <div class="chart-header">
          <h3 class="chart-title">Активность команды</h3>
          <div class="chart-toggle">
            <button :class="{ active: activityView === 'all' }" @click="activityView = 'all'">Все сотрудники</button>
            <button :class="{ active: activityView === 'object' }" @click="activityView = 'object'">По объекту</button>
            <button :class="{ active: activityView === 'dept' }" @click="activityView = 'dept'">По отделу</button>
          </div>
        </div>
        <div class="chart-container-lg">
          <apexchart
            type="bar"
            height="100%"
            :options="activityOptions"
            :series="activitySeries"
          />
        </div>
        <div class="chart-footer-stats">
          <div class="footer-stat">
            <span class="label">Среднее активных в день:</span>
            <span class="value">{{ activityStats.avg }} чел.</span>
          </div>
          <div class="footer-stat">
            <span class="label">Пик активности:</span>
            <span class="value">{{ activityStats.peak }}</span>
          </div>
          <div class="footer-stat">
            <span class="label">Минимум:</span>
            <span class="value">{{ activityStats.lowest }}</span>
          </div>
        </div>
      </section>

      <!-- 2. Learning Progress -->
      <section class="chart-card">
        <h3 class="chart-title">Прогресс обучения</h3>
        <div class="chart-container">
          <apexchart
            type="line"
            height="100%"
            :options="progressOptions"
            :series="progressSeries"
          />
        </div>
        <div class="stats-mini-grid mt-4">
            <div class="stat-box">
                <span class="stat-label">Курсов завершено</span>
                <span class="stat-value">{{ learningStats.completedCourses }}</span>
            </div>
            <div class="stat-box">
                <span class="stat-label">Материалов изучено</span>
                <span class="stat-value">{{ learningStats.materialsViewed }}</span>
            </div>
            <div class="stat-box">
                <span class="stat-label">% завершения</span>
                <span class="stat-value accent">{{ learningStats.completionRate }}%</span>
            </div>
            <div class="stat-box">
                <span class="stat-label">Средний балл</span>
                <span class="stat-value score">{{ learningStats.avgScore }}</span>
            </div>
        </div>
      </section>

      <!-- 3. Course Popularity -->
      <section class="chart-card">
        <div class="chart-header">
          <h3 class="chart-title">Популярность курсов</h3>
          <button class="sort-toggle" @click="sortPopularity = !sortPopularity" :title="sortPopularity ? 'По убыванию' : 'По возрастанию'">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 5L6 9l5 4M18 5l5 4.5-5 4.5M6 19h12"/></svg>
          </button>
        </div>
        <div class="chart-container">
          <apexchart
            type="bar"
            height="100%"
            :options="popularityOptions"
            :series="popularitySeries"
          />
        </div>
        <div class="callout-group">
            <div class="callout-card positive">
                <span class="callout-label">Самый популярный:</span>
                <span class="callout-text">{{ sortedPopularity[0]?.title }} ({{ sortedPopularity[0]?.rate }}%)</span>
            </div>
            <div class="callout-card critical">
                <span class="callout-label">Требует внимания:</span>
                <span class="callout-text">{{ sortedPopularity[sortedPopularity.length - 1]?.title }} ({{ sortedPopularity[sortedPopularity.length - 1]?.rate }}%)</span>
            </div>
        </div>
      </section>

      <!-- 4. Quiz Scores -->
      <section class="chart-card span-2">
        <h3 class="chart-title">Результаты тестов по курсам</h3>
        <div class="chart-container-lg">
          <apexchart
            type="bar"
            height="100%"
            :options="quizOptions"
            :series="quizSeries"
          />
        </div>
      </section>
    </div>

    <!-- DETAILS LIST -->
    <div class="panel-box mt-8">
      <div class="collapsible-header" @click="showDetails = !showDetails">
          <h3 class="panel-title mb-0">Детализация по сотрудникам</h3>
          <div class="header-right">
              <div v-if="showDetails" class="filter-search-mini" @click.stop>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input v-model="empSearch" placeholder="Поиск по имени..." @click.stop />
              </div>
              <svg :class="{ rotated: showDetails }" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
      </div>
      
      <transition name="slide-down">
        <div v-show="showDetails" class="details-body mt-6">
          <div class="details-table">
            <div class="details-head">
                <span>Сотрудник</span>
                <span>Должность</span>
                <span>Курсы</span>
                <span>Балл</span>
                <span>Активен</span>
                <span></span>
            </div>
            <div v-for="emp in filteredEmployees" :key="emp.id" class="details-row">
                <div class="emp-cell">
                    <div class="emp-avatar-sm">{{ emp.name.charAt(0) }}</div>
                    <span class="emp-name">{{ emp.name }}</span>
                </div>
                <span class="emp-pos">{{ emp.pos }}</span>
                <span class="emp-stat"><b>{{ emp.courses }}</b></span>
                <span class="emp-stat"><b>{{ emp.score }}%</b></span>
                <div class="emp-status-dot" :class="{ active: emp.active }"></div>
                <div class="details-actions">
                    <button class="btn-outline-sm" @click="$emit('open-profile', emp.id)">Открыть профиль</button>
                </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useTeamAnalytics } from '../../hooks/admin/useTeamAnalytics';

const emit = defineEmits(['open-profile']);

const period = ref('month');
const scope = ref('all');
const scopeValue = ref('');
const activityView = ref('all');
const sortPopularity = ref(true);
const showDetails = ref(true);
const empSearch = ref('');

const scopes = [
  { id: 'all', label: 'Все сотрудники' },
  { id: 'object', label: 'По объекту' },
  { id: 'dept', label: 'По отделу' }
];

const periods = [
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'year', label: 'Год' },
  { id: 'all', label: 'Всё время' }
];

const objects = ['Dushanbe HQ', 'Khujand Branch', 'Bokhtar Center', 'Kulob Office'];
const departments = ['Sales', 'HR', 'IT', 'Operations', 'Finance'];

const { 
  activityData, activityStats, learningStats, 
  coursePopularity, quizScores, employeeDetails 
} = useTeamAnalytics(period, scope, scopeValue);

// ACTIVITY CHART
const activityOptions = computed(() => ({
    chart: { type: 'bar', stacked: true, toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 6, columnWidth: '50%' } },
    xaxis: { categories: activityData.value.map(d => d.date), labels: { show: period.value !== 'year' } },
    yaxis: { title: { text: 'Сотрудников онлайн' } },
    colors: ['#E30613', '#F1F5F9'],
    dataLabels: { enabled: false },
    grid: { show: false }
}));

const activitySeries = computed(() => [
    { name: 'Активных', data: activityData.value.map(d => d.active) },
    { name: 'Всего', data: activityData.value.map(d => d.total - d.active) }
]);

// LEARNING PROGRESS
const progressOptions = {
    chart: { type: 'line', toolbar: { show: false } },
    stroke: { curve: 'smooth', width: 4 },
    xaxis: { labels: { show: false } },
    colors: ['#E30613'],
    dataLabels: { enabled: false },
    grid: { strokeDashArray: 4 }
};
const progressSeries = computed(() => [{ name: 'Прогресс', data: [10, 25, 30, 45, 60, 80, 85, 92, 110, 142] }]);

// POPULARITY
const sortedPopularity = computed(() => {
    let list = [...coursePopularity.value];
    list.sort((a,b) => sortPopularity.value ? b.rate - a.rate : a.rate - b.rate);
    return list;
});

const popularityOptions = computed(() => ({
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { horizontal: true, borderRadius: 10, barHeight: '60%', distributed: true } },
    xaxis: { max: 100, labels: { show: false } },
    dataLabels: { enabled: true, formatter: v => v + '%' },
    colors: sortedPopularity.value.map(c => c.rate >= 80 ? '#10B981' : c.rate >= 40 ? '#F59E0B' : '#E30613'),
    legend: { show: false }
}));

const popularitySeries = computed(() => [{
    name: '% сотрудников',
    data: sortedPopularity.value.map(c => ({ x: c.title, y: c.rate }))
}]);

// QUIZ SCORES
const quizOptions = computed(() => ({
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 8, columnWidth: '60%', distributed: true } },
    colors: quizScores.value.map(q => q.score >= 80 ? '#10B981' : q.score >= 50 ? '#F59E0B' : '#E30613'),
    xaxis: { categories: quizScores.value.map(q => q.title), labels: { show: false } },
    yaxis: { max: 100 },
    tooltip: { 
        y: { formatter: (val, { seriesIndex, dataPointIndex }) => {
            const q = quizScores.value[dataPointIndex];
            return `Ср. балл: ${val}% (${q.attempts} попыток)`;
        }}
    },
    legend: { show: false }
}));
const quizSeries = computed(() => [{ name: 'Средний балл', data: quizScores.value.map(q => q.score) }]);

// EMPLOYEES
const filteredEmployees = computed(() => {
    if (!empSearch.value) return employeeDetails.value;
    const q = empSearch.value.toLowerCase();
    return employeeDetails.value.filter(e => e.name.toLowerCase().includes(q));
});
</script>

<style scoped>
.analytics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.chart-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: 24px; padding: 24px; box-shadow: var(--shadow-sm); }
.span-2 { grid-column: span 2; }

.chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.chart-title { font-family: var(--font-heading); font-size: 18px; font-weight: 800; color: var(--brand-navy); margin: 0; }

.chart-toggle { background: var(--bg-main); padding: 4px; border-radius: 12px; display: flex; gap: 4px; }
.chart-toggle button { border: none; background: transparent; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.chart-toggle button.active { background: white; color: var(--brand-primary); box-shadow: var(--shadow-sm); }

.chart-container-lg { height: 320px; }
.chart-container { height: 260px; }

.chart-footer-stats { display: flex; gap: 32px; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border-color); }
.footer-stat .label { font-size: 12px; color: var(--text-muted); font-weight: 600; margin-right: 8px; }
.footer-stat .value { font-size: 14px; font-weight: 800; color: var(--brand-navy); }

.stats-mini-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.stat-box { background: var(--bg-main); padding: 12px; border-radius: 16px; display: flex; flex-direction: column; }
.stat-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; }
.stat-value { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); }
.stat-value.accent { color: var(--brand-primary); }
.stat-value.score { color: #10B981; }

.sort-toggle { border: 1.5px solid var(--border-color); background: transparent; width: 32px; height: 32px; border-radius: 8px; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.sort-toggle:hover { border-color: var(--brand-primary); color: var(--brand-primary); }

.callout-group { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
.callout-card { padding: 12px 16px; border-radius: 14px; display: flex; flex-direction: column; gap: 2px; }
.callout-card.positive { background: #ECFDF5; border: 1px solid rgba(16, 185, 129, 0.2); }
.callout-card.critical { background: #FEF2F2; border: 1px solid rgba(227, 6, 19, 0.2); }
.callout-label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); }
.callout-text { font-size: 13px; font-weight: 700; color: var(--brand-navy); }

/* FILTERS */
.filter-actions { display: flex; align-items: center; }
.filter-pill-selector { background: var(--bg-main); padding: 4px; border-radius: 12px; display: flex; gap: 4px; }
.scope-btn { border: none; background: transparent; padding: 8px 16px; border-radius: 10px; font-size: 13px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.scope-btn.active { background: white; color: var(--brand-primary); box-shadow: var(--shadow-sm); }

.period-selector-mini { display: flex; background: var(--bg-main); padding: 4px; border-radius: 12px; gap: 2px; }
.period-btn { border: none; background: transparent; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.period-btn.active { background: white; color: var(--brand-primary); box-shadow: var(--shadow-sm); }

/* DETAILS */
.collapsible-header { display: flex; justify-content: space-between; align-items: center; cursor: pointer; }
.header-right { display: flex; align-items: center; gap: 16px; }
.filter-search-mini { display: flex; align-items: center; gap: 8px; background: var(--bg-main); border: 1px solid var(--border-color); padding: 0 12px; height: 36px; border-radius: 10px; color: var(--text-muted); }
.filter-search-mini input { border: none; background: transparent; font-size: 13px; font-weight: 600; color: var(--brand-navy); width: 150px; }
.filter-search-mini input:focus { outline: none; }
.collapsible-header svg { transition: transform 0.3s; color: var(--text-muted); }
.collapsible-header svg.rotated { transform: rotate(180deg); }

.details-table { width: 100%; display: flex; flex-direction: column; }
.details-head { display: grid; grid-template-columns: 2fr 1.5fr 80px 80px 80px 1.5fr; padding: 12px 16px; background: var(--bg-main); border-radius: 12px; margin-bottom: 8px; font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); }
.details-row { display: grid; grid-template-columns: 2fr 1.5fr 80px 80px 80px 1.5fr; padding: 12px 16px; border-bottom: 1px solid var(--bg-main); align-items: center; transition: background 0.2s; }
.details-row:hover { background: var(--bg-main); }
.details-row:last-child { border-bottom: none; }

.emp-cell { display: flex; align-items: center; gap: 12px; }
.emp-avatar-sm { width: 32px; height: 32px; border-radius: 50%; background: var(--brand-primary-light); color: var(--brand-primary); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; }
.emp-name { font-size: 14px; font-weight: 700; color: var(--brand-navy); }
.emp-pos { font-size: 13px; color: var(--text-muted); font-weight: 600; }
.emp-stat { font-size: 14px; text-align: center; color: var(--brand-navy); }
.emp-status-dot { width: 8px; height: 8px; border-radius: 50%; background: #CBD5E1; justify-self: center; }
.emp-status-dot.active { background: #10B981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.4); }

.details-actions { display: flex; justify-content: flex-end; }
.btn-outline-sm { background: transparent; border: 1.5px solid var(--border-color); color: var(--text-secondary); border-radius: 10px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
.btn-outline-sm:hover { border-color: var(--brand-primary); color: var(--brand-primary); }

.ml-2 { margin-left: 8px; }
.ml-4 { margin-left: 16px; }
.mt-6 { margin-top: 24px; }
.mb-0 { margin-bottom: 0 !important; }
</style>
