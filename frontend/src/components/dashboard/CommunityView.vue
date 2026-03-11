<template>
  <div class="community-view">
    
    <!-- Top Bar: Topics Filter & Ask Button -->
    <div class="com-header">
      <div class="topics-scroll h-scroll">
        <button 
          class="topic-pill" 
          :class="{ active: selectedTopic === null }"
          @click="selectTopic(null)"
        >
          Все темы
        </button>
        <button 
          v-for="topic in topics" 
          :key="topic.id" 
          class="topic-pill"
          :class="{ active: selectedTopic === topic.id }"
          @click="selectTopic(topic.id)"
        >
          {{ topic.name }}
        </button>
      </div>
      <button class="ask-btn" @click="showAskModal = true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>Новый пост</span>
      </button>
    </div>

    <!-- Active Question View (Thread) -->
    <div v-if="activeQuestion" class="thread-view">
      <button class="back-btn" @click="activeQuestion = null">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        Назад к списку
      </button>

      <div class="question-full card">
        <div class="q-votes">
          <button class="vote-up" @click="vote('question', activeQuestion.id, 1)" :class="{ active: hasVoted(activeQuestion.id, 'question', 1) }">▲</button>
          <span class="vote-count">{{ activeQuestion.upvotes }}</span>
          <button class="vote-down" @click="vote('question', activeQuestion.id, -1)" :class="{ active: hasVoted(activeQuestion.id, 'question', -1) }">▼</button>
        </div>
        <div class="q-content-wrap">
          <div class="q-meta">
            <span class="q-topic">{{ activeQuestion.topic_name }}</span>
            <span class="q-author">От: {{ activeQuestion.author_name }} · {{ formatDate(activeQuestion.created_at) }}</span>
          </div>
          <h2 class="q-title-large">{{ activeQuestion.title }}</h2>
          <p class="q-text-large">{{ activeQuestion.content }}</p>
          <div class="q-actions">
            <button class="reply-btn" @click="initReply(activeQuestion.id, null)">Ответить</button>
          </div>
        </div>
      </div>

        <!-- Answers Tree -->
        <div class="answers-section">
          <h3 class="answers-title">Ответы ({{ activeQuestion.answers_count }})</h3>
          
          <div v-if="!threadTree.length" class="no-answers">
            Пока нет ответов. Будьте первым!
          </div>

          <div class="comments-tree">
            <CommentNode
              v-for="node in threadTree"
              :key="node.id"
              :node="node"
              :depth="0"
              :user-votes="userVotes"
              @vote="handleNodeVote"
              @reply="handleNodeReply"
            />
          </div>
        </div>
    </div> <!-- end .thread-view -->

    <!-- Questions List -->
    <div v-else>
      <div v-if="loading" class="q-list">
        <div v-for="i in 3" :key="i" class="q-card skeleton card">
          <div class="sk-line shimmer long mb-2"></div>
          <div class="sk-line shimmer short"></div>
        </div>
      </div>
      <div v-else-if="questions.length === 0" class="no-results">
        В этом разделе пока нет вопросов.
      </div>
      <div v-else class="q-list">
        <div 
          v-for="q in questions" 
          :key="q.id" 
          class="q-card card"
          @click="openQuestion(q.id)"
        >
          <div class="q-votes-mini">
            <span class="vote-count">{{ q.upvotes }}</span>
            <span class="vote-label">Голоса</span>
          </div>
          <div class="q-content">
            <div class="q-meta">
              <span class="q-topic">{{ q.topic_name }}</span>
              <span class="q-author">От: {{ q.author_name }} · {{ formatDate(q.created_at) }}</span>
            </div>
            <h3 class="q-title">{{ q.title }}</h3>
            <p class="q-text-prev">{{ truncate(q.content, 120) }}</p>
            <div class="q-meta-btm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 1 1 17 0z"/></svg>
              <span>{{ q.answers_count }} Ответов</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Ask Modal -->
    <teleport to="body">
      <div v-if="showAskModal" class="modal-overlay" @click.self="showAskModal = false">
        <div class="modal-card">
          <h2 class="modal-title">Создать пост в сообществе</h2>
          
          <div class="form-group">
            <label>Категория</label>
            <select v-model="newQ.topic_id" class="form-select">
              <option :value="null" disabled>Выберите рубрику...</option>
              <option v-for="t in topics" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Заголовок</label>
            <input type="text" v-model="newQ.title" class="form-input" placeholder="Кратко суть вашего поста" />
          </div>

          <div class="form-group">
            <label>Текст</label>
            <textarea v-model="newQ.content" class="form-textarea" placeholder="Подробно опишите кейс или вопрос..." rows="5"></textarea>
          </div>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="showAskModal = false">Отмена</button>
            <button class="btn btn-primary" @click="submitQuestion" :disabled="submitting || !newQ.topic_id || !newQ.title || !newQ.content">
              {{ submitting ? 'Публикация...' : 'Опубликовать' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Reply Modal -->
      <div v-if="replyData" class="modal-overlay" @click.self="replyData = null">
        <div class="modal-card">
          <h2 class="modal-title">Ответ</h2>
          <textarea v-model="replyContent" class="form-textarea" placeholder="Ваш ответ..." rows="4" autofocus></textarea>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="replyData = null">Отмена</button>
            <button class="btn btn-primary" @click="submitReply" :disabled="submitting || !replyContent">
              {{ submitting ? 'Отправка...' : 'Ответить' }}
            </button>
          </div>
        </div>
      </div>
    </teleport>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { store } from '../../store';
import CommentNode from './CommentNode.vue';

const API = `http://${window.location.hostname}:5001`;

const topics = ref([]);
const questions = ref([]);
const loading = ref(true);
const selectedTopic = ref(null);

const activeQuestion = ref(null);
const activeAnswers = ref([]);
const threadTree = ref([]);

const showAskModal = ref(false);
const submitting = ref(false);
const newQ = ref({ topic_id: null, title: '', content: '' });

const replyData = ref(null);
const replyContent = ref('');

// We'll trust local optimistic votes for simplicity
const userVotes = ref({}); 

const loadTopics = async () => {
    try {
        const res = await fetch(`${API}/api/community/topics`);
        if (res.ok) topics.value = await res.json();
    } catch {}
};

const loadQuestions = async () => {
    loading.value = true;
    try {
        let url = `${API}/api/community/questions`;
        if (selectedTopic.value) url += `?topic_id=${selectedTopic.value}`;
        const res = await fetch(url);
        if (res.ok) questions.value = await res.json();
    } catch {} finally {
        loading.value = false;
    }
};

onMounted(async () => {
    await loadTopics();
    await loadQuestions();
});

const selectTopic = (id) => {
    selectedTopic.value = id;
    activeQuestion.value = null; // Exit question view
    loadQuestions();
};

const openQuestion = async (id) => {
    loading.value = true;
    try {
        const res = await fetch(`${API}/api/community/questions/${id}`);
        if (res.ok) {
            const data = await res.json();
            activeQuestion.value = data.question;
            activeAnswers.value = data.answers;
            buildThreadTree();
        }
    } catch {} finally {
        loading.value = false;
    }
};

const buildThreadTree = () => {
    const map = {};
    const roots = [];
    activeAnswers.value.forEach(a => {
        a.children = [];
        map[a.id] = a;
    });
    activeAnswers.value.forEach(a => {
        if (a.parent_id && map[a.parent_id]) {
            map[a.parent_id].children.push(a);
        } else {
            roots.push(a);
        }
    });
    threadTree.value = roots;
};

const submitQuestion = async () => {
    if (!store.user) return;
    submitting.value = true;
    try {
        const res = await fetch(`${API}/api/community/questions`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ ...newQ.value, user_id: store.user.id })
        });
        if (res.ok) {
            showAskModal.value = false;
            newQ.value = { topic_id: null, title: '', content: '' };
            loadQuestions();
        }
    } catch {} finally {
        submitting.value = false;
    }
};

