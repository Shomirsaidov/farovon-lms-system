<template>
  <div class="cd-page">

    <!-- Header -->
    <div class="cd-header">
      <div class="container cd-header-inner">
        <button class="back-btn" @click="$router.push('/dashboard')" aria-label="Назад">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <span class="header-label">Программа курса</span>
        <div style="width:40px"></div>
      </div>
    </div>

    <div class="container">

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <svg class="spin" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
      </div>

      <template v-else-if="course">
        <!-- Hero -->
        <div class="cd-hero card mb-6">
          <div class="cd-cover">
            <img :src="course.cover_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80'" :alt="course.title" />
            <div class="cd-cover-overlay"></div>
            <div v-if="course.category" class="cd-cat-badge">{{ course.category }}</div>
          </div>
          <div class="cd-hero-body">
            <h1 class="cd-title">{{ course.title }}</h1>
            <p class="cd-desc" v-if="course.description">{{ course.description }}</p>
            <div class="cd-meta-row">
              <div class="cd-meta-pill">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                {{ course.lessons?.length || 0 }} уроков
              </div>
              <div class="cd-meta-pill" v-if="totalMaterials > 0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                {{ totalMaterials }} материалов
              </div>
            </div>
          </div>
        </div>

        <!-- Lessons accordion -->
        <h2 class="cd-section-title mb-4">Программа курса</h2>

        <div v-if="!course.lessons?.length" class="cd-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--border-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <p>Уроки не добавлены</p>
        </div>

        <div class="lessons-list mb-8" v-else>
          <div
            v-for="(lesson, idx) in course.lessons"
            :key="lesson.id"
            class="lesson-item card"
            :class="{ open: openLesson === lesson.id }"
          >
            <!-- Lesson header (toggle) -->
            <div class="lesson-head" @click="toggleLesson(lesson.id)">
              <div class="lesson-num-badge">{{ idx + 1 }}</div>
              <div class="lesson-head-info" style="display:flex; flex-direction:column; align-items:flex-start;">
                <div style="display:flex; align-items:center; gap: 8px;">
                  <span class="lesson-head-title">{{ lesson.title }}</span>
                  <svg v-if="lesson.completed" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <span class="lesson-head-sub">{{ lesson.materials?.length || 0 }} материалов</span>
              </div>
              <div class="lesson-chevron" :class="{ rotated: openLesson === lesson.id }">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
            </div>

            <!-- Materials inside lesson -->
            <transition name="accordion">
              <div v-if="openLesson === lesson.id" class="lesson-body">
                <div v-if="!lesson.materials?.length" class="lesson-empty">Материалы не добавлены</div>
                <a
                  v-for="mat in lesson.materials"
                  :key="mat.id"
                  :href="mat.cdn_url || '#'"
                  :target="mat.cdn_url ? '_blank' : ''"
                  class="material-row"
                  :class="{ 'no-link': !mat.cdn_url }"
                >
                  <div class="mat-icon" :class="'mat-' + mat.type">
                    <!-- Video -->
                    <svg v-if="mat.type==='video'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                    <!-- Image -->
                    <svg v-else-if="mat.type==='image'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <!-- Link -->
                    <svg v-else-if="mat.type==='link'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    <!-- PDF / file -->
                    <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div class="mat-info">
                    <span class="mat-title">{{ mat.title }}</span>
                    <span class="mat-type-label">{{ typeLabel(mat.type) }}</span>
                  </div>
                  <div class="mat-arrow" v-if="mat.cdn_url">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </div>
                </a>

                <!-- Simple AI CTA Button -->
                <div class="mt-4">
                  <button class="btn-primary full-width" @click="$router.push(`/dashboard/lesson/${lesson.id}`)">
                    Пройти урок с ИИ
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                </div>

              </div>
            </transition>
          </div>
        </div>
      </template>

    </div>

    <div style="height: 100px;"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store } from '../store';

const route = useRoute();
const course = ref(null);
const loading = ref(true);
const openLesson = ref(null);

onMounted(async () => {
  try {
    const userId = store.user?.id || '';
    const res = await fetch(`http://${window.location.hostname}:5001/api/courses/${route.params.id}?userId=${userId}`);
    if (res.ok) {
      course.value = await res.json();
      
      // Auto-open first uncompleted lesson, or the last lesson if all completed
      if (course.value.lessons?.length) {
         const nextLesson = course.value.lessons.find(l => !l.completed);
         openLesson.value = nextLesson ? nextLesson.id : course.value.lessons[course.value.lessons.length - 1].id;
      }
    }
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
});

const totalMaterials = computed(() =>
  (course.value?.lessons || []).reduce((sum, l) => sum + (l.materials?.length || 0), 0)
);

const toggleLesson = (id) => { openLesson.value = openLesson.value === id ? null : id; };

const typeLabel = (type) => ({
  video: 'Видео', image: 'Изображение', pdf: 'PDF', presentation: 'Презентация',
  link: 'Ссылка', document: 'Документ', file: 'Файл',
}[type] || type);
</script>

<style scoped>
.cd-page { background: var(--bg-main); min-height: 100vh; }

/* Header */
.cd-header { position: sticky; top: 0; z-index: 50; background: rgba(244,244,244,0.88); backdrop-filter: blur(16px); border-bottom: 1px solid var(--border-color); }
.cd-header-inner { height: 60px; display: flex; align-items: center; justify-content: space-between; }
.back-btn { width: 40px; height: 40px; background: var(--surface); border: 1.5px solid var(--border-color); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
.back-btn:hover { border-color: var(--brand-primary); color: var(--brand-primary); }
.header-label { font-size: 15px; font-weight: 800; color: var(--brand-navy); letter-spacing: -0.01em; }

/* Loading */
.loading-state { display: flex; justify-content: center; padding: 80px 0; }

/* Hero */
.cd-hero { padding: 0; overflow: hidden; }
.cd-cover { position: relative; height: 220px; }
.cd-cover img { width: 100%; height: 100%; object-fit: cover; }
.cd-cover-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 40%, rgba(26,26,26,0.55) 100%); }
.cd-cat-badge { position: absolute; top: 16px; left: 16px; background: var(--brand-primary); color: white; padding: 5px 12px; border-radius: 8px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; }
.cd-hero-body { padding: 20px 20px 24px; }
.cd-title { font-family: var(--font-heading); font-size: 22px; font-weight: 800; color: var(--brand-navy); line-height: 1.2; margin-bottom: 8px; }
.cd-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px; }
.cd-meta-row { display: flex; gap: 10px; flex-wrap: wrap; }
.cd-meta-pill { display: flex; align-items: center; gap: 6px; padding: 6px 14px; background: var(--bg-main); border: 1.5px solid var(--border-color); border-radius: var(--radius-full); font-size: 13px; font-weight: 700; color: var(--text-secondary); }

