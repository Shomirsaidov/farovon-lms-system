<template>
  <div class="post-detail-container" @click.stop>
    <div class="post-detail-header">
      <button class="back-btn" @click="$emit('close')">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
      </button>
      <div class="header-author" v-if="post">
        <div class="h-avatar">{{ post.author_name?.charAt(0) }}</div>
        <div>
          <div class="h-name">{{ post.author_name }}</div>
          <div class="h-role">{{ post.author_role }}</div>
        </div>
      </div>
    </div>

    <div class="post-detail-body" v-if="post">
      <div v-if="post.banner_url" class="detail-banner">
        <img :src="post.banner_url" />
      </div>

      <div class="content-padding">
        <div class="post-tags mb-4">
          <span v-for="tag in post.tags" :key="tag" class="tag">#{{ tag }}</span>
        </div>

        <h1 class="detail-title">{{ post.title }}</h1>
        <div class="detail-date mb-8">Опубликовано {{ formatDate(post.created_at) }}</div>

        <div class="rich-content">
          <div v-for="(block, i) in parsedContent" :key="i" class="block-render">
            <p v-if="block.type === 'text'" class="text-block">{{ block.value }}</p>
            <h2 v-else-if="block.type === 'heading'" class="heading-block">{{ block.value }}</h2>
            <img v-else-if="block.type === 'image' && block.preview" :src="block.preview" class="image-block" />
            <a v-else-if="block.type === 'link'" :href="block.url" target="_blank" class="link-block">
              <span>{{ block.text || block.url }}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>
        </div>

        <!-- Social Statistics -->
        <div class="detail-stats mt-12 py-6 border-y border-gray-100 flex items-center gap-8">
          <button class="stat-btn" :class="{ 'active': post.is_liked }" @click="toggleLike">
            <svg width="24" height="24" :fill="post.is_liked ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <span>{{ post.likes_count }}</span>
          </button>
          <div class="stat-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 1 1 17 0z"/></svg>
            <span>{{ post.comments_count }}</span>
          </div>
        </div>

        <!-- Comments Section -->
        <div class="comments-section mt-10">
          <h3 class="section-subtitle mb-6">Комментарии</h3>
          
          <div class="comment-input-box mb-8">
            <textarea v-model="commentText" placeholder="Напишите, что вы думаете..."></textarea>
            <div class="flex justify-end p-2">
              <button class="send-btn" :disabled="!commentText.trim() || sending" @click="sendComment">
                <span v-if="!sending">Отправить</span>
                <span v-else>...</span>
              </button>
            </div>
          </div>

          <div v-if="commentsLoading" class="flex justify-center py-6">
            <div class="spinner-sm"></div>
          </div>
          
          <div v-else class="comments-list">
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
              <div class="c-avatar">{{ comment.author_name?.charAt(0) }}</div>
              <div class="c-body">
                <div class="c-header">
                  <span class="c-name">{{ comment.author_name }}</span>
                  <span class="c-date">{{ formatDate(comment.created_at) }}</span>
                </div>
                <p class="c-text">{{ comment.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { store } from '../../store';

const props = defineProps(['post']);
const emit = defineEmits(['close', 'liked']);

const commentText = ref('');
const comments = ref([]);
const commentsLoading = ref(false);
const sending = ref(false);

const API = 'http://localhost:5001';

const parsedContent = computed(() => {
  try {
    return JSON.parse(props.post.content_json);
  } catch (e) {
    return [];
  }
});

const loadComments = async () => {
  commentsLoading.value = true;
  try {
    const res = await fetch(`${API}/api/posts/${props.post.id}/comments`);
    comments.value = await res.json();
  } catch (err) {
    console.error(err);
  } finally {
    commentsLoading.value = false;
  }
};

const sendComment = async () => {
  if (!commentText.value.trim() || sending.value) return;
  sending.value = true;
  try {
    const res = await fetch(`${API}/api/posts/${props.post.id}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: store.user.id,
        content: commentText.value
      })
    });
    if (res.ok) {
      commentText.value = '';
      loadComments();
      props.post.comments_count++;
    }
  } catch (err) {
    console.error(err);
  } finally {
    sending.value = false;
  }
};

const toggleLike = async () => {
  try {
    const res = await fetch(`${API}/api/posts/${props.post.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: store.user.id })
    });
    const data = await res.json();
    props.post.is_liked = data.liked;
    props.post.likes_count += data.liked ? 1 : -1;
    emit('liked', props.post.id, props.post.is_liked, props.post.likes_count);
  } catch (err) {
    console.error(err);
  }
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
};

