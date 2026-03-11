<template>
  <div class="profile-page">

    <!-- Nav Bar -->
    <header class="profile-nav">
      <div class="nav-inner">
        <button class="icon-btn" @click="$router.back()" aria-label="Назад">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <span class="nav-title">Профиль</span>
        <button class="icon-btn" aria-label="Меню">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
        </button>
      </div>
    </header>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="error-state">
      <div class="error-msg">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <h3>Профиль не найден</h3>
        <button class="btn-secondary" @click="$router.back()">Вернуться назад</button>
      </div>
    </div>

    <div v-else class="page-content">
      
      <!-- HERO: Vertical Stacking -->
      <section class="hero-card shadow-sm">
        <div class="hero-cover"></div>
        <div class="hero-body">
          <div class="avatar-giant">
            <img v-if="user.avatar_url" :src="user.avatar_url" class="avatar-img" />
            <span v-else>{{ user.full_name?.charAt(0) }}</span>
          </div>
          
          <h1 class="user-name">{{ user.full_name }}</h1>
          <p class="user-role">{{ user.position_title || user.registration_role || 'Сотрудник' }}</p>
          
          <div class="user-badges">
            <span class="badge" v-if="user.location_name">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {{ user.location_name }}
            </span>
            <span class="badge status-active">
              {{ user.status || 'В штате' }}
            </span>
          </div>

          <!-- Stats Row -->
          <div class="hero-stats">
            <div class="stat-unit">
              <span class="stat-num">{{ user.postCount || 0 }}</span>
              <span class="stat-label">Публикаций</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-unit">
              <span class="stat-num">{{ user.totalLikes || 0 }}</span>
              <span class="stat-label">Лайков</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-unit">
              <span class="stat-num color-coins" style="display: flex; align-items: center; justify-content: center; gap: 6px;">
                 <img src="../assets/coin.png" style="width: 36px; height: 36px; object-fit: contain;" alt="Farovon Coin" />
                 {{ user.coins || 0 }}
              </span>
              <span class="stat-label">Монет</span>
            </div>
          </div>
        </div>
      </section>

      <!-- STACKED CONTENT: Vertical on Mobile -->
      <div class="content-stack">
        
        <!-- Contact Block -->
        <section class="info-card">
          <h2 class="section-heading">Контактная информация</h2>
          <div class="contact-links">
            <a v-if="user.email" :href="'mailto:' + user.email" class="contact-item">
              <div class="ci-icon mail"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div>
              <div class="ci-text">
                <span class="ci-label">Email</span>
                <span class="ci-val">{{ user.email }}</span>
              </div>
            </a>
            <a v-if="user.phone" :href="'tel:' + user.phone" class="contact-item">
              <div class="ci-icon tel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.4 2 2 0 0 1 3.6.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 7.91a16 16 0 0 0 8.18 8.18l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
              <div class="ci-text">
                <span class="ci-label">Телефон</span>
                <span class="ci-val">{{ user.phone }}</span>
              </div>
            </a>
          </div>
        </section>

        <!-- Interests Block -->
        <section class="info-card" v-if="user.interests?.length">
          <h2 class="section-heading">Навыки и интересы</h2>
          <div class="tag-cloud">
            <span v-for="tag in user.interests" :key="tag.id" class="tag-pill">
              {{ tag.name }}
            </span>
          </div>
        </section>

        <!-- Learning Activity -->
        <section class="info-card">
          <h2 class="section-heading">Обучение</h2>
          <div class="activity-row">
            <div class="progress-info">
              <span class="p-title">Прогресс обучения</span>
              <span class="p-percent">68%</span>
            </div>
            <div class="progress-bar">
              <div class="pb-fill" style="width: 68%"></div>
            </div>
          </div>
        </section>

        <!-- Recent Posts -->
        <section class="info-card posts-section">
          <div class="flex justify-between items-center mb-5">
            <h2 class="section-heading no-margin">Статьи автора</h2>
            <span class="count-badge">{{ user.posts?.length || 0 }}</span>
          </div>

          <div v-if="!user.posts?.length" class="empty-posts">
            Пользователь еще не опубликовал ни одной статьи
          </div>
          <div v-else class="posts-list">
            <article 
              v-for="post in user.posts" 
              :key="post.id" 
              class="post-mini"
              @click="$router.push('/post/' + post.id)"
            >
              <div class="pm-image" v-if="post.banner_url">
                <img :src="post.banner_url" alt="" />
              </div>
              <div class="pm-info">
                <h3 class="pm-title">{{ post.title }}</h3>
                <div class="pm-footer">
                  <span class="pm-date">{{ formatDate(post.created_at) }}</span>
                  <div class="pm-stats">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    {{ post.likes_count }}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- Certificates -->
        <section class="info-card cert-section">
          <UserCertificates :certificates="user.certificates || []" :userName="user.full_name" />
        </section>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import UserCertificates from '../components/profile/UserCertificates.vue';