const initReply = (qId, parentId) => {
    replyData.value = { qId, parentId };
    replyContent.value = '';
};

// Handlers for CommentNode emitted events
const handleNodeVote = (payload) => {
    // CommentNode emits { type, id, val } but we also handle legacy string form
    if (payload && typeof payload === 'object' && 'type' in payload) {
        vote(payload.type, payload.id, payload.val);
    } else {
        // fallback: pass-through from nested re-emits (type, id, val args)
        vote(...arguments);
    }
};

const handleNodeReply = (parentAnswerId) => {
    if (!activeQuestion.value) return;
    initReply(activeQuestion.value.id, parentAnswerId);
};

const submitReply = async () => {
    if (!store.user || !replyData.value) return;
    submitting.value = true;
    try {
        const res = await fetch(`${API}/api/community/questions/${replyData.value.qId}/answers`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ 
                user_id: store.user.id, 
                content: replyContent.value,
                parent_id: replyData.value.parentId 
            })
        });
        if (res.ok) {
            replyData.value = null;
            openQuestion(activeQuestion.value.id); // Reload thread
        }
    } catch {} finally {
        submitting.value = false;
    }
};

const vote = async (targetType, targetId, voteVal) => {
    if (!store.user) return;
    try {
        const res = await fetch(`${API}/api/community/vote`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ user_id: store.user.id, target_type: targetType, target_id: targetId, vote: voteVal })
        });
        if (res.ok) {
            const data = await res.json();
            // Optimistic update
            if (targetType === 'question' && activeQuestion.value) {
                activeQuestion.value.upvotes = data.new_upvotes;
            } else if (targetType === 'answer') {
                const ans = activeAnswers.value.find(a => a.id === targetId);
                if (ans) ans.upvotes = data.new_upvotes;
            }
            userVotes.value[`${targetType}_${targetId}`] = data.current_vote;
        }
    } catch {}
};