onMounted(loadComments);
</script>

<style scoped>
.post-detail-container {
  background: white;
  width: 100%;
  max-width: 800px;
  height: 95vh;
  border-radius: var(--radius-2xl);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.post-detail-header {
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 20px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  background: var(--bg-main);
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-main);
  transition: all 0.2s;
}

.back-btn:hover { background: #F1F5F9; color: var(--brand-primary); }

.header-author { display: flex; align-items: center; gap: 12px; }
.h-avatar {
  width: 36px;
  height: 36px;
  background: var(--brand-primary);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 14px;
}
.h-name { font-size: 14px; font-weight: 800; color: var(--text-main); }
.h-role { font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; }

.post-detail-body { overflow-y: auto; flex: 1; }
.detail-banner { width: 100%; height: 320px; }
.detail-banner img { width: 100%; height: 100%; object-fit: cover; }

.content-padding { padding: 32px 40px; }
@media (max-width: 640px) { .content-padding { padding: 24px 20px; } }

.tag {
  font-size: 13px;
  font-weight: 800;
  color: var(--brand-primary);
  background: rgba(227, 6, 19, 0.05);
  padding: 4px 12px;
  border-radius: 8px;
  margin-right: 8px;
}

.detail-title {
  font-family: var(--font-heading);
  font-size: 32px;
  font-weight: 950;
  color: var(--text-main);
  line-height: 1.15;
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.detail-date { font-size: 14px; color: var(--text-muted); font-weight: 600; }

.rich-content { color: var(--text-main); font-size: 17px; line-height: 1.7; }
.text-block { margin-bottom: 24px; }
.heading-block { font-family: var(--font-heading); font-size: 24px; font-weight: 800; margin: 40px 0 16px; }
.image-block { border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 24px; width: 100%; }
.link-block {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--brand-primary);
  text-decoration: none;
  font-weight: 700;
  background: rgba(227, 6, 19, 0.05);
  padding: 12px 20px;
  border-radius: 12px;
  margin-bottom: 24px;
  transition: opacity 0.2s;
}
.link-block:hover { opacity: 0.8; }

.detail-stats { border-color: var(--bg-main); }
.stat-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  font-size: 16px;
  font-weight: 800;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}
.stat-btn.active { color: var(--brand-primary); }

.comment-input-box {
  background: var(--bg-main);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  overflow: hidden;
}
.comment-input-box textarea {
  width: 100%;
  border: none;
  background: transparent;
  padding: 16px;
  font-size: 15px;
  outline: none;
  resize: none;
  min-height: 100px;
}
.send-btn {
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-lg);
  padding: 8px 16px;
  font-weight: 800;
  font-size: 13px;
  cursor: pointer;
}
.send-btn:disabled { opacity: 0.5; }

.comment-item { display: flex; gap: 12px; margin-bottom: 20px; }
.c-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
}
.c-body { flex: 1; background: var(--bg-main); padding: 12px 16px; border-radius: 16px; }
.c-header { display: flex; justify-content: space-between; margin-bottom: 4px; }
.c-name { font-size: 13px; font-weight: 800; color: var(--text-main); }
.c-date { font-size: 11px; color: var(--text-muted); }
.c-text { font-size: 14px; line-height: 1.5; color: var(--text-main); }

.spinner-sm {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(227,6,19,0.1);
  border-top-color: var(--brand-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
