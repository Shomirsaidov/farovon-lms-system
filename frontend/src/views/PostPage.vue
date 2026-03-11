<template>
  <div class="post-page">

    <!-- Top Nav Bar -->
    <header class="post-nav">
      <div class="post-nav-inner">
        <button class="back-btn" @click="$router.back()" aria-label="Назад">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <span class="nav-title">Статья</span>
        <div style="width: 40px;"></div>
      </div>
    </header>

    <!-- Loading State -->
    <div v-if="loading" class="loading-screen">
      <div class="loading-card">
        <div class="shimmer banner-shimmer"></div>
        <div class="shimmer-body">
          <div class="shimmer line short"></div>
          <div class="shimmer line long"></div>
          <div class="shimmer line medium"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-screen">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      <p>Статья не найдена</p>
    </div>

    <!-- Main Content -->
    <article v-else class="post-article">

      <!-- Banner -->
      <div v-if="post.banner_url" class="banner-wrap">
        <img :src="post.banner_url" :alt="post.title" class="banner-img" />
        <div class="banner-fade"></div>
      </div>

      <div class="article-body">

        <!-- Tags -->
        <div v-if="post.tags?.length" class="tags-row">
          <span v-for="tag in post.tags" :key="tag" class="tag">#{{ tag }}</span>
        </div>

        <!-- Title -->
        <h1 class="article-title">{{ post.title }}</h1>

        <!-- Author Card (clickable) -->
        <div class="author-card" @click="goToProfile(post.user_id)" role="button" tabindex="0" aria-label="Профиль автора">
          <div class="author-avatar">
            <img v-if="post.author_avatar_url" :src="post.author_avatar_url" class="avatar-img" />
            <span v-else>{{ post.author_name?.charAt(0)?.toUpperCase() }}</span>
          </div>
          <div class="author-meta">
            <div class="author-name">{{ post.author_name }}</div>
            <div class="author-role">{{ post.author_role || 'Сотрудник ФАРОВОН' }}</div>
          </div>
          <div class="author-date">{{ formatDate(post.created_at) }}</div>
          <svg class="author-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </div>

        <!-- Rich Content -->
        <div class="rich-content">
          <template v-for="(block, i) in parsedContent" :key="i">
            <p v-if="block.type === 'text' && block.value?.trim()" class="text-block">{{ block.value }}</p>
            <h2 v-else-if="block.type === 'heading' && block.value?.trim()" class="heading-block">{{ block.value }}</h2>
            <div v-else-if="block.type === 'image' && block.preview" class="image-block-wrap">
              <img :src="block.preview" :alt="'Изображение ' + (i+1)" class="inline-image" />
            </div>
            <a v-else-if="block.type === 'link' && block.url" :href="block.url" target="_blank" rel="noopener" class="link-block">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
              {{ block.text || block.url }}
            </a>
          </template>
        </div>

        <!-- Stats Bar -->
        <div class="stats-bar">
          <button class="stat-btn" :class="{ liked: post.is_liked }" @click="toggleLike" :aria-label="post.is_liked ? 'Убрать лайк' : 'Поставить лайк'">
            <svg width="22" height="22" :fill="post.is_liked ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <span>{{ post.likes_count }}</span>
          </button>
          <div class="stat-item">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 1 1 17 0z"/></svg>
            <span>{{ post.comments_count }} комментариев</span>
          </div>
        </div>

        <!-- Comments Section -->
        <section class="comments-section">
          <h2 class="section-heading">Комментарии</h2>

          <!-- Comment Input -->
          <div class="comment-compose" v-if="currentUser">
            <div class="compose-avatar">
              <img v-if="currentUser.avatar_url" :src="currentUser.avatar_url" class="avatar-img" />
              <span v-else>{{ currentUser.full_name?.charAt(0) }}</span>
            </div>
            <div class="compose-box">
              <textarea v-model="commentText" placeholder="Поделитесь своим мнением..." rows="3" aria-label="Текст комментария"></textarea>
              <div class="compose-footer">
                <span class="char-count">{{ commentText.length }}/500</span>
                <button class="send-btn" :disabled="!commentText.trim() || sending || commentText.length > 500" @click="sendComment">
                  <svg v-if="!sending" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  <div v-else class="mini-spin"></div>
                  <span>Отправить</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Comments List -->
          <div v-if="commentsLoading" class="comments-loading">
            <div class="spinner-sm"></div>
          </div>
          <div v-else-if="comments.length === 0" class="no-comments">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 1 1 17 0z"/></svg>
            <p>Будьте первым, кто прокомментирует!</p>
          </div>
          <div v-else class="comments-list">
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
              <div class="c-avatar" @click="goToProfile(comment.user_id)" role="button" tabindex="0" :aria-label="'Профиль ' + comment.author_name">
                <img v-if="comment.author_avatar_url" :src="comment.author_avatar_url" class="avatar-img" />
                <span v-else>{{ comment.author_name?.charAt(0)?.toUpperCase() }}</span>
              </div>
              <div class="c-body">
                <div class="c-header">
                  <button class="c-name" @click="goToProfile(comment.user_id)">{{ comment.author_name }}</button>
                  <span class="c-date">{{ formatTimeAgo(comment.created_at) }}</span>
                </div>
                <p class="c-text">{{ comment.content }}</p>
              </div>
            </div>
          </div>
        </section>

      </div><!-- /article-body -->
    </article>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store } from '../store';

