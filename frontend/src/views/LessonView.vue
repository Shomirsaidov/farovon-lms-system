<template>
  <div class="lesson-workspace">
    <!-- Header -->
    <header class="lesson-header">
      <div class="header-inner">
        <button class="back-btn" @click="$router.back()" aria-label="Назад">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div class="header-title-wrap">
          <h1 class="header-title">{{ lesson?.title || 'Загрузка урока...' }}</h1>
          <div class="header-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M12 12L2.1 12.1"/><path d="M12 12v9.9"/><path d="M12 12l7.1-7.1"/></svg>
            <span>Interactive Tutor</span>
          </div>
        </div>
        <div class="header-actions">
          <div class="status-indicator" :class="{ connecting: isStreaming, online: !isStreaming && messages.length > 0 }">
            <span class="dot"></span>
            <span class="status-text">{{ statusText }}</span>
          </div>
        </div>
      </div>
    </header>

    <!-- Chat Area -->
    <main class="chat-area" ref="chatScroll">
      <div class="chat-container">
        
        <!-- Welcome Block -->
        <div v-if="messages.length === 0 && !loading" class="welcome-block">
          <div class="ai-avatar-large">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M12 12L2.1 12.1"/><path d="M12 12v9.9"/><path d="M12 12l7.1-7.1"/></svg>
          </div>
          <h2 class="welcome-title">Ваш ИИ-наставник готов</h2>
          <p class="welcome-desc">Я помогу вам разобраться в теме «{{ lesson?.title }}» и отвечу на любые вопросы по материалам.</p>
          <button class="start-chat-btn" @click="startLesson">
            Начать обучение
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>

        <!-- Messages -->
        <div v-for="(msg, idx) in messages" :key="idx" :class="['message-row', msg.role]">
          <div class="message-bubble" :class="{ 'ai-bubble': msg.role === 'assistant' }">
            <div v-if="msg.text" class="message-text" v-html="renderMarkdown(msg.text)"></div>
            
            <!-- Cards (Structured content) -->
            <div v-if="msg.cards?.length" class="message-cards">
              <div v-for="(card, cIdx) in msg.cards" :key="idx + '_' + cIdx" class="card-item">
                
                <!-- Roadmap -->
                <div v-if="card.type === 'lesson_roadmap'" class="lesson-card roadmap-card">
                   <div class="card-header">
                     <div class="roadmap-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg></div>
                     <span class="card-title">{{ card.data.title }}</span>
                     <span class="roadmap-progress">{{ card.data.progress }}</span>
                   </div>
                   <div class="roadmap-list">
                     <div v-for="(step, sIdx) in card.data.sections" :key="sIdx" class="roadmap-step" :class="{ active: sIdx === 0 }">
                       <span class="step-dot"></span>
                       <span class="step-text">{{ step }}</span>
                     </div>
                   </div>
                </div>

                <!-- Key Insight / Real World Example / Common Mistake -->
                <div v-else-if="['key_insight', 'real_world_example', 'common_mistake'].includes(card.type)" 
                     class="lesson-card info-card" :class="card.type">
                   <div class="card-header">
                      <div class="info-icon">
                        <svg v-if="card.type === 'key_insight'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                        <svg v-else-if="card.type === 'real_world_example'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      </div>
                      <span class="card-title">{{ card.data.title }}</span>
                   </div>
                   <div class="card-body">{{ card.data.content }}</div>
                </div>

                <!-- Material Card -->
                <div v-else-if="card.type === 'material'" class="lesson-card material-card">
                   <div class="card-icon-wrap material-icon">
                     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                   </div>
                   <div class="card-content">
                     <h4 class="card-title">{{ card.data.title }}</h4>
                     <div class="card-format-tag">{{ card.data.format || 'Документ' }}</div>
                   </div>
                   <a :href="card.data.url" target="_blank" class="btn-material" @click="logMaterialActivity">Открыть</a>
                </div>

                <!-- Process Step Card -->
                <div v-else-if="card.type === 'process_step'" class="lesson-card process-card">
                   <div class="card-header">
                     <span class="step-num">{{ card.data.title }}</span>
                     <span class="machine-name">{{ card.data.machine }}</span>
                   </div>
                   <div class="process-list">
                     <div v-for="(func, fIdx) in card.data.functions" :key="fIdx" class="process-item">
                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                       <span>{{ func }}</span>
                     </div>
                   </div>
                </div>

                <!-- Quick Quiz / Final Quiz -->
                <div v-else-if="card.type === 'quick_quiz' || card.type === 'quiz' || card.type === 'final_quiz'" class="lesson-card quiz-card">
                   <!-- Final Quiz (Multi-question support) -->
                   <div v-if="card.data.questions && card.data.questions.length">
                      <div v-for="(q, qIdx) in card.data.questions" :key="qIdx" class="multi-quiz-item">
                        <div class="quiz-header">
                          <div class="card-icon-wrap quiz-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
                          <h4 class="card-title">{{ q.question }}</h4>
                        </div>
                        <div class="quiz-options">
                          <button v-for="(opt, oIdx) in q.options" :key="oIdx" class="quiz-option" 
                                  @click="handleQuizAnswer(card.id, opt)" :disabled="card.answered">
                            {{ opt }}
                          </button>
                        </div>
                      </div>
                   </div>

                   <!-- Quick Quiz (Single question support) -->
                   <div v-else>
                      <div class="quiz-header">
                        <div class="card-icon-wrap quiz-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
                        <h4 class="card-title">{{ card.data.question }}</h4>
                      </div>
                      <div class="quiz-options">
                        <button v-for="(opt, oIdx) in (card.data.options || [])" :key="oIdx" class="quiz-option" 
                                @click="handleQuizAnswer(card.id, opt)" :disabled="card.answered">
                          {{ opt }}
                        </button>
                      </div>
                   </div>
                </div>

                <!-- Reflection Card -->
                <div v-else-if="card.type === 'reflection'" class="lesson-card info-card reflection">
                   <div class="card-header">
                     <div class="info-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
                     <span class="card-title">Размышление</span>
                   </div>
                   <div class="card-body">{{ card.data.prompt }}</div>
                   <div class="card-footer" v-if="card.data.actions && card.data.actions.length">
                     <button v-for="action in card.data.actions" :key="action" class="menu-action-btn" @click="sendMessage(action)">
                       <span class="action-text">{{ action }}</span>
                       <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                     </button>
                   </div>
                   <div v-else class="card-footer">
                     <span style="font-size: 13px; color: var(--text-muted); font-weight: 600;">Нет доступных опций</span>
                   </div>
                </div>

                <!-- Summaries -->
                <div v-else-if="['section_summary', 'lesson_summary'].includes(card.type)" class="lesson-card summary-card">
                   <div class="card-header">
                     <div class="summary-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
                     <span class="card-title">{{ card.data.title }}</span>
                   </div>
                   <div class="summary-list">
                     <div v-for="(point, pIdx) in (card.data.points || card.data.key_points)" :key="pIdx" class="summary-item">
                       <span class="bullet"></span>
                       <span>{{ point }}</span>
                     </div>
                   </div>
                </div>

                <!-- Lesson Completed -->
                <div v-else-if="card.type === 'lesson_completed'" class="lesson-card success-card">
                   <div class="success-header">
                      <div class="trophy-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg></div>
                      <h3 class="success-title">{{ card.data.title }}</h3>
                      <div class="success-score">Результат: {{ card.data.score }}</div>
                   </div>
                   <div class="skills-list">
                     <span v-for="skill in card.data.skills_gained" :key="skill" class="skill-tag">{{ skill }}</span>
                   </div>
                   <div class="success-actions">
                     <button class="btn-primary full-width" @click="$router.push(lesson.course_id ? `/course/${lesson.course_id}` : '/dashboard')">К следующему уроку</button>
                   </div>
                </div>

                <!-- Coins Earned -->
                <div v-else-if="card.type === 'coin_earned'" class="lesson-card coin-card">
                   <img src="../assets/coin.png" class="coin-icon-img" alt="Farovon Coin" />
                   <div class="coin-info">
                     <div class="coin-amount">+{{ card.data.amount }}</div>
                     <div class="coin-label">Farovon Coins</div>
                   </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        <!-- Streaming message placeholder -->
        <div v-if="streamingText" class="message-row assistant">
          <div class="message-bubble ai-bubble">
            <div class="message-text" v-html="renderMarkdown(streamingText)"></div>
            <span class="streaming-cursor"></span>
          </div>
        </div>

      </div>
    </main>

    <!-- Controls -->
    <footer class="lesson-controls">
      <div class="controls-inner">
        <div class="input-wrap">
          <input 
            v-model="userInput" 
            @keyup.enter="sendMessage" 
            placeholder="Задайте вопрос по уроку..." 
            :disabled="isStreaming || !lesson"
          />
          <button class="send-btn" @click="sendMessage" :disabled="!userInput.trim() || isStreaming">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from 'vue';
