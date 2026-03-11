<template>
  <div class="app-shell">
    <div class="desktop-container">
      
      <!-- DESKTOP SIDEBAR -->
      <aside class="desktop-sidebar">
        <div class="sidebar-inner">
          <div class="sidebar-header">
            <img :src="logoSrc" alt="ФАРОВОН" class="sidebar-logo">
          </div>
          
          <nav class="sidebar-nav">
            <router-link 
              v-for="item in navItems" 
              :key="item.id" 
              :to="item.path"
              class="sidebar-item"
              :class="{ active: $route.path === item.path }"
            >
              <component :is="item.icon" class="item-icon" />
              <span>{{ item.label }}</span>
            </router-link>
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-user">
              <div class="sidebar-avatar">
                <img v-if="store.user?.avatar_url" :src="store.user.avatar_url" alt="" />
                <span v-else>{{ store.user?.full_name?.charAt(0) }}</span>
              </div>
              <div class="sidebar-user-info">
                <div class="sidebar-user-name">{{ store.user?.full_name }}</div>
                <div class="sidebar-user-role">{{ store.user?.position_title || 'Сотрудник' }}</div>
              </div>
            </div>
            <button class="sidebar-logout" @click="store.logout()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </aside>

      <div class="main-layout" :class="{ 'no-dock': !isMainTab }">
        <!-- App Bar (Mobile Only - Hidden on detail pages) -->
        <header v-if="showMobileTopBar" class="app-bar mobile-only">
          <div class="header-content">
            <div class="logo-wrap">
              <img :src="logoSrc" alt="ФАРОВОН" class="app-logo">
            </div>
            <div class="user-pill" @click="router.push('/dashboard/profile')" role="button">
              <div class="user-chip">
                <div class="user-avatar-mini">
                  <img v-if="store.user?.avatar_url" :src="store.user.avatar_url" class="avatar-img-mini" />
                  <span v-else>{{ store.user?.full_name?.charAt(0) }}</span>
                </div>
                <span class="user-name-mini text-nowrap">{{ store.user?.full_name }}</span>
              </div>
              <div class="pill-divider"></div>
              <button class="logout-mini-btn" @click.stop="store.logout()" title="Выйти">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            </div>
          </div>
        </header>

        <!-- Main Routing View -->
        <main class="page-container" :class="{ 'app-content-area': isMainTab, 'detail-page-mode': !isMainTab }">
          <div :class="{ 'content-wrapper': isMainTab }">
            <router-view v-slot="{ Component }">
              <transition name="page-slide" mode="out-in">
                <component :is="Component" :key="$route.path" />
              </transition>
            </router-view>
          </div>
        </main>
      </div>
    </div>

    <!-- MOBILE BOTTOM DOCK -->
    <div v-if="isMainTab" class="dock-container mobile-only">
      <nav class="dock">
        
        <!-- Courses -->
        <router-link to="/dashboard/courses" class="dock-item" :class="{ active: $route.path === '/dashboard/courses' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
          <span>Обучение</span>
        </router-link>

        <!-- Feed (Main) -->
        <router-link to="/dashboard/feed" class="dock-item" :class="{ active: $route.path === '/dashboard/feed' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 10h16M4 14h10"/></svg>
          <span>Лента</span>
        </router-link>

        <!-- Profile -->
        <router-link to="/dashboard/profile" class="dock-item" :class="{ active: $route.path === '/dashboard/profile' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>Профиль</span>
        </router-link>

        <router-link to="/dashboard/leaderboard" class="dock-item" :class="{ active: $route.path === '/dashboard/leaderboard' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          <span>Лидеры</span>
        </router-link>

        <!-- Farovon AI -->
        <router-link to="/dashboard/ai" class="dock-item" :class="{ active: $route.path === '/dashboard/ai' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          <span>ИИ</span>
        </router-link>
      </nav>
    </div>

  </div>
</template>

<script setup>
import { onMounted, markRaw, computed } from 'vue';
import { store } from '../store';
import { useRouter, useRoute } from 'vue-router';
import logoSrc from '../assets/logo.png';

const router = useRouter();
const route = useRoute();

const isMainTab = computed(() => {
  return ['Feed', 'CourseLibrary', 'MyProfile', 'Leaderboard', 'FarovonAI'].includes(route.name);
});

const showMobileTopBar = computed(() => isMainTab.value);

const navItems = [
  { 
    id: 'courses', 
    label: 'Обучение', 
    path: '/dashboard/courses',
    icon: markRaw({
      template: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`
    })
  },
  { 
    id: 'feed', 
    label: 'Лента', 
    path: '/dashboard/feed',
    icon: markRaw({
      template: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 10h16M4 14h10"/></svg>`
    })
  },
  { 
    id: 'leaderboard', 
    label: 'Лидеры', 
    path: '/dashboard/leaderboard',
    icon: markRaw({
      template: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`
    })
  },
  { 
    id: 'profile', 
    label: 'Профиль', 
    path: '/dashboard/profile',
    icon: markRaw({
      template: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
    })
  },
  { 
    id: 'ai', 
    label: 'Farovon AI', 
    path: '/dashboard/ai',
    icon: markRaw({
      template: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
    })
  }
];

onMounted(() => {
  if (!store.user) router.push('/');
  else {
    // Log app activity once per session (simulated)
    fetch(`http://${window.location.hostname}:5001/api/analytics/activity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: store.user.id || store.user.userId, score: 1 })
    }).catch(err => console.error("Activity log error:", err));
  }
});
</script>

<style scoped>
.app-shell {
  background-color: var(--bg-main);
  min-height: 100vh;
}

