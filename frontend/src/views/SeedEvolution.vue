<template>
  <div class="seed-page">
    <!-- Header with Progress Scale -->
    <header class="seed-header">
      <button class="back-btn" @click="$router.back()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      
      <div class="progress-scale">
        <div class="scale-line"></div>
        <div 
          v-for="step in SEED_LEVELS" 
          :key="step.level"
          class="scale-dot"
          :class="{ 
            active: currentViewLevel === step.level,
            completed: userLevel >= step.level,
            future: userLevel < step.level 
          }"
          @click="scrollToLevel(step.level)"
        >
          <div v-if="currentViewLevel === step.level" class="dot-glow"></div>
          <span class="dot-num">{{ step.level }}</span>
        </div>
      </div>
      
      <div class="header-spacer"></div>
    </header>

    <!-- Swipeable Content Area -->
    <div 
      class="seed-slider-container" 
      @touchstart="handleTouchStart" 
      @touchend="handleTouchEnd"
    >
      <!-- Side Navigation Buttons -->
      <button 
        v-if="currentViewLevel > 1" 
        class="side-nav-btn prev" 
        @click="scrollToLevel(currentViewLevel - 1)"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="15 18 9 12 15 6"/></svg>
      </button>

      <button 
        v-if="currentViewLevel < 7" 
        class="side-nav-btn next" 
        @click="scrollToLevel(currentViewLevel + 1)"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="9 18 15 12 9 6"/></svg>
      </button>

      <transition :name="slideDirection">
        <div :key="currentViewLevel" class="seed-slide">
          
          <!-- Visual Asset -->
          <div class="visual-container">
            <div class="asset-wrapper" :class="{ 'locked': isLocked(currentViewLevel) }">
              <img :src="getAssetPath(currentViewLevel)" :alt="activeLevelData.title" class="seed-asset" />
              <div v-if="isLocked(currentViewLevel)" class="lock-overlay">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
            </div>
          </div>

          <!-- Description Block -->
          <div class="description-block">
            <h1 class="level-title">{{ activeLevelData.title }}</h1>
            <p class="status-name">{{ activeLevelData.status }}</p>
            
            <div class="criteria-card">
              <h4 class="criteria-label">Условия прохождения:</h4>
              <p class="criteria-text">{{ activeLevelData.criteria }}</p>
            </div>
          </div>

        </div>
      </transition>
    </div>

    <!-- Footer Action -->
    <footer class="seed-footer">
      <button 
        class="action-btn" 
        :class="{ 'btn-locked': isLocked(currentViewLevel) }"
        :disabled="isLocked(currentViewLevel)"
        @click="handleAction"
      >
        <template v-if="isLocked(currentViewLevel)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="margin-right:8px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Заблокировано
        </template>
        <template v-else-if="currentViewLevel === userLevel">
          Перейти к обучению
        </template>
        <template v-else>
          Этап пройден
        </template>
      </button>
    </footer>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../store';
import { SEED_LEVELS } from '../constants/seedLevels';

const router = useRouter();
const userLevel = ref(store.user?.seed_level || 1);
const currentViewLevel = ref(userLevel.value);
const slideDirection = ref('slide-right');

const activeLevelData = computed(() => SEED_LEVELS.find(l => l.level === currentViewLevel.value));

const isLocked = (level) => level > userLevel.value;

const getAssetPath = (level) => {
  return new URL(`../assets/${level}.png`, import.meta.url).href;
};

const scrollToLevel = (level) => {
  if (level === currentViewLevel.value) return;
  slideDirection.value = level > currentViewLevel.value ? 'slide-left' : 'slide-right';
  currentViewLevel.value = level;
};

// Touch handling for swipes
let touchStartX = 0;
const handleTouchStart = (e) => {
  touchStartX = e.touches[0].clientX;
};
const handleTouchEnd = (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const deltaX = touchEndX - touchStartX;
  if (Math.abs(deltaX) > 50) {
    if (deltaX > 0 && currentViewLevel.value > 1) {
      scrollToLevel(currentViewLevel.value - 1);
    } else if (deltaX < 0 && currentViewLevel.value < 7) {
      scrollToLevel(currentViewLevel.value + 1);
    }
  }
};

const handleAction = () => {
    if (currentViewLevel.value === 1) router.push('/dashboard/profile'); // Just as example
    else router.push('/dashboard/courses');
};
</script>

<style scoped>
.seed-page {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: #F8FAFC;
  display: flex;
  flex-direction: column;
  z-index: 1001;
  font-family: var(--font-body);
}

.seed-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: white;
  border-bottom: 1px solid #E2E8F0;
}

.back-btn {
  background: #F1F5F9;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1E293B;
  cursor: pointer;
}