import { useRoute } from 'vue-router';
import { store } from '../store';
import { marked } from 'marked';

const route = useRoute();
const lesson = ref(null);
const loading = ref(true);
const userInput = ref('');
const messages = ref([]);
const isStreaming = ref(false);
const streamingText = ref('');
const chatScroll = ref(null);
const startTime = ref(Date.now());

// Track duration on unmount
import { onUnmounted } from 'vue';
onUnmounted(() => {
  const duration = Math.floor((Date.now() - startTime.value) / 1000);
  if (duration > 10) { // Only log if > 10s
    fetch(`http://${window.location.hostname}:5001/api/analytics/time`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: store.user?.id || store.user?.userId, 
        duration_seconds: duration,
        media_type: 'lesson'
      })
    }).catch(err => console.error("Time track error:", err));
  }
});

const statusText = computed(() => {
  if (isStreaming.value) return 'Наставник пишет...';
  if (!lesson.value) return 'Загрузка...';
  return 'В сети';
});

const logMaterialActivity = () => {
    fetch(`http://${window.location.hostname}:5001/api/analytics/activity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: store.user?.id || store.user?.userId, score: 3 })
    }).catch(err => console.error("Material activity log error:", err));
};

const startLesson = async () => {
  if (messages.value.length > 0) return;
  sendMessage('/start_lesson');
};

const sendMessage = async (overrideInput = null) => {
  const text = (typeof overrideInput === 'string' ? overrideInput : userInput.value).trim();
  if (!text || isStreaming.value) return;

  if (typeof overrideInput !== 'string') {
    messages.value.push({ role: 'user', text });
    userInput.value = '';
  }

  isStreaming.value = true;
  streamingText.value = '';
  await scrollToBottom();

  try {
    const response = await fetch(`http://${window.location.hostname}:5001/api/ai/lesson/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        lesson_id: route.params.id,
        user_id: store.user?.id,
        history: messages.value.map(m => {
          let fullContent = m.text || '';
          if (m.cards && m.cards.length) {
            fullContent += '\n\n' + m.cards.map(c => `<CARDS type="${c.type}">${JSON.stringify(c.data)}</CARDS>`).join('\n');
          }
          return { role: m.role, content: fullContent };
        })
      })
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let currentCards = [];

    let lineBuffer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        if (lineBuffer) processLine(lineBuffer);
        break;
      }

      lineBuffer += decoder.decode(value, { stream: true });
      const lines = lineBuffer.split('\n');
      lineBuffer = lines.pop();

      for (const line of lines) {
        processLine(line);
      }
    }

    function processLine(line) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) return;
      
      try {
        const payload = JSON.parse(trimmed.substring(6));
        if (payload.type === 'delta') {
          streamingText.value += payload.text;
          scrollToBottom();
        } else if (payload.type === 'cards') {
          currentCards.push(payload.card);
        } else if (payload.type === 'error') {
          alert(`AI Error: ${payload.message}`);
          isStreaming.value = false;
        } else if (payload.type === 'done') {
          const finishedCards = payload.cards || currentCards;
          messages.value.push({ 
            role: 'assistant', 
            text: payload.full_text,
            cards: finishedCards
          });
          
          let earnedCoins = 0;
          let isCompleted = false;
          
          for (const c of finishedCards) {
             if (c.type === 'coin_earned') {
                const amt = parseInt(c.data?.amount, 10);
                if (!isNaN(amt)) earnedCoins += amt;
             }
             if (c.type === 'lesson_completed') isCompleted = true;
          }
          
          if (isCompleted || earnedCoins > 0) {
             const uid = store.user?.id || store.user?.userId;
             fetch(`http://${window.location.hostname}:5001/api/users/${uid}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                   courseId: lesson.value?.course_id, 
                   lessonId: route.params.id, 
                   coins: earnedCoins 
                })
             }).then(res => res.json()).then(data => {
                if (data.success && store.user) {
                   store.user.coins = data.coins;
                   localStorage.setItem('farovon_user', JSON.stringify(store.user));
                }
             }).catch(err => console.error("Progress save error:", err));
          }

          streamingText.value = '';
          isStreaming.value = false;
          scrollToBottom();
        }
      } catch (e) {
        console.warn("JSON parse error on line:", trimmed, e);
      }
    }
  } catch (e) {
    console.error(e);
    isStreaming.value = false;
  }
};

const handleQuizAnswer = (quizId, answer) => {
  sendMessage(`Ответ на квиз: ${answer}`);
};

const renderMarkdown = (text) => marked.parse(text);

const scrollToBottom = async () => {
  await nextTick();
  if (chatScroll.value) {
    chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
  }
};

onMounted(async () => {
  try {
    const res = await fetch(`http://${window.location.hostname}:5001/api/courses/lesson/${route.params.id}`);
    if (res.ok) {
      lesson.value = await res.json();
    }
  } catch (e) { console.error(e); }
  finally { loading.value = false; }
});
</script>

<style scoped>
.lesson-workspace { display: flex; flex-direction: column; height: 100vh; background: var(--bg-main); overflow: hidden; }

.lesson-header {
  height: 72px; background: rgba(255, 255, 255, 0.82); backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-color); position: sticky; top: 0; z-index: 100;
  display: flex; align-items: center;
}