.desktop-container {
  display: flex;
  width: 100%;
}

@media (min-width: 768px) {
  .desktop-container {
    max-width: 1300px;
    margin: 0 auto;
    gap: 32px;
    align-items: flex-start;
  }
}

.main-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

@media (min-width: 768px) {
  .main-layout {
    padding-top: 24px;
  }
}

.page-container {
  flex: 1;
}

.detail-page-mode { padding: 0 !important; }

.app-content-area {
  padding-top: 12px;
  padding-bottom: 120px; /* Space for dock on mobile */
}
.no-dock .app-content-area { padding-bottom: 0; }

.content-wrapper {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 0 20px;
}

@media (min-width: 768px) {
  .content-wrapper { max-width: 680px; padding: 0; }
}

@media (min-width: 1280px) {
  .content-wrapper { max-width: 840px; }
}

/* DESKTOP SIDEBAR */
.desktop-sidebar {
  display: none;
  width: 280px;
  height: 100vh;
  position: sticky;
  top: 0;
  padding: 24px 0; /* Space from top and bottom */
  flex-shrink: 0;
}

.sidebar-inner {
  height: 100%;
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: 28px;
  display: flex;
  flex-direction: column;
  padding: 32px 24px;
  box-shadow: var(--shadow-sm);
}

.sidebar-header { margin-bottom: 40px; }
.sidebar-logo { height: 44px; object-fit: contain; }

.sidebar-nav { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.sidebar-item {
  display: flex; align-items: center; gap: 16px; padding: 14px 20px;
  border-radius: var(--radius-lg); color: var(--text-secondary);
  font-family: var(--font-heading); font-weight: 700; font-size: 16px;
  text-decoration: none; transition: all 0.2s;
}
.sidebar-item:hover { background: var(--bg-main); color: var(--brand-primary); }
.sidebar-item.active { background: var(--brand-primary-light); color: var(--brand-primary); }
.item-icon { width: 22px; height: 22px; }

.sidebar-footer { margin-top: auto; padding-top: 24px; border-top: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 20px; }
.sidebar-user { display: flex; align-items: center; gap: 12px; }
.sidebar-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--brand-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; overflow: hidden; }
.sidebar-avatar img { width: 100%; height: 100%; object-fit: cover; }
.sidebar-user-name { font-size: 15px; font-weight: 800; color: var(--brand-navy); line-height: 1.2; }
.sidebar-user-role { font-size: 12px; color: var(--text-muted); font-weight: 600; }
.sidebar-logout { display: flex; align-items: center; gap: 12px; color: var(--text-secondary); font-weight: 700; font-size: 14px; background: transparent; border: none; cursor: pointer; padding: 8px 0; transition: color 0.2s; }
.sidebar-logout:hover { color: var(--brand-primary); }

/* MOBILE ONLY HEADER */
.app-bar {
  height: 64px; 
  display: flex; 
  align-items: center; 
  position: sticky; 
  top: 0; 
  z-index: 100;
  background: rgba(255, 255, 255, 0.9); 
  backdrop-filter: blur(12px); 
  border-bottom: 1px solid var(--border-color);
}
.header-content { 
  width: 100%; 
  height: 100%;
  display: flex; 
  align-items: center; 
  justify-content: space-between;
  padding: 0 16px;
}
.logo-wrap { flex-shrink: 0; }
.app-logo { width: 32px; height: 32px; object-fit: contain; }

.user-pill { 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  padding: 4px 4px 4px 12px; 
  background: white; 
  border: 1px solid var(--border-color); 
  border-radius: var(--radius-full);
  margin-left: auto;
  min-width: 0;
  max-width: 60%;
  cursor: pointer;
}
.pill-divider {
  width: 1px;
  height: 16px;
  background: var(--border-color);
  margin: 0 4px;
}
.user-chip { display: flex; align-items: center; gap: 6px; min-width: 0; }
.user-name-mini { 
  font-family: var(--font-heading); 
  font-size: 13px; 
  font-weight: 700; 
  color: var(--brand-navy);
}

.logout-mini-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}
.logout-mini-btn:hover {
  color: var(--brand-primary);
  background: var(--bg-main);
  border-radius: 50%;
}
.user-avatar-mini {
  width: 28px;
  height: 28px;
  background: var(--brand-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  color: white;
  flex-shrink: 0;
  overflow: hidden;
}

.avatar-img-mini {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.text-nowrap { white-space: nowrap; }

/* Visibility Control */
@media (min-width: 768px) {
  .mobile-only { display: none !important; }
  .desktop-sidebar { display: flex; }
}

/* Page transitions */
.page-slide-enter-active, .page-slide-leave-active { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.page-slide-enter-from { opacity: 0; transform: translateY(12px); }
.page-slide-leave-to { opacity: 0; transform: translateY(-12px); }

/* DOCK */
.dock-container { position: fixed; bottom: 24px; left: 16px; right: 16px; display: flex; justify-content: center; z-index: 1000; }
.dock { background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(16px); border: 1px solid rgba(226, 232, 240, 0.8); padding: 8px; border-radius: var(--radius-xl); display: flex; gap: 4px; box-shadow: var(--shadow-lg); width: 100%; max-width: 440px; }
.dock-item { flex: 1; background: none; border: none; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: var(--text-muted); cursor: pointer; border-radius: var(--radius-md); transition: all 0.2s; font-family: var(--font-body); min-height: 56px; justify-content: center; text-decoration: none; }
.dock-item.active { background: var(--brand-primary); color: var(--white); }
.dock-item svg { width: 20px; height: 20px; stroke-width: 2; }
.dock-item span { font-size: 10px; font-weight: 700; }
</style>