.progress-scale {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.scale-line {
  position: absolute;
  top: 50%;
  left: 20px;
  right: 20px;
  height: 2px;
  background: #E2E8F0;
  z-index: 1;
}

.scale-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: white;
  border: 2px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 800;
  color: #94A3B8;
  cursor: pointer;
  position: relative;
  z-index: 2;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.scale-dot.completed {
  background: #E30613;
  border-color: #E30613;
  color: white;
}

.scale-dot.active {
  border-color: #E30613;
  color: #E30613;
  transform: scale(1.1);
}

.dot-glow {
  position: absolute;
  top: -4px; left: -4px; right: -4px; bottom: -4px;
  border-radius: 50%;
  background: rgba(227, 6, 19, 0.15);
  animation: pulse 2s infinite;
}

.scale-dot.future {
  opacity: 0.5;
}

.seed-slider-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  padding: 20px 24px;
  user-select: none;
  touch-action: pan-y pinch-zoom;
}

.seed-slide {
  position: absolute;
  top: 40px; left: 24px; right: 24px; bottom: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.visual-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.asset-wrapper {
  position: relative;
  width: 480px;
  height: 480px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.seed-asset {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transition: all 0.5s ease;
  filter: drop-shadow(0 20px 40px rgba(0,0,0,0.1));
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
}

.asset-wrapper.locked .seed-asset {
  filter: blur(8px) brightness(0.85);
  opacity: 0.6;
  animation: none;
}

.lock-overlay {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.2);
  width: 90px; height: 90px;
  border-radius: 50%;
  display: flex;
  align-items: center; justify-content: center;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  z-index: 10;
}

.description-block {
  text-align: center;
  width: 100%;
  max-width: 440px;
  margin-top: 10px;
  perspective: 1200px;
  z-index: 5;
}

.level-title {
  font-family: var(--font-heading);
  font-size: 34px;
  font-weight: 1000;
  color: #1E293B;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
}

.status-name {
  font-size: 18px;
  font-weight: 800;
  color: #E30613;
  margin-bottom: 24px;
  letter-spacing: 0.1em;
  opacity: 0.9;
}

.criteria-card {
  background: white;
  padding: 24px;
  border-radius: 24px;
  border: 1.5px solid #F1F5F9;
  text-align: left;
  box-shadow: 0 15px 35px -5px rgba(0, 0, 0, 0.05);
  transform: translateZ(20px);
}

.criteria-label {
  font-size: 11px;
  font-weight: 900;
  color: #94A3B8;
  text-transform: uppercase;
  margin-bottom: 12px;
  letter-spacing: 0.1em;
  display: block;
}

.criteria-text {
  font-size: 15px;
  line-height: 1.6;
  color: #2D3748;
  font-weight: 600;
}

.seed-footer {
  padding: 24px;
  padding-bottom: calc(24px + env(safe-area-inset-bottom));
  background: white;
  border-top: 1px solid #F1F5F9;
  box-shadow: 0 -10px 30px rgba(0,0,0,0.02);
}

.action-btn {
  width: 100%;
  height: 60px;
  background: #E30613;
  color: white;
  border: none;
  border-radius: 18px;
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 900;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px rgba(227, 6, 19, 0.2);
}

.action-btn:active { transform: scale(0.97); opacity: 0.9; }

.action-btn.btn-locked {
  background: #E2E8F0;
  color: #94A3B8;
  cursor: not-allowed;
  box-shadow: none;
}

/* Animations - Page Flip Style */
@keyframes pulse {
  0% { transform: scale(1); opacity: 0.4; }
  50% { transform: scale(1.6); opacity: 0; }
  100% { transform: scale(1); opacity: 0.4; }
}

.slide-left-enter-active, .slide-left-leave-active,
.slide-right-enter-active, .slide-right-leave-active {
  transition: all 0.6s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.slide-left-enter-from { 
  transform: translateX(100%) rotateY(-60deg); 
  opacity: 0; 
  transform-origin: right center;
}
.slide-left-leave-to { 
  transform: translateX(-100%) rotateY(60deg); 
  opacity: 0; 
  transform-origin: left center;
}

.slide-right-enter-from { 
  transform: translateX(-100%) rotateY(60deg); 
  opacity: 0; 
  transform-origin: left center;
}
.slide-right-leave-to { 
  transform: translateX(100%) rotateY(-60deg); 
  opacity: 0; 
  transform-origin: right center;
}

.header-spacer { width: 40px; }

/* Side Navigation Buttons */
.side-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1E293B;
  cursor: pointer;
  z-index: 20;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  transition: all 0.2s;
}

.side-nav-btn:hover {
  border-color: #E30613;
  color: #E30613;
  box-shadow: 0 6px 16px rgba(227, 6, 19, 0.1);
}

.side-nav-btn:active {
  transform: translateY(-50%) scale(0.9);
}

.side-nav-btn.prev {
  left: 12px;
}

.side-nav-btn.next {
  right: 12px;
}

/* Ensure slider content doesn't get obscured */
.seed-slide {
  z-index: 10;
}
</style>