const route = useRoute();
const router = useRouter();

const post = ref(null);
const loading = ref(true);
const error = ref(false);
const comments = ref([]);
const commentsLoading = ref(false);
const commentText = ref('');
const sending = ref(false);

const API = 'http://localhost:5001';
const currentUser = computed(() => store.user);

const parsedContent = computed(() => {
  try { return JSON.parse(post.value?.content_json || '[]'); }
  catch (e) { return []; }
});

const loadPost = async () => {
  loading.value = true;
  try {
    const res = await fetch(`${API}/api/posts/${route.params.id}?user_id=${store.user?.id || ''}`);
    if (!res.ok) { error.value = true; return; }
    post.value = await res.json();
  } catch (e) { error.value = true; }
  finally { loading.value = false; }
};

const loadComments = async () => {
  commentsLoading.value = true;
  try {
    const res = await fetch(`${API}/api/posts/${route.params.id}/comments`);
    comments.value = await res.json();
  } catch (e) { console.error(e); }
  finally { commentsLoading.value = false; }
};

const toggleLike = async () => {
  if (!store.user || !post.value) return;
  try {
    const res = await fetch(`${API}/api/posts/${post.value.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: store.user.id })
    });
    const data = await res.json();
    post.value.is_liked = data.liked;
    post.value.likes_count += data.liked ? 1 : -1;
  } catch (e) { console.error(e); }
};

const sendComment = async () => {
  if (!commentText.value.trim() || sending.value) return;
  sending.value = true;
  try {
    const res = await fetch(`${API}/api/posts/${post.value.id}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: store.user.id, content: commentText.value.trim() })
    });
    if (res.ok) {
      commentText.value = '';
      post.value.comments_count++;
      loadComments();
    }
  } catch (e) { console.error(e); }
  finally { sending.value = false; }
};

const goToProfile = (userId) => {
  if (userId) router.push(`/profile/${userId}`);
};