.header-inner { width: 100%; max-width: 1000px; margin: 0 auto; padding: 0 20px; display: flex; align-items: center; gap: 20px; }
.back-btn { width: 44px; height: 44px; border-radius: 14px; background: white; border: 1.5px solid var(--border-color); display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-secondary); transition: all 0.2s; }
.back-btn:hover { border-color: var(--brand-primary); color: var(--brand-primary); transform: translateX(-2px); }

.header-title-wrap { flex: 1; min-width: 0; }
.header-title { font-size: 18px; font-weight: 800; color: var(--brand-navy); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.header-badge { display: flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 800; color: var(--brand-primary); text-transform: uppercase; letter-spacing: 0.05em; }

.chat-area { flex: 1; overflow-y: auto; padding: 40px 0; background: #fdfdfe; }
.chat-container { width: 100%; max-width: 760px; margin: 0 auto; padding: 0 20px; }

.message-row { display: flex; margin-bottom: 32px; width: 100%; }
.message-row.user { justify-content: flex-end; }
.message-bubble { 
  max-width: 88%; padding: 22px 26px; border-radius: 30px; 
  font-size: 16px; line-height: 1.6; 
}
.user .message-bubble { 
  background: var(--brand-primary); color: white !important; border-bottom-right-radius: 8px;
}
.user .message-text, .user .message-text :deep(p), .user .message-text :deep(li), .user .message-text :deep(strong) { color: white !important; }
.ai-bubble { 
  background: white; border: 1.5px solid var(--border-color); 
  border-bottom-left-radius: 8px; color: var(--brand-navy);
}

.message-text :deep(p) { margin-bottom: 12px; }
.message-text :deep(p:last-child) { margin-bottom: 0; }

/* Roadmaps */
.roadmap-card { border-left: 4px solid var(--brand-primary); background: white; }
.roadmap-icon { color: var(--brand-primary); }
.roadmap-progress { margin-left: auto; font-size: 11px; font-weight: 800; color: var(--text-muted); background: var(--bg-main); padding: 4px 10px; border-radius: 8px; }
.roadmap-list { margin-top: 16px; display: flex; flex-direction: column; gap: 10px; }
.roadmap-step { display: flex; align-items: center; gap: 12px; opacity: 0.5; }
.roadmap-step.active { opacity: 1; font-weight: 800; color: var(--brand-primary); }
.step-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border-color); }
.active .step-dot { background: var(--brand-primary); position: relative; }
.active .step-dot::after { content: ''; position: absolute; inset: -4px; border: 1px solid var(--brand-primary); border-radius: 50%; animation: pulse 2s infinite; }

