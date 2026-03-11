<template>
  <div class="course-library">

    <!-- Search -->
    <div class="search-wrap mb-8">
      <div class="search-input-box">
        <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input type="text" v-model="search" placeholder="Что изучим сегодня?" />
      </div>
    </div>

    <!-- RECENT COURSES -->
    <section v-if="filtered(recentCourses).length" class="mb-10">
      <div class="section-head mb-5">
        <h2 class="section-title">Новые курсы</h2>
      </div>
      <div class="h-scroll">
        <div v-for="(course, index) in filtered(recentCourses)" :key="course.id" class="course-card card" @click="$router.push(`/dashboard/course/${course.id}`)">
          <div class="course-thumb">
            <img :src="course.cover_url || getThumb(course.id)" :alt="course.title" loading="lazy">
            <span class="course-category-badge" v-if="course.category">{{ course.category }}</span>
          </div>
          <div class="course-body">
            <h3 class="course-title">{{ course.title }}</h3>
            <div class="course-meta">
              <span class="meta-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>{{ course.lesson_count || 0 }} уроков</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Continue Learning -->
    <section v-if="resumeCourse" class="mb-10">
      <h2 class="section-title mb-5">Продолжить</h2>
      <div class="continue-card card" @click="$router.push(`/dashboard/course/${resumeCourse.course_id}`)" style="cursor:pointer">
        <div class="continue-progress">
          <svg width="52" height="52" class="progress-ring" viewBox="0 0 52 52">
            <circle class="ring-bg" cx="26" cy="26" r="22" fill="none" stroke-width="4"/>
            <circle class="ring-fill" cx="26" cy="26" r="22" fill="none" stroke-width="4"
              :stroke-dasharray="`${138 * (resumeCourse.progress_percent / 100)} 138`"
              stroke-dashoffset="0"
              stroke-linecap="round"
              transform="rotate(-90 26 26)"
            />
          </svg>
          <span class="ring-pct">{{ resumeCourse.progress_percent }}%</span>
        </div>

        <div class="continue-info">
          <p class="continue-title">{{ resumeCourse.title }}</p>
          <p class="continue-sub" v-if="resumeCourse.remaining_minutes > 0">Осталось ~{{ resumeCourse.remaining_minutes }} минут</p>
          <p class="continue-sub" v-else>Завершено</p>
        </div>

        <button class="play-btn" aria-label="Продолжить урок">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
        </button>
      </div>
    </section>

    <!-- MANDATORY -->
    <section v-if="filtered(mandatoryCourses).length" class="mb-10">
      <div class="section-head mb-5">
        <h2 class="section-title">Обязательное</h2>
      </div>
      <div class="h-scroll">
        <div v-for="(course, index) in filtered(mandatoryCourses)" :key="course.id" class="course-card card" @click="$router.push(`/dashboard/course/${course.id}`)">
          <div class="course-thumb">
            <img :src="course.cover_url || getThumb(course.id)" :alt="course.title" loading="lazy">
            <span class="course-category-badge mandatory-tag" v-if="course.category">{{ course.category }}</span>
          </div>
          <div class="course-body">
            <h3 class="course-title">{{ course.title }}</h3>
            <div class="course-meta">
              <span class="meta-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>{{ course.lesson_count || 0 }} уроков</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- RECOMMENDED -->
    <section v-if="filtered(recommendedCourses).length" class="mb-10">
      <div class="section-head mb-5">
        <h2 class="section-title">Рекомендуемое</h2>
      </div>
      <div class="h-scroll">
        <div v-for="(course, index) in filtered(recommendedCourses)" :key="course.id" class="course-card card" @click="$router.push(`/dashboard/course/${course.id}`)">
          <div class="course-thumb">
            <img :src="course.cover_url || getThumb(course.id)" :alt="course.title" loading="lazy">
            <span class="course-category-badge recommended-tag" v-if="course.category">{{ course.category }}</span>
          </div>
          <div class="course-body">
            <h3 class="course-title">{{ course.title }}</h3>
            <div class="course-meta">
              <span class="meta-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>{{ course.lesson_count || 0 }} уроков</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- UNGROUPED -->
    <section v-if="filtered(otherCourses).length" class="mb-10">
      <div class="section-head mb-5">
        <h2 class="section-title">Все курсы</h2>
      </div>
      <div class="h-scroll">
        <div v-for="(course, index) in filtered(otherCourses)" :key="course.id" class="course-card card" @click="$router.push(`/dashboard/course/${course.id}`)">
          <div class="course-thumb">
            <img :src="course.cover_url || getThumb(course.id)" :alt="course.title" loading="lazy">
            <span class="course-category-badge" v-if="course.category">{{ course.category }}</span>
          </div>
          <div class="course-body">
            <h3 class="course-title">{{ course.title }}</h3>
            <div class="course-meta">
              <span class="meta-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>{{ course.lesson_count || 0 }} уроков</span>
            </div>
          </div>
        </div>
      </div>
    </section>
    
    <div v-if="courses.length && !filtered(courses).length" class="no-results">
        По вашему запросу ничего не найдено.
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../../store';

