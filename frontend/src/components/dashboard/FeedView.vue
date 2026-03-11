<template>
  <div class="feed-view">

    <!-- Top Level Tabs -->
    <div class="feed-tabs">
      <button 
        class="feed-tab" 
        :class="{ active: activeTab === 'articles' }"
        @click="activeTab = 'articles'"
      >
        Статьи
      </button>
      <button 
        class="feed-tab" 
        :class="{ active: activeTab === 'community' }"
        @click="activeTab = 'community'"
      >
        Сообщество
      </button>
    </div>

    <!-- ARTICLES VIEW -->
    <div v-if="activeTab === 'articles'" class="articles-container">
      
      <!-- Header: Search + Create Button -->
      <div class="feed-header">
        <div class="search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input v-model="searchQuery" type="text" placeholder="Поиск статей, тегов, авторов..." />
        </div>
        <button class="create-btn" @click="showEditor = true" aria-label="Создать статью">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>Поделиться</span>
        </button>
      </div>

    <!-- Loading -->
    <div v-if="loading" class="posts-grid">
      <div v-for="i in 4" :key="i" class="skeleton-card">
        <div class="sk-banner shimmer"></div>
        <div class="sk-body">
          <div class="sk-line shimmer short"></div>
          <div class="sk-line shimmer long"></div>
          <div class="sk-line shimmer medium"></div>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="filteredPosts.length === 0" class="empty-feed">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 10h16M4 14h10"/></svg>
      <h3>Лента пока пуста</h3>
      <p>Будьте первым, кто поделится знаниями!</p>
      <button class="create-btn-empty" @click="showEditor = true">Написать статью</button>
    </div>

    <!-- Posts Grid -->
    <div v-else class="posts-grid">
      <article
        v-for="post in filteredPosts"
        :key="post.id"
        class="post-card"
        @click="goToPost(post.id)"
        role="button"
        tabindex="0"
        :aria-label="'Читать: ' + post.title"
      >
        <!-- Banner -->
        <div v-if="post.banner_url" class="post-banner">
          <img :src="post.banner_url" :alt="post.title" loading="lazy" />
          <div class="banner-gradient"></div>
        </div>

        <!-- Card Body -->
        <div class="card-body">

          <!-- Author row (clickable separately) -->
          <div class="author-row" @click.stop="goToProfile(post.user_id)" role="button" tabindex="0" :aria-label="'Профиль ' + post.author_name">
            <div class="author-avatar">
              <img v-if="post.author_avatar_url" :src="post.author_avatar_url" class="avatar-img" />
              <span v-else>{{ post.author_name?.charAt(0)?.toUpperCase() }}</span>
            </div>
            <div class="author-texts">
              <div class="author-name">{{ post.author_name }}</div>
              <div class="author-role-date">{{ post.author_role || 'Сотрудник' }} · {{ formatDate(post.created_at) }}</div>
            </div>
          </div>

          <!-- Tags -->
          <div v-if="post.tags?.length" class="tags-row">
            <span v-for="tag in post.tags.slice(0, 3)" :key="tag" class="tag">#{{ tag }}</span>
          </div>

          <!-- Title + Excerpt -->
          <h3 class="post-title">{{ post.title }}</h3>
          <p class="post-excerpt">{{ getExcerpt(post.content_json) }}</p>

          <!-- Footer -->
          <div class="card-footer">
            <button
              class="like-btn"
              :class="{ liked: post.is_liked }"
              @click.stop="toggleLike(post)"
              :aria-label="post.is_liked ? 'Убрать лайк' : 'Поставить лайк'"
            >
              <svg width="16" height="16" :fill="post.is_liked ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              <span>{{ post.likes_count }}</span>
            </button>
            <div class="comment-count">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 1 1 17 0z"/></svg>
              <span>{{ post.comments_count }}</span>
            </div>
            <div class="read-more">
              Читать
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>

        </div>
      </article>
    </div>

    <!-- Post Editor Modal (kept as modal for creation convenience) -->
    <transition name="fade">
      <div v-if="showEditor" class="modal-overlay" @click.self="showEditor = false">
        <PostEditor @close="showEditor = false" @created="onPostCreated" />
      </div>
    </transition>
    
    </div> <!-- END ARTICLES VIEW -->

    <!-- COMMUNITY VIEW -->
    <div v-if="activeTab === 'community'" class="community-container">
      <CommunityView />
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../../store';
import PostEditor from './PostEditor.vue';
import CommunityView from './CommunityView.vue';

const router = useRouter();
const activeTab = ref('articles');
const loading = ref(true);
const posts = ref([]);
const searchQuery = ref('');
const showEditor = ref(false);

const API = 'http://localhost:5001';

const loadPosts = async () => {
  loading.value = true;
  try {
    const res = await fetch(`${API}/api/posts?user_id=${store.user?.id || ''}`);
    posts.value = await res.json();
  } catch (err) {
    console.error('Failed to load posts:', err);
  } finally {
    loading.value = false;
  }
};

const filteredPosts = computed(() => {
  if (!searchQuery.value.trim()) return posts.value;
  const q = searchQuery.value.toLowerCase();
  return posts.value.filter(p =>
    p.title.toLowerCase().includes(q) ||
    (p.author_name || '').toLowerCase().includes(q) ||
    p.tags?.some(t => t.toLowerCase().includes(q))
  );
});

const goToPost = (id) => router.push(`/dashboard/post/${id}`);
const goToProfile = (userId) => { if (userId) router.push(`/dashboard/u/${userId}`); };