const route = useRoute();
const user = ref(null);
const loading = ref(true);
const error = ref(false);

const formatDate = (str) => {
  if (!str) return '';
  return new Date(str).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

onMounted(async () => {
  try {
    const res = await fetch(`http://localhost:5001/api/users/${route.params.id}/full`);
    if (!res.ok) throw new Error();
    user.value = await res.json();
  } catch (e) {
    error.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background-color: var(--bg-main);
  padding-bottom: 40px;
}

/* ── NAVIGATION ────────────────────────────────────────── */
.profile-nav {
  height: 64px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
}
.nav-inner {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.nav-title { font-family: var(--font-heading); font-weight: 800; color: var(--brand-navy); font-size: 16px; }
.icon-btn {
  width: 40px; height: 40px; border-radius: 50%; border: none; background: transparent;
  display: flex; align-items: center; justify-content: center; color: var(--text-secondary); cursor: pointer;
  transition: background 0.2s;
}
.icon-btn:hover { background: var(--bg-main); color: var(--brand-primary); }

/* ── HERO ────────────────────────────────────────────── */
.hero-card {
  background: var(--surface);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 24px;
  overflow: hidden;
}
.hero-cover {
  height: 120px;
  background-color: var(--brand-primary-light);
  background-image: radial-gradient(var(--brand-primary) 0.5px, transparent 0.5px);
  background-size: 16px 16px;
  opacity: 0.1;
}
.hero-body {
  margin-top: -60px;
  padding: 0 20px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.avatar-giant {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: var(--brand-primary);
  color: white;
  border: 6px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-size: 44px;
  font-weight: 900;
  box-shadow: 0 12px 24px -8px rgba(227, 6, 19, 0.25);
  overflow: hidden;
  margin-bottom: 20px;
}
.avatar-img { width: 100%; height: 100%; object-fit: cover; }

.user-name { font-family: var(--font-heading); font-size: 28px; font-weight: 900; color: var(--brand-navy); margin-bottom: 4px; letter-spacing: -0.02em; }
.user-role { font-size: 15px; font-weight: 600; color: var(--text-secondary); margin-bottom: 20px; }

.user-badges { display: flex; gap: 8px; margin-bottom: 28px; }
.badge {
  padding: 6px 14px;
  background: var(--bg-main);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 700;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
}
.status-active { background: #DCFCE7; color: #15803D; }

.hero-stats {
  display: flex;
  align-items: center;
  gap: 32px;
  border-top: 1px solid var(--border-color);
  padding-top: 24px;
}
.stat-unit { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.stat-num { font-family: var(--font-heading); font-size: 24px; font-weight: 900; color: var(--brand-navy); }
.stat-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.stat-divider { width: 1px; height: 32px; background: var(--border-color); }
.color-xp { color: #F59E0B; }

/* ── CONTENT STACK ─────────────────────────────────────── */
.page-content {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
}
.content-stack {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-card {
  background: var(--surface);
  border: 1.5px solid var(--border-color);
  border-radius: 28px;
  padding: 24px;
}

.section-heading {
  font-family: var(--font-heading);
  font-size: 13px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 20px;
}
.no-margin { margin-bottom: 0; }

/* Contacts */
.contact-links { display: flex; flex-direction: column; gap: 16px; }
.contact-item {
  display: flex;
  align-items: center;
  gap: 16px;
  text-decoration: none;
  transition: transform 0.2s;
}
.contact-item:hover { transform: translateX(4px); }
.ci-icon {
  width: 44px; height: 44px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.ci-icon.mail { background: #EEF2FF; color: #4F46E5; }
.ci-icon.tel  { background: #F0FDF4; color: #16A34A; }
.ci-text { display: flex; flex-direction: column; gap: 2px; }
.ci-label { font-size: 12px; font-weight: 700; color: var(--text-muted); }
.ci-val { font-size: 15px; font-weight: 700; color: var(--brand-navy); }

/* Tags */
.tag-cloud { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-pill {
  padding: 10px 18px;
  background: var(--bg-main);
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  border: 1.5px solid transparent;
  transition: all 0.2s;
}
.tag-pill:hover { border-color: var(--brand-primary); color: var(--brand-primary); background: white; }

/* Progress */
.activity-row { display: flex; flex-direction: column; gap: 12px; }
.progress-info { display: flex; justify-content: space-between; align-items: baseline; }
.p-title { font-size: 15px; font-weight: 700; color: var(--brand-navy); }
.p-percent { font-family: var(--font-heading); font-size: 20px; font-weight: 900; color: var(--brand-primary); }
.progress-bar { height: 12px; background: var(--bg-main); border-radius: 20px; overflow: hidden; }
.pb-fill { height: 100%; background: var(--brand-primary); border-radius: 20px; transition: width 0.8s ease-out; }

/* Posts */
.count-badge {
  background: var(--brand-primary-light);
  color: var(--brand-primary);
  padding: 4px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 800;
}
.posts-list { display: flex; flex-direction: column; gap: 12px; }
.post-mini {
  display: flex;
  gap: 16px;
  padding: 12px;
  background: var(--bg-main);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1.5px solid transparent;
}
.post-mini:hover { border-color: var(--brand-primary); transform: translateY(-2px); background: white; box-shadow: var(--shadow-md); }

.pm-image { width: 72px; height: 72px; border-radius: 12px; overflow: hidden; flex-shrink: 0; }
.pm-image img { width: 100%; height: 100%; object-fit: cover; }
.pm-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 2px 0; }
.pm-title { font-size: 15px; font-weight: 800; color: var(--brand-navy); line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pm-footer { display: flex; justify-content: space-between; align-items: center; }
.pm-date { font-size: 12px; font-weight: 700; color: var(--text-muted); }
.pm-stats { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 800; color: var(--brand-primary); }

.empty-posts { text-align: center; padding: 32px 0; color: var(--text-muted); font-weight: 600; font-size: 14px; }

/* Loading/Error */
.loading-state, .error-state { display: flex; align-items: center; justify-content: center; height: 70vh; }
.spinner { width: 44px; height: 44px; border: 4px solid var(--border-color); border-top-color: var(--brand-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.error-msg { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 20px; }
.error-msg h3 { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--brand-navy); }
.btn-secondary { background: var(--border-color); color: var(--brand-navy); font-weight: 800; padding: 12px 24px; border-radius: 16px; border: none; cursor: pointer; }

@media (min-width: 1024px) {
  .hero-card { border-radius: 32px; margin-top: 24px; border: 1px solid var(--border-color); }
  .nav-inner { max-width: 1024px; }
  .page-content { max-width: 1024px; }
  
  /* Desktop Layout: Skills and Contacts in a grid if requested, but user said "stack under each other not in a row for mobile, for desktop you can" */
  /* Let's implement a side-by-side grid only for large screens */
  .content-stack {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    padding: 0;
  }
  .posts-section { grid-column: span 2; }
  .cert-section { grid-column: span 2; }
}
</style>