const router = useRouter();
const courses = ref([]);
const search = ref('');
const resumeCourse = ref(null);

onMounted(async () => {
  try {
    const res = await fetch(`http://${window.location.hostname}:5001/api/courses`);
    courses.value = await res.json();
    
    if (store.user && store.user.id) {
        const rRes = await fetch(`http://${window.location.hostname}:5001/api/users/${store.user.id}/resume_course`);
        if (rRes.ok) {
            const data = await rRes.json();
            if (data && data.course_id && data.progress_percent < 100) {
                resumeCourse.value = data;
            }
        }
    }
  } catch (e) {
    console.error('Failed to load courses', e);
  }
});

const recentCourses = computed(() => courses.value.slice(0, 6));

const mandatoryCourses = computed(() => {
    return courses.value.filter(c => c.category && c.category.toLowerCase() === 'обязательное');
});

const recommendedCourses = computed(() => {
    return courses.value.filter(c => c.category && c.category.toLowerCase() === 'рекомендуемое');
});

const otherCourses = computed(() => {
    return courses.value.filter(c => !c.category || (c.category.toLowerCase() !== 'обязательное' && c.category.toLowerCase() !== 'рекомендуемое'));
});

const filtered = (list) => {
  if (!search.value.trim()) return list;
  const q = search.value.toLowerCase();
  return list.filter(c =>
    c.title?.toLowerCase().includes(q) || c.category?.toLowerCase().includes(q)
  );
};

const thumbs = [
  'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=600&auto=format',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=600&auto=format',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=600&auto=format',
];
const getThumb = (i) => thumbs[i % thumbs.length];
</script>

<style scoped>
.course-library { padding-top: 8px; }

/* Search */
.search-input-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--surface);
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0 16px;
  height: 52px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input-box:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 4px rgba(227, 6, 19, 0.1);
}

.search-icon { color: var(--text-muted); flex-shrink: 0; }

.search-input-box input {
  border: none;
  height: 100%;
  background: transparent;
  font-size: 16px;
  color: var(--text-primary);
  box-shadow: none;
}

/* Section header */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--brand-navy);
}

.see-all-btn {
  background: none;
  border: none;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 700;
  color: var(--brand-primary);
  cursor: pointer;
  padding: 4px 0;
}

/* Horizontal scroll */
.h-scroll {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 4px 2px 20px;
  scrollbar-width: none;
}

.h-scroll::-webkit-scrollbar { display: none; }

.course-card {
  flex: 0 0 260px;
  scroll-snap-align: center;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.course-thumb {
  height: 160px;
  position: relative;
  overflow: hidden;
}

.course-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-category-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: white;
  border-radius: var(--radius-sm);
  padding: 4px 10px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--brand-primary);
  box-shadow: var(--shadow-sm);
}

.course-category-badge.mandatory-tag {
  background: #FEF2F2;
  color: #DC2626;
  border: 1px solid #FECACA;
}

.course-category-badge.recommended-tag {
  background: #F0FDF4;
  color: #16A34A;
  border: 1px solid #BBF7D0;
}

.course-body {
  padding: 16px;
}

.course-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--brand-navy);
  line-height: 1.4;
  margin-bottom: 10px;
}

.course-meta {
  display: flex;
  gap: 12px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
}

.no-results {
  padding: 32px;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 500;
}

/* Continue card */
.continue-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.continue-progress {
  position: relative;
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-bg { stroke: var(--border-color); }
.ring-fill { stroke: var(--brand-primary); }

.ring-pct {
  position: absolute;
  font-size: 11px;
  font-weight: 800;
  color: var(--brand-primary);
}

.continue-info { flex: 1; }

.continue-title {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  color: var(--brand-navy);
  margin-bottom: 2px;
}

.continue-sub {
  font-size: 13px;
  color: var(--text-muted);
  font-weight: 500;
}

.play-btn {
  width: 44px;
  height: 44px;
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.2s ease;
}

.play-btn:hover { background: var(--brand-primary-dark); }
</style>