const hasVoted = (id, type, val) => {
    return userVotes.value[`${type}_${id}`] === val; // simplistic local tracking
};

const truncate = (str, len) => str.length > len ? str.substring(0, len) + '...' : str;

const formatDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const diff = Date.now() - d.getTime();
  if (diff < 86400000) return 'сегодня';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};
</script>

<style scoped>
.community-view { padding-bottom: 24px; animation: slideUp 0.3s; }

/* HEADER / TABS */
.com-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
.h-scroll { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; flex: 1; mask-image: linear-gradient(to right, black 85%, transparent 100%); -webkit-mask-image: linear-gradient(to right, black 85%, transparent 100%); }
.h-scroll::-webkit-scrollbar { display: none; }
.topic-pill { background: white; border: 1px solid var(--border-color); padding: 8px 16px; border-radius: var(--radius-full); font-size: 13px; font-weight: 700; color: var(--text-secondary); cursor: pointer; white-space: nowrap; transition: all 0.2s; }
.topic-pill:hover { border-color: var(--brand-primary); color: var(--brand-primary); }
.topic-pill.active { background: var(--brand-primary); color: white; border-color: var(--brand-primary); box-shadow: var(--shadow-sm); }

.ask-btn { background: var(--brand-primary); color: white; border: none; border-radius: var(--radius-full); padding: 0 20px; height: 40px; font-weight: 800; font-size: 13px; display: flex; align-items: center; gap: 6px; cursor: pointer; flex-shrink: 0; box-shadow: var(--shadow-red); transition: transform 0.2s; }
.ask-btn:hover { transform: translateY(-1px); }

/* LIST */
.q-list { display: flex; flex-direction: column; gap: 12px; }
.q-card { display: flex; gap: 16px; padding: 16px; border-radius: 16px; cursor: pointer; transition: all 0.2s; border: 1px solid var(--border-color); background: white; }
.q-card:hover { border-color: var(--brand-primary); box-shadow: var(--shadow-md); transform: translateY(-2px); }

.q-votes-mini { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-width: 48px; gap: 2px; }
.q-votes-mini .vote-count { font-size: 16px; font-weight: 900; color: #1E293B; }
.q-votes-mini .vote-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

.q-content { flex: 1; min-width: 0; }
.q-meta { display: flex; gap: 8px; align-items: center; margin-bottom: 6px; font-size: 11px; font-weight: 700; }
.q-topic { background: var(--bg-main); color: var(--text-secondary); padding: 2px 8px; border-radius: 6px; border: 1px solid var(--border-color); }
.q-author { color: var(--text-muted); }
.q-title { font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: var(--brand-navy); margin-bottom: 4px; line-height: 1.3; }
.q-text-prev { font-size: 14px; color: var(--text-secondary); line-height: 1.4; margin-bottom: 12px; }
.q-meta-btm { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--brand-primary); font-weight: 700; }