const formatDate = (str) => {
  if (!str) return '';
  return new Date(str).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatTimeAgo = (str) => {
  if (!str) return '';
  const diff = Date.now() - new Date(str).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'только что';
  if (mins < 60) return `${mins} мин. назад`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ч. назад`;
  return new Date(str).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

onMounted(async () => {
  await loadPost();
  loadComments();
});
</script>

<style scoped>
/* ── PAGE SHELL ─────────────────────────────────────────── */
.post-page {
  min-height: 100vh;
  background: var(--bg-main);
}

/* ── NAV BAR ────────────────────────────────────────────── */
.post-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border-color);
}

.post-nav-inner {
  max-width: 760px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back-btn {
  width: 40px;
  height: 40px;
  background: var(--bg-main);
  border: 1px solid var(--border-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
}
.back-btn:hover { background: white; border-color: var(--brand-primary); color: var(--brand-primary); }

.nav-title {
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 800;
  color: var(--text-primary);
}

/* ── LOADING / ERROR ────────────────────────────────────── */
.loading-screen, .error-screen {
  max-width: 760px;
  margin: 48px auto;
  padding: 0 20px;
}

.loading-card {
  background: white;
  border-radius: 24px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.shimmer { background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; }
.banner-shimmer { height: 280px; display: block; }
.shimmer-body { padding: 32px; display: flex; flex-direction: column; gap: 16px; }
.shimmer.line { height: 16px; border-radius: 8px; }
.shimmer.short { width: 30%; }
.shimmer.medium { width: 60%; }
.shimmer.long { width: 90%; }
@keyframes shimmer { to { background-position: -200% 0; } }

.error-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 50vh;
  text-align: center;
  color: var(--text-muted);
}
.error-screen p { font-size: 18px; font-weight: 600; }

/* ── ARTICLE ────────────────────────────────────────────── */
.post-article {
  max-width: 760px;
  margin: 0 auto;
  padding-bottom: 80px;
}

.banner-wrap {
  position: relative;
  height: 360px;
  overflow: hidden;
}
@media (max-width: 640px) { .banner-wrap { height: 240px; } }

.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.banner-fade {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 50%;
  background: linear-gradient(to top, var(--bg-main), transparent);
}

.article-body {
  padding: 36px 24px 0;
}
@media (max-width: 640px) { .article-body { padding: 24px 20px 0; } }

/* Tags */
.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.tag {
  font-size: 13px;
  font-weight: 700;
  color: var(--brand-primary);
  background: rgba(227, 6, 19, 0.06);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  border: 1px solid rgba(227, 6, 19, 0.12);
}

/* Title */
.article-title {
  font-family: var(--font-heading);
  font-size: clamp(26px, 5vw, 40px);
  font-weight: 900;
  color: var(--text-primary);
  line-height: 1.15;
  letter-spacing: -0.025em;
  margin-bottom: 28px;
}

/* Author Card */
.author-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 40px;
  text-decoration: none;
}
.author-card:hover {
  border-color: var(--brand-primary);
  box-shadow: 0 4px 12px rgba(227, 6, 19, 0.08);
  transform: translateY(-1px);
}
.author-card:focus-visible { outline: 3px solid rgba(227, 6, 19, 0.3); outline-offset: 2px; }

.author-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--brand-primary);
  color: white;
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 18px;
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

.author-meta { flex: 1; min-width: 0; }
.author-name { font-size: 15px; font-weight: 800; color: var(--text-primary); margin-bottom: 2px; }
.author-role { font-size: 13px; color: var(--text-secondary); font-weight: 600; }
.author-date { font-size: 12px; color: var(--text-muted); white-space: nowrap; font-weight: 600; }
.author-chevron { color: var(--text-muted); flex-shrink: 0; }

/* Rich Content */
.rich-content {
  font-family: var(--font-body);
  font-size: 17px;
  line-height: 1.75;
  color: var(--text-primary);
  margin-bottom: 48px;
}

.text-block {
  margin-bottom: 28px;
  letter-spacing: -0.008em;
}

.heading-block {
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  margin: 48px 0 20px;
  letter-spacing: -0.02em;
}

.image-block-wrap {
  margin: 32px 0;
  border-radius: var(--radius-xl);
  overflow: hidden;
}
.inline-image { width: 100%; display: block; }

.link-block {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--brand-primary);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  background: rgba(227, 6, 19, 0.05);
  border: 1px solid rgba(227, 6, 19, 0.15);
  padding: 10px 20px;
  border-radius: var(--radius-lg);
  margin: 8px 0 24px;
  transition: opacity 0.2s;
}
.link-block:hover { opacity: 0.75; }

/* Stats Bar */
.stats-bar {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 20px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 48px;
}

.stat-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 700;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px 0;
  transition: color 0.2s ease;
  min-height: 44px;
}
.stat-btn:hover { color: var(--brand-primary); }
.stat-btn.liked { color: var(--brand-primary); }

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-secondary);
}

/* Comments Section */
.comments-section { margin-bottom: 60px; }

.section-heading {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 28px;
}

/* Comment Compose */
.comment-compose {
  display: flex;
  gap: 14px;
  margin-bottom: 36px;
}

.compose-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--brand-primary);
  color: white;
  font-weight: 800;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  overflow: hidden;
}

.compose-box {
  flex: 1;
  background: white;
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: border-color 0.2s;
}
.compose-box:focus-within { border-color: var(--brand-primary); box-shadow: 0 0 0 3px rgba(227, 6, 19, 0.08); }

.compose-box textarea {
  width: 100%;
  border: none;
  background: transparent;
  padding: 16px;
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-primary);
  resize: none;
  outline: none;
  min-height: 80px;
}

.compose-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 12px;
  border-top: 1px solid var(--bg-main);
}

.char-count { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.send-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  padding: 10px 20px;
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
  min-height: 44px;
}
.send-btn:hover:not(:disabled) { background: var(--brand-primary-dark); transform: translateY(-1px); }
.send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.mini-spin { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

/* Comments List */
.comments-loading, .no-comments {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px 0;
  color: var(--text-muted);
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}

.spinner-sm { width: 24px; height: 24px; border: 2px solid rgba(227, 6, 19, 0.12); border-top-color: var(--brand-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }

.comments-list { display: flex; flex-direction: column; gap: 24px; }

.comment-item { display: flex; gap: 14px; align-items: flex-start; }

.c-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #E2E8F0;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.2s;
  overflow: hidden;
}
.c-avatar:hover { background: rgba(227, 6, 19, 0.1); color: var(--brand-primary); }
.c-avatar:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }

.c-body { flex: 1; }

.c-header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }

.c-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-primary);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: none;
  font-family: var(--font-body);
  transition: color 0.2s;
}
.c-name:hover { color: var(--brand-primary); }

.c-date { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.c-text { font-size: 15px; line-height: 1.6; color: var(--text-primary); margin: 0; }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
