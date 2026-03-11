<template>
  <div class="ai-view">
    <!-- Header -->
    <header class="ai-header">
      <div class="ai-branding">
        <div class="ai-logo-circle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
        </div>
        <div class="ai-title-wrap">
          <h1 class="ai-title">Farovon AI</h1>
          <p class="ai-status">Онлайн • Твой персональный помощник</p>
        </div>
      </div>
    </header>

    <!-- Chat Messages Area -->
    <div class="chat-container" ref="chatBox">
      <div v-for="(msg, idx) in messages" :key="idx" :class="['message-row', msg.role]">
        <!-- AI Avatar -->
        <div v-if="msg.role === 'ai'" class="ai-avatar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
        </div>

        <div class="message-bubble">
          <div class="message-text">{{ msg.text }}</div>
          
          <!-- Interactive Course Cards -->
          <div v-if="msg.courses && msg.courses.length > 0" class="course-suggestions">
            <div 
              v-for="course in msg.courses" 
              :key="course.id" 
              class="ai-course-card"
              @click="$router.push(`/dashboard/course/${course.id}`)"
            >
              <div class="course-card-img" :style="{ backgroundImage: `url(${course.cover_url})` }"></div>
              <div class="course-card-info">
                <h4 class="course-card-title">{{ course.title }}</h4>
                <div class="course-card-footer">
                  <span class="view-btn">Перейти к обучению</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Typing Indicator -->
      <div v-if="isTyping" class="message-row ai">
        <div class="ai-avatar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
        </div>
        <div class="message-bubble typing">
          <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <footer class="input-area">
      <div class="input-wrapper">
        <textarea 
          v-model="userInput" 
          placeholder="Спроси меня о курсах..." 
          @keydown.enter.prevent="sendMessage"
          rows="1"
          ref="inputField"
        ></textarea>
        <button class="send-btn" :disabled="!userInput.trim()" @click="sendMessage">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';

const messages = ref([
  { 
    role: 'ai', 
    text: 'Привет! Я Farovon AI. Чем могу помочь? Я знаю все о компании и могу направить вас по этой платформе' 
  }
]);

const userInput = ref('');
const isTyping = ref(false);
const chatBox = ref(null);

const coursesMock = [
  {
    id: 3,
    title: 'Корпоративная культура',
    cover_url: 'https://res.cloudinary.com/dlmnievol/image/upload/v1772823610/farovon/courses/covers/photo_2026-03-06_23_59_25_1772823608879.jpg'
  },
  {
    id: 1,
    title: 'Основы продаж',
    cover_url: 'https://images.unsplash.com/photo-1556742049-02e53695219e?q=80&w=400&auto=format&fit=crop'
  }
];

const scrollToBottom = () => {
  nextTick(() => {
    if (chatBox.value) {
      chatBox.value.scrollTop = chatBox.value.scrollHeight;
    }
  });
};

const sendMessage = () => {
  const text = userInput.value.trim();
  if (!text) return;

  messages.value.push({ role: 'user', text });
  userInput.value = '';
  scrollToBottom();

  // Simulate AI logic
  isTyping.value = true;
  scrollToBottom();

  setTimeout(() => {
    isTyping.value = false;
    let responseText = 'Я пока только учусь, но скоро смогу отвечать на любые вопросы! Пока я могу только показать список курсов.';
    let responseCourses = [];

    const lowerText = text.toLowerCase();
    const courseKeywords = ['курс', 'обучение', 'учит', 'каталог', 'че есть', 'что есть', 'пройти', 'список'];
    
    if (courseKeywords.some(kw => lowerText.includes(kw))) {
      responseText = 'Конечно! На данный момент у нас есть несколько отличных курсов, которые помогут тебе в развитии:';
      responseCourses = coursesMock;
    }

    messages.value.push({
      role: 'ai',
      text: responseText,
      courses: responseCourses
    });
    scrollToBottom();
  }, 1500);
};

onMounted(() => {
  scrollToBottom();
});
</script>

<style scoped>
.ai-view {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px - 130px); /* 64px header + ~130px for dock area/padding */
  background: white;
  position: relative;
  border-radius: 24px 24px 0 0;
  overflow: hidden;
  box-shadow: 0 -10px 40px rgba(0,0,0,0.03);
}

@media (min-width: 768px) {
  .ai-view {
    height: calc(100vh - 48px);
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid var(--border-color);
    background: white;
  }
}

.ai-header {
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
  z-index: 10;
}

.ai-branding {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-logo-circle {
  width: 40px;
  height: 40px;
  background: var(--brand-primary);
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-title-wrap {
  display: flex;
  flex-direction: column;
}

.ai-title {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  color: var(--brand-navy);
  margin: 0;
}

.ai-status {
  font-size: 11px;
  font-weight: 600;
  color: #10B981;
  margin: 0;
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  scroll-behavior: smooth;
}

.message-row {
  display: flex;
  gap: 10px;
  max-width: 85%;
}

.message-row.ai {
  align-self: flex-start;
}

.message-row.user {
  align-self: flex-end;
  flex-direction: row-reverse;
  max-width: 75%;
}

.ai-avatar {
  width: 32px;
  height: 32px;
  background: var(--brand-navy);
  color: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-bubble {
  padding: 14px 18px;
  border-radius: 20px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--brand-navy);
  background: white;
  border: 1px solid var(--border-color);
  position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}

.user .message-bubble {
  background: var(--brand-primary);
  color: white;
  border: none;
  border-bottom-right-radius: 4px;
}

.ai .message-bubble {
  border-bottom-left-radius: 4px;
  background: #F8FAFC;
}

.course-suggestions {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ai-course-card {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  width: 240px;
}

.ai-course-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--brand-primary);
}

.course-card-img {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.course-card-info {
  flex: 1;
  min-width: 0;
}

.course-card-title {
  font-size: 13px;
  font-weight: 800;
  margin: 0 0 4px 0;
  color: var(--brand-navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.view-btn {
  font-size: 11px;
  font-weight: 700;
  color: var(--brand-primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.typing {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 12px 16px;
}

.dot {
  width: 6px;
  height: 6px;
  background: #CBD5E1;
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out;
}

.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-6px); }
}

.input-area {
  padding: 16px 20px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background: white;
  border-top: 1px solid var(--border-color);
  flex-shrink: 0;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  background: var(--bg-main);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 8px 8px 8px 16px;
  transition: border-color 0.2s;
}

.input-wrapper:focus-within {
  border-color: var(--brand-primary);
}

textarea {
  flex: 1;
  background: transparent;
  border: none;
  resize: none;
  max-height: 120px;
  font-family: var(--font-body);
  font-size: 15px;
  padding: 8px 0;
  color: var(--brand-navy);
}

textarea:focus {
  outline: none;
}

.send-btn {
  width: 40px;
  height: 40px;
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-btn:active {
  transform: scale(0.9);
}
</style>