const toggleLike = async (post) => {
  if (!store.user) return;
  try {
    const res = await fetch(`${API}/api/posts/${post.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: store.user.id })
    });
    const data = await res.json();
    post.is_liked = data.liked;
    post.likes_count += data.liked ? 1 : -1;
  } catch (err) {
    console.error('Like failed:', err);
  }
};

const onPostCreated = () => {
  showEditor.value = false;
  loadPosts();
};

const formatDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'сегодня';
  if (days === 1) return 'вчера';
  if (days < 7) return `${days} дн. назад`;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

const getExcerpt = (jsonStr) => {
  try {
    const content = JSON.parse(jsonStr);
    const text = content.find(b => b.type === 'text' && b.value?.trim());
    if (!text) return '';
    return text.value.length > 140 ? text.value.slice(0, 140) + '…' : text.value;
  } catch (e) { return ''; }
};

onMounted(loadPosts);
</script>

<style scoped>
/* ── SHELL ──────────────────────────────────────────────── */
.feed-view {
  animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.feed-tabs {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  border-bottom: 2px solid var(--border-color);
}

.feed-tab {
  background: none;
  border: none;
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  color: var(--text-secondary);
  padding: 8px 0 12px;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}

.feed-tab:hover {
  color: var(--brand-navy);
}

.feed-tab.active {
  color: var(--brand-primary);
}

.feed-tab.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--brand-primary);
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
}

/* ── HEADER ─────────────────────────────────────────────── */
.feed-header {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 24px;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  background: white;
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-full);
  padding: 0 18px;
  height: 48px;
  color: var(--text-muted);
  transition: all 0.2s ease;
}
.search-bar:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(227, 6, 19, 0.06);
  color: var(--text-primary);
}
.search-bar input {
  border: none;
  background: transparent;
  flex: 1;
  font-family: var(--font-body);
  font-size: 15px;
  color: var(--text-primary);
  outline: none;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-full);
  padding: 0 20px;
  height: 48px;
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 0.2s, transform 0.15s;
  box-shadow: var(--shadow-red);
}
.create-btn:hover { background: var(--brand-primary-dark); transform: translateY(-1px); }
.create-btn:active { transform: translateY(0); }

/* ── SKELETON ───────────────────────────────────────────── */
.shimmer {
  background: linear-gradient(90deg, #F1F5F9 25%, #E9EEF5 50%, #F1F5F9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.skeleton-card { background: white; border-radius: var(--radius-xl); border: 1px solid var(--border-color); overflow: hidden; }
.sk-banner { height: 168px; display: block; }
.sk-body { padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.sk-line { height: 13px; border-radius: 6px; }
.sk-line.short { width: 35%; }
.sk-line.medium { width: 55%; }
.sk-line.long { width: 90%; }
@keyframes shimmer { to { background-position: -200% 0; } }

/* ── EMPTY ──────────────────────────────────────────────── */
.empty-feed {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 60px 40px;
  background: white;
  border: 1.5px dashed var(--border-color);
  border-radius: var(--radius-xl);
  gap: 12px;
}
.empty-feed h3 { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--text-primary); }
.empty-feed p { font-size: 15px; color: var(--text-secondary); }
.create-btn-empty {
  margin-top: 8px;
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-full);
  padding: 12px 28px;
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
}

/* ── GRID ───────────────────────────────────────────────── */
.posts-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}
@media (min-width: 680px) {
  .posts-grid { grid-template-columns: repeat(2, 1fr); }
}

/* ── POST CARD ──────────────────────────────────────────── */
.post-card {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.12);
  border-color: rgba(227, 6, 19, 0.2);
}
.post-card:focus-visible { outline: 3px solid rgba(227, 6, 19, 0.3); outline-offset: 2px; }

/* Banner */
.post-banner {
  height: 180px;
  position: relative;
  overflow: hidden;
}
.post-banner img { width: 100%; height: 100%; object-fit: cover; display: block; }
.banner-gradient {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 60%;
  background: linear-gradient(to top, rgba(255,255,255,0.3), transparent);
}

/* Body */
.card-body { padding: 20px; }

/* Author Row */
.author-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding: 8px 10px;
  border-radius: var(--radius-md);
  transition: background 0.2s;
  cursor: pointer;
  margin-left: -10px;
  margin-right: -10px;
}
.author-row:hover { background: var(--bg-main); }
.author-row:focus-visible { outline: 2px solid rgba(227, 6, 19, 0.3); border-radius: var(--radius-md); }

.author-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--brand-primary);
  color: white;
  font-weight: 800;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-name { font-size: 13px; font-weight: 800; color: var(--text-primary); line-height: 1.2; }
.author-role-date { font-size: 11px; color: var(--text-muted); font-weight: 600; }

/* Tags */
.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--brand-primary);
  background: rgba(227, 6, 19, 0.05);
  border: 1px solid rgba(227, 6, 19, 0.1);
  padding: 3px 10px;
  border-radius: var(--radius-full);
}

/* Title */
.post-title {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.3;
  margin-bottom: 8px;
  letter-spacing: -0.01em;
}

/* Excerpt */
.post-excerpt {
  font-size: 14px;
  line-height: 1.55;
  color: var(--text-secondary);
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Footer */
.card-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--bg-main);
}

.like-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-muted);
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px 0;
  min-height: 44px;
  transition: color 0.2s;
}
.like-btn:hover { color: var(--brand-primary); }
.like-btn.liked { color: var(--brand-primary); }

.comment-count {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-muted);
}

.read-more {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 800;
  color: var(--brand-primary);
}

/* Modal Overlay */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

/* Animations */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