/* THREAD VIEW */
.thread-view { animation: fadeIn 0.3s; }
.back-btn { background: none; border: none; color: var(--text-secondary); font-weight: 700; font-size: 14px; display: flex; align-items: center; gap: 6px; cursor: pointer; margin-bottom: 16px; padding: 0; }
.back-btn:hover { color: var(--brand-primary); }

.question-full { display: flex; gap: 16px; padding: 20px; border-radius: 20px; margin-bottom: 24px; background: white; border: 1px solid var(--border-color); }
.q-votes { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.vote-up, .vote-down { background: none; border: none; color: var(--text-muted); font-size: 16px; cursor: pointer; padding: 4px; border-radius: 4px; transition: color 0.2s; }
.vote-up:hover { color: #10B981; background: #ECFDF5; }
.vote-down:hover { color: #EF4444; background: #FEF2F2; }
.vote-up.active { color: #10B981; }
.vote-down.active { color: #EF4444; }
.vote-count { font-weight: 900; font-size: 15px; color: var(--brand-navy); }

.q-content-wrap { flex: 1; }
.q-title-large { font-family: var(--font-heading); font-size: 20px; font-weight: 900; color: var(--brand-navy); margin-bottom: 12px; }
.q-text-large { font-size: 15px; color: var(--text-primary); line-height: 1.6; white-space: pre-wrap; margin-bottom: 16px; }

.q-actions { display: flex; gap: 12px; }
.reply-btn { background: var(--bg-main); color: var(--text-secondary); border: 1px solid var(--border-color); padding: 6px 16px; border-radius: var(--radius-md); font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; }
.reply-btn:hover { background: var(--brand-primary); color: white; border-color: var(--brand-primary); }
.reply-btn.sm { padding: 4px 12px; font-size: 11px; }

.answers-section { border-top: 1px solid var(--border-color); padding-top: 20px; }
.answers-title { font-size: 16px; font-weight: 800; color: var(--brand-navy); margin-bottom: 8px; font-family: var(--font-heading); }
.no-answers { color: var(--text-muted); font-size: 14px; text-align: center; padding: 28px 0; border: 1px dashed var(--border-color); border-radius: 12px; }

/* MODALS */
.modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 2000; padding: 20px; }
.modal-card { background: white; padding: 24px; border-radius: 24px; width: 100%; max-width: 500px; box-shadow: var(--shadow-lg); }
.modal-title { font-family: var(--font-heading); font-size: 20px; font-weight: 800; margin-bottom: 20px; color: var(--brand-navy); }

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 700; color: var(--text-secondary); margin-bottom: 6px; }
.form-input, .form-select, .form-textarea { width: 100%; border: 1.5px solid var(--border-color); border-radius: var(--radius-md); padding: 12px; font-size: 14px; font-family: var(--font-body); transition: all 0.2s; background: var(--bg-main); }
.form-input:focus, .form-select:focus, .form-textarea:focus { outline: none; border-color: var(--brand-primary); background: white; box-shadow: 0 0 0 3px rgba(227,6,19,0.1); }

.modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
.btn { padding: 10px 20px; border-radius: var(--radius-full); font-weight: 800; font-size: 14px; cursor: pointer; border: none; transition: 0.2s; }
.btn-secondary { background: var(--bg-main); color: var(--text-secondary); border: 1px solid var(--border-color); }
.btn-secondary:hover { background: #E2E8F0; }
.btn-primary { background: var(--brand-primary); color: white; box-shadow: var(--shadow-red); }
.btn-primary:hover { background: var(--brand-primary-dark); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* UTILS */
.shimmer { background: linear-gradient(90deg, #F1F5F9 25%, #E9EEF5 50%, #F1F5F9 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
.skeleton .sk-line { height: 14px; border-radius: 8px; } .skeleton .long { width: 80%; } .skeleton .short { width: 40%; }
@keyframes shimmer { to { background-position: -200% 0; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>