/* Info Cards */
.info-card { border-radius: 20px; border: 1.5px solid var(--border-color); overflow: hidden; }
.info-card.key_insight { background: #FEF2F2; border-color: #FEE2E2; }
.info-card.real_world_example { background: #F0F9FF; border-color: #E0F2FE; }
.info-card.common_mistake { background: #FFF7ED; border-color: #FFEDD5; }
.info-card.reflection { background: #F8FAFC; border-color: #F1F5F9; }

.info-icon { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: white; }
.key_insight .info-icon { color: var(--brand-primary); }
.real_world_example .info-icon { color: #0284C7; }
.common_mistake .info-icon { color: #EA580C; }

.card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.card-title { font-size: 15px; font-weight: 800; color: var(--brand-navy); margin: 0; }
.card-body { font-size: 14.5px; line-height: 1.6; color: var(--text-primary); }

.reflection .card-footer { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
.menu-action-btn {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; padding: 14px 16px; background: white;
  border: 1.5px solid var(--border-color); border-radius: 12px;
  font-family: inherit; font-size: 14px; font-weight: 700;
  color: var(--brand-navy); cursor: pointer; transition: all 0.2s;
  box-shadow: none;
}
.menu-action-btn:hover { background: var(--bg-main); border-color: #CBD5E1; }
.menu-action-btn .action-arrow { color: var(--text-muted); transition: transform 0.2s; }
.menu-action-btn:hover .action-arrow { color: var(--brand-navy); transform: translateX(4px); }

.material-card { display: flex; align-items: center; gap: 16px; border-color: var(--border-color); }
.card-format-tag { font-size: 10px; font-weight: 800; color: var(--brand-primary); text-transform: uppercase; margin-top: 2px; }
.btn-material { 
  background: var(--brand-navy); color: white; padding: 10px 18px; 
  border-radius: 12px; font-size: 14px; font-weight: 800; text-decoration: none;
}
.material-icon { width: 44px; height: 44px; border-radius: 12px; background: var(--brand-primary-light); color: var(--brand-primary); display: flex; align-items: center; justify-content: center; }

/* Process Card */
.process-card { background: #FFC107; color: #1e1e1e; border: 2px solid #FFB300; padding: 24px; }
.process-card .card-title { color: #1e1e1e !important; }
.process-card .machine-name { font-size: 18px; font-weight: 800; color: #1e1e1e; display: block; margin-top: 4px; margin-bottom: 20px; }
.process-item { display: flex; align-items: center; gap: 10px; font-size: 14px; margin-bottom: 8px; font-weight: 700; color: #333; }
.process-item svg { color: var(--brand-navy); }

/* Quiz */
.quiz-card { flex-direction: column; align-items: stretch; border-width: 2px; }
.multi-quiz-item { margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1.5px dashed var(--border-color); }
.multi-quiz-item:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
.quiz-options { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
.quiz-option { width: 100%; text-align: left; padding: 14px 16px; background: var(--bg-main); border: 1.5px solid var(--border-color); border-radius: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
.quiz-option:hover:not(:disabled) { border-color: var(--brand-primary); color: var(--brand-primary); transform: translateX(6px); background: white; }

/* Summaries */
.summary-card { border: 2px solid #F1F5F9; }
.summary-item { display: flex; align-items: center; gap: 10px; font-size: 14px; margin-top: 8px; }
.bullet { width: 6px; height: 6px; border-radius: 50%; background: #10B981; }

/* Success */
.success-card { text-align: center; padding: 40px 24px; border: 2px solid #A7F3D0; background: #F0FDF4; }
.trophy-icon { color: #F59E0B; margin-bottom: 16px; }
.success-title { font-size: 20px; font-weight: 800; margin-bottom: 24px; }
.skills-list { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 24px; }
.skill-tag { background: white; padding: 6px 12px; border-radius: 10px; font-size: 12px; border: 1px solid #D1FAE5; }

/* Coin */
.coin-card { display: flex; align-items: center; gap: 16px; background: #FFF7ED; border-color: #FFEDD5; }
.coin-icon-img { width: 48px; height: 48px; object-fit: contain; }
.coin-amount { font-size: 24px; font-weight: 900; color: #9A3412; }

/* Controls */
.lesson-controls { padding: 20px 0 40px; background: white; border-top: 1px solid var(--border-color); }
.controls-inner { max-width: 760px; margin: 0 auto; padding: 0 20px; }
.input-wrap { display: flex; align-items: center; background: var(--bg-main); border: 2px solid var(--border-color); border-radius: 20px; padding: 6px 6px 6px 20px; }
.input-wrap input { flex: 1; border: none; background: transparent; padding: 10px 0; outline: none; font-size: 16px; }
.send-btn { width: 44px; height: 44px; background: var(--brand-primary); color: white; border-radius: 16px; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }

.btn-primary.mini { height: 40px; padding: 0 20px; border-radius: 12px; background: var(--brand-navy); color: white; border: none; font-weight: 800; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
.btn-primary.mini.outline { background: white; color: var(--brand-navy); border: 2px solid var(--border-color); }
.btn-primary.full-width { width: 100%; height: 54px; background: var(--brand-primary); color: white; border-radius: 16px; border: none; font-weight: 800; cursor: pointer; }

.lesson-card { margin-top: 20px; padding: 20px; border-radius: 20px; border: 1.5px solid var(--border-color); background: white; transition: all 0.2s; }
.message-cards { display: flex; flex-direction: column; gap: 12px; }

@keyframes pulse { 0% { transform: scale(1); opacity: 0.5; } 100% { transform: scale(2.5); opacity: 0; } }
.streaming-cursor { display: inline-block; width: 2px; height: 18px; background: var(--brand-primary); vertical-align: middle; margin-left: 2px; animation: blink 1s infinite; }
@keyframes blink { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }

.welcome-block { text-align: center; padding: 60px 20px; }
.ai-avatar-large { width: 80px; height: 80px; background: var(--brand-primary); border-radius: 24px; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center; }
.start-chat-btn { background: var(--brand-primary); color: white; border: none; padding: 16px 32px; border-radius: 16px; font-weight: 800; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; transition: all 0.2s; }
.start-chat-btn:hover { background: var(--brand-primary-dark); }
</style>