/* Section title */
.cd-section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-secondary); padding-left: 4px; }

/* Empty */
.cd-empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 0; color: var(--text-muted); font-size: 14px; font-weight: 600; }

/* Lessons list */
.lessons-list { display: flex; flex-direction: column; gap: 10px; }

.lesson-item { padding: 0; overflow: hidden; cursor: pointer; transition: border-color 0.2s; }
.lesson-item.open { border-color: var(--brand-primary) !important; }

.lesson-head { display: flex; align-items: center; gap: 14px; padding: 18px 20px; transition: background 0.15s; }
.lesson-head:hover { background: var(--bg-main); }

.lesson-num-badge {
  width: 32px; height: 32px; border-radius: 10px;
  background: var(--brand-primary-light); color: var(--brand-primary);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-heading); font-size: 13px; font-weight: 800;
  flex-shrink: 0;
}
.lesson-item.open .lesson-num-badge { background: var(--brand-primary); color: white; }

.lesson-head-info { flex: 1; min-width: 0; }
.lesson-head-title { display: block; font-size: 15px; font-weight: 700; color: var(--brand-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; }
.lesson-head-sub { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.lesson-chevron { color: var(--border-color); transition: transform 0.25s ease; flex-shrink: 0; }
.lesson-chevron.rotated { transform: rotate(180deg); color: var(--brand-primary); }

/* Lesson body */
.lesson-body { border-top: 1px solid var(--border-color); background: var(--bg-main); padding: 8px 0; }
.lesson-empty { padding: 16px 20px; font-size: 13px; color: var(--text-muted); font-weight: 500; }

/* Material row */
.material-row {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 20px;
  text-decoration: none;
  transition: background 0.15s;
  cursor: pointer;
}
.material-row:hover { background: rgba(227,6,19,0.04); }
.material-row.no-link { cursor: default; }
.material-row + .material-row { border-top: 1px solid var(--border-color); }

.mat-icon {
  width: 36px; height: 36px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.mat-video       { background: rgba(124,58,237,0.1); color: #7C3AED; }
.mat-image       { background: rgba(21,128,61,0.1);  color: #15803D; }
.mat-pdf         { background: rgba(220,38,38,0.1);  color: #DC2626; }
.mat-presentation{ background: rgba(234,88,12,0.1);  color: #EA580C; }
.mat-link        { background: rgba(59,130,246,0.1); color: #3B82F6; }
.mat-file        { background: rgba(100,116,139,0.1);color: #64748B; }
.mat-document    { background: rgba(100,116,139,0.1);color: #64748B; }

.mat-info { flex: 1; min-width: 0; }
.mat-title { display: block; font-size: 14px; font-weight: 700; color: var(--brand-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; }
.mat-type-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.mat-arrow { color: var(--border-color); flex-shrink: 0; }
.material-row:hover .mat-arrow { color: var(--brand-primary); }

/* Accordion transition */
.accordion-enter-active { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); max-height: 1000px; }
.accordion-enter-from { opacity: 0; max-height: 0; }
.accordion-leave-active { transition: all 0.2s ease; }
.accordion-leave-to { opacity: 0; max-height: 0; }

@keyframes spin { to { transform: rotate(360deg); } }
.spin { animation: spin 0.8s linear infinite; }
.mb-4 { margin-bottom: 16px; }
.mb-6 { margin-bottom: 24px; }
.separator-dot { display: none; }

.mt-4 { margin: 16px 20px 24px; }

.btn-primary.full-width {
  width: 100%; height: 52px; display: flex; align-items: center; justify-content: center; gap: 8px;
  background: var(--brand-navy); color: white; border: none; border-radius: var(--radius-lg);
  font-weight: 800; font-size: 15px; cursor: pointer; transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15);
}
.btn-primary.full-width:hover { background: var(--brand-primary); transform: translateY(-2px); box-shadow: var(--shadow-red); }

@media (max-width: 480px) {
  .lesson-head-info .flex { flex-direction: column; align-items: flex-start; gap: 4px; }
}
</style>
