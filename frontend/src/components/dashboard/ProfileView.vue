<template>
  <div class="profile-view">

    <!-- HERO PROFILE -->
    <section class="hero-box shadow-sm mb-6">
      <div class="hero-tint"></div>
      <div class="hero-main">
        <div class="avatar-master">
          <div class="avatar-circle-xl">
            <img v-if="store.user?.avatar_url" :src="store.user.avatar_url" class="avatar-img-xl" />
            <span v-else>{{ firstName?.charAt(0) }}</span>
          </div>
          <label class="avatar-edit-chip" for="p-avatar-input" :class="{ uploading }">
            <template v-if="!uploading">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </template>
            <div v-else class="tiny-spin"></div>
          </label>
          <input type="file" id="p-avatar-input" @change="handleAvatarUpload" accept="image/*" class="hide-me" />
        </div>

        <div class="user-intro">
          <h1 class="welcome-title">Привет, {{ firstName }}!</h1>
          <p class="user-sub">{{ store.user?.position_title || store.user?.registration_role || 'Коллега' }}</p>
        </div>

        <div class="streak-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          8 дней ударно
        </div>
      </div>
    </section>

    <!-- CONTENT STACK (Matches UserProfile) -->
    <div class="profile-content-stack">
      
      <!-- Performance Stats -->
      <div class="stats-mini-grid">
        <div class="s-card">
          <div class="s-icon rank" style="background: transparent;"><img src="../../assets/coin.png" style="width: 44px; height: 44px; object-fit: contain;" alt="Coin" /></div>
          <div class="s-info">
            <span class="s-val">{{ store.user?.coins || 0 }}</span>
            <span class="s-lab">Монет</span>
          </div>
        </div>
        <div class="s-card clickable-stat" @click="$router.push('/dashboard/seed')">
          <div class="s-icon"><img :src="seedAsset" style="width: 80px; height: 80px; object-fit: contain;" /></div>
          <div class="s-info">
            <span class="s-val">{{ seedLabel }}</span>
            <span class="s-lab">Ваш статус</span>
          </div>
        </div>
      </div>
      
      <!-- Analytics Entry -->
      <div class="analytics-entry-card" @click="$router.push('/dashboard/analytics')">
        <div class="entry-main">
          <div class="entry-icon-box">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
          </div>
          <div class="entry-texts">
            <span class="entry-title">Мой прогресс</span>
            <span class="entry-sub">Аналитика и статистика</span>
          </div>
        </div>
        <div class="entry-arrow">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>


      <!-- Career Info -->
      <section class="p-card">
        <h2 class="p-heading">Ваш профиль</h2>
        <div class="p-rows">
          <div class="p-row">
            <span class="p-lab">Должность</span>
            <span class="p-val">{{ store.user?.position_title || '—' }}</span>
          </div>
          <div class="p-row">
            <span class="p-lab">Локация</span>
            <span class="p-val">{{ store.user?.location_name || '—' }}</span>
          </div>
          <div class="p-row no-border">
            <span class="p-lab">Статус</span>
            <span class="p-status" :class="store.user?.status?.toLowerCase()">
              {{ store.user?.status === 'Intern' ? 'Стажер' : 'В штате' }}
            </span>
          </div>
        </div>
      </section>

      <!-- Skills Info -->
      <section class="p-card">
        <div class="card-header-flex">
          <h2 class="p-heading no-margin">Навыки и интересы</h2>
          <button class="text-btn" @click="openModal">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Изменить
          </button>
        </div>

        <div v-if="!store.user?.interests?.length" class="empty-state">
          <p>Навыки не добавлены. Расскажите коллегам о своих сильных сторонах</p>
          <button class="btn-secondary-sm" @click="openModal">Настроить навыки</button>
        </div>
        <div v-else class="p-tags">
          <span v-for="skill in store.user.interests" :key="skill.id" class="p-tag">{{ skill.name }}</span>
        </div>
      </section>

      <!-- Marketplace Banner -->
      <div class="marketplace-banner card shadow-sm" @click="$router.push('/dashboard/marketplace')">
        <div class="banner-content">
          <h3 class="banner-title">Магазин подарков</h3>
          <p class="banner-text">Обменяйте Farovon Coins на брендированный мерч компании</p>
          <div class="banner-btn">
            За покупками
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div class="banner-visual">
          <img src="../../assets/coin.png" class="floating-coin" alt="Coins" />
          <div class="visual-glow"></div>
        </div>
      </div>

      <!-- Certificates -->
      <section class="p-card cert-section">
        <UserCertificates :certificates="certificates" :userName="store.user?.full_name" />
      </section>

      <!-- Accountability / Log out -->
      <div class="p-foot">
        <button class="logout-wide" @click="store.logout()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Выйти из аккаунта
        </button>
      </div>

    </div>

    <!-- SKILL MODAL (BOTTOM SHEET) -->
    <teleport to="body">
      <transition name="sheet">
        <div v-if="showModal" class="sheet-overlay" @click.self="closeModal">
          <div class="sheet-box">
            <div class="sheet-grabber"></div>
            <div class="sheet-head">
              <h3>Навыки и интересы</h3>
              <button class="sheet-close-btn" @click="closeModal">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            
            <div class="sheet-body">
              <div v-if="loadingAll" class="sheet-loading-wrap">
                <div class="tiny-spin red"></div>
              </div>
              <div v-else class="sheet-grid">
                <button
                  v-for="skill in allSkills"
                  :key="skill.id"
                  class="sheet-pill"
                  :class="{ active: draft.includes(skill.id) }"
                  @click="toggleDraft(skill.id)"
                >
                  {{ skill.name }}
                </button>
              </div>
            </div>

            <div class="sheet-foot">
              <div class="selection-count">Выбрано: <b>{{ draft.length }}</b></div>
              <button class="btn-primary-full" :disabled="saving" @click="saveSkills">
                <span v-if="!saving">Сохранить выбор</span>
                <div v-else class="tiny-spin white"></div>
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { store } from '../../store';
import UserCertificates from '../profile/UserCertificates.vue';
import { SEED_LEVELS } from '../../constants/seedLevels';

const firstName = computed(() => store.user?.full_name?.split(' ')[0] || 'Коллега');

const currentSeedLevel = computed(() => store.user?.seed_level || 1);
const activeSeed = computed(() => SEED_LEVELS.find(l => l.level === currentSeedLevel.value) || SEED_LEVELS[0]);
const seedLabel = computed(() => activeSeed.value.title);
const seedAsset = computed(() => new URL(`../../assets/${activeSeed.value.image}`, import.meta.url).href);

const showModal = ref(false);
const allSkills = ref([]);
const draft = ref([]);
const loadingAll = ref(false);
const saving = ref(false);
const uploading = ref(false);
const certificates = ref([]);

const openModal = async () => {
  showModal.value = true;
  draft.value = (store.user?.interests || []).map(i => i.id);
  if (allSkills.value.length === 0) {
    loadingAll.value = true;
    try {
      const res = await fetch('http://localhost:5001/api/interests');
      allSkills.value = await res.json();
    } catch (e) { console.error(e); }
    finally { loadingAll.value = false; }
  }
};

const closeModal = () => { showModal.value = false; };
const toggleDraft = (id) => {
  const idx = draft.value.indexOf(id);
  if (idx > -1) draft.value.splice(idx, 1);
  else draft.value.push(id);
};

const saveSkills = async () => {
  if (saving.value) return;
  saving.value = true;
  try {
    const res = await fetch(`http://localhost:5001/api/users/${store.user.id}/interests`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interest_ids: draft.value })
    });
    const data = await res.json();
    if (res.ok) {
      store.user.interests = data.interests;
      localStorage.setItem('farovon_user', JSON.stringify(store.user));
      closeModal();
    }
  } catch (e) { console.error(e); }
  finally { saving.value = false; }
};

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0];
  if (!file || uploading.value) return;
  uploading.value = true;
  try {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await fetch(`http://localhost:5001/api/users/${store.user.id}/avatar`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (res.ok) {
      store.user.avatar_url = data.avatar_url;
      localStorage.setItem('farovon_user', JSON.stringify(store.user));
    } else { alert(data.error); }
  } catch (e) { alert('Ошибка при загрузке'); }
  finally { uploading.value = false; event.target.value = ''; }
};

onMounted(async () => {
  if (store.user && !store.user.id && store.user.userId) {
      store.user.id = store.user.userId;
  }
  if (store.user && store.user.id) {
      try {
          const res = await fetch(`http://localhost:5001/api/users/${store.user.id}/certificates`);
          if (res.ok) certificates.value = await res.json();
      } catch (e) {
          console.error('Failed to load certificates');
      }
  }
});
</script>

<style scoped>
.profile-view { padding-top: 4px; }

/* ── HERO BOX ────────────────────────────────────────── */
.hero-box {
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: 32px;
  overflow: hidden;
  position: relative;
}
.hero-tint {
  height: 100px;
  background-color: var(--brand-primary-light);
  background-image: radial-gradient(var(--brand-primary) 0.5px, transparent 0.5px);
  background-size: 16px 16px;
  opacity: 0.12;
}
.hero-main {
  margin-top: -50px;
  padding: 0 24px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.avatar-master { position: relative; margin-bottom: 20px; }
.avatar-circle-xl {
  width: 100px; height: 100px;
  border-radius: 50%;
  background: var(--brand-primary);
  color: white;
  border: 5px solid white;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-heading); font-size: 36px; font-weight: 900;
  overflow: hidden;
  box-shadow: 0 16px 32px -8px rgba(227, 6, 19, 0.2);
}
.avatar-img-xl { width: 100%; height: 100%; object-fit: cover; }

.avatar-edit-chip {
  position: absolute; bottom: -2px; right: -2px;
  width: 34px; height: 34px;
  background: white; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: var(--brand-primary); cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
  transition: transform 0.2s;
}
.avatar-edit-chip:hover { transform: scale(1.1); }
.hide-me { display: none; }

.welcome-title { font-family: var(--font-heading); font-size: 24px; font-weight: 900; color: var(--brand-navy); margin-bottom: 4px; }
.user-sub { font-size: 14px; font-weight: 600; color: var(--text-secondary); margin-bottom: 20px; }

.streak-pill {
  display: flex; align-items: center; gap: 8px;
  background: var(--brand-primary-light); color: var(--brand-primary);
  padding: 8px 20px; border-radius: 16px;
  font-size: 13px; font-weight: 800;
}

/* ── Marketplace Banner ────────────────────────────────── */
.marketplace-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #1E293B 0%, #0F172A 100%);
  border: none;
  border-radius: 28px; /* Added for consistency with other cards */
  cursor: pointer;
  position: relative;
  overflow: hidden;
  margin-bottom: 24px;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.marketplace-banner:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -10px rgba(15, 23, 42, 0.4);
}

.banner-content {
  flex: 1;
  z-index: 2;
}

.banner-title {
  color: white;
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 4px;
}

.banner-text {
  color: #94A3B8;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 16px;
  max-width: 200px;
}

.banner-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--brand-primary);
  color: white;
  padding: 8px 16px;
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 800;
  box-shadow: var(--shadow-red);
}

.banner-visual {
  position: relative;
  width: 140px;
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.floating-coin {
  width: 110px;
  height: 110px;
  object-fit: contain;
  filter: drop-shadow(0 0 25px rgba(255, 215, 0, 0.4));
  position: relative;
  z-index: 2;
  animation: coinFloat 3s ease-in-out infinite;
}

.visual-glow {
  position: absolute;
  width: 160px;
  height: 160px;
  background: radial-gradient(circle, rgba(227, 6, 19, 0.3) 0%, transparent 70%);
  border-radius: 50%;
  z-index: 1;
}

@keyframes coinFloat {
  0% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0); }
}

/* ── STATS MESH ────────────────────────────────────────── */
.stats-mini-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
.s-card {
  background: var(--surface); border: 1.5px solid var(--border-color); border-radius: 24px;
  padding: 16px; display: flex; align-items: center; gap: 14px;
}
.s-icon {
  width: 44px; height: 44px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.s-icon.rank { background: #EEF2FF; color: #4F46E5; }
.s-icon.learn { background: #ECFDF5; color: #059669; }

.s-info { display: flex; flex-direction: column; }
.s-val { font-family: var(--font-heading); font-size: 18px; font-weight: 800; color: var(--brand-navy); }
.s-lab { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }

/* ── BENTO CARDS ────────────────────────────────────────── */
.profile-content-stack { display: flex; flex-direction: column; gap: 16px; }
.clickable-stat {
    cursor: pointer;
    transition: all 0.2s;
}
.clickable-stat:active {
    transform: scale(0.96);
}

.p-card {
  background: var(--surface); border: 1.5px solid var(--border-color); border-radius: 28px; padding: 24px;
}
.p-heading { font-family: var(--font-heading); font-size: 13px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 20px; }

.p-rows { display: flex; flex-direction: column; }
.p-row { display: flex; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--bg-main); }
.p-row.no-border { border: none; padding-bottom: 0; }
.p-lab { font-size: 14px; font-weight: 600; color: var(--text-secondary); }
.p-val { font-size: 14px; font-weight: 700; color: var(--brand-navy); }

.p-status { font-size: 12px; font-weight: 800; padding: 4px 12px; border-radius: 10px; }
.p-status.active, .p-status.staff { background: #DCFCE7; color: #15803D; }
.p-status.intern { background: #DBEAFE; color: #1D4ED8; }

.text-btn {
  background: none; border: none; color: var(--brand-primary); 
  font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 6px; cursor: pointer;
}

.empty-state { text-align: center; padding: 12px 0; }
.empty-state p { font-size: 14px; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5; }
.btn-secondary-sm { background: var(--bg-main); border: 1.5px dashed var(--border-color); color: var(--text-secondary); padding: 10px 20px; border-radius: 14px; font-weight: 700; cursor: pointer; }

.p-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.p-tag { background: var(--bg-main); border: 1px solid var(--border-color); padding: 8px 16px; border-radius: 12px; font-size: 13px; font-weight: 600; color: var(--text-primary); }

.p-foot { padding: 8px 0 20px; }
.logout-wide {
  width: 100%; padding: 16px; border-radius: 20px;
  background: var(--surface); border: 1.5px solid var(--border-color);
  color: var(--text-secondary); font-weight: 700; font-size: 15px;
  display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer;
  transition: all 0.2s;
}
.logout-wide:hover { background: #FFF1F2; border-color: #FECACA; color: #E11D48; }

/* ── MODAL SHEET ────────────────────────────────────────── */
.sheet-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: flex-end; }
.sheet-box { width: 100%; background: white; border-radius: 32px 32px 0 0; padding: 12px 24px 40px; }
.sheet-grabber { width: 40px; height: 4px; background: var(--border-color); border-radius: 2px; margin: 0 auto 20px; }
.sheet-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.sheet-head h3 { font-family: var(--font-heading); font-size: 20px; font-weight: 900; color: var(--brand-navy); }
.sheet-close-btn { width: 36px; height: 36px; border-radius: 50%; border: none; background: var(--bg-main); color: var(--text-secondary); display: flex; align-items: center; justify-content: center; cursor: pointer; }

.sheet-body { max-height: 50vh; overflow-y: auto; margin-bottom: 24px; }
.sheet-grid { display: flex; flex-wrap: wrap; gap: 10px; }
.sheet-pill { 
  padding: 12px 18px; border-radius: 16px; border: 1.5px solid var(--border-color); background: white;
  font-size: 14px; font-weight: 600; color: var(--text-primary); cursor: pointer; transition: all 0.2s;
}
.sheet-pill.active { background: var(--brand-primary-light); border-color: var(--brand-primary); color: var(--brand-primary); }

.sheet-foot { padding-top: 20px; border-top: 1px solid var(--bg-main); display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.selection-count { font-size: 14px; color: var(--text-secondary); }
.btn-primary-full { flex: 1; background: var(--brand-primary); color: white; border: none; height: 52px; border-radius: 18px; font-weight: 800; cursor: pointer; box-shadow: var(--shadow-red); }

.tiny-spin { width: 14px; height: 14px; border: 2px solid rgba(0,0,0,0.1); border-top-color: currentColor; border-radius: 50%; animation: spin 0.8s linear infinite; }
.tiny-spin.white { border-color: rgba(255,255,255,0.3); }
.tiny-spin.red { border-top-color: var(--brand-primary); }
@keyframes spin { to { transform: rotate(360deg); } }

.sheet-enter-active, .sheet-leave-active { transition: opacity 0.3s; }
.sheet-enter-active .sheet-box, .sheet-leave-active .sheet-box { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.sheet-enter-from { opacity: 0; }
.sheet-enter-from .sheet-box { transform: translateY(100%); }
.sheet-leave-to { opacity: 0; }
.sheet-leave-to .sheet-box { transform: translateY(100%); }

@media (min-width: 768px) {
  .profile-content-stack { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .stats-mini-grid { grid-column: span 2; }
  .p-foot { grid-column: span 2; }
  .cert-section { grid-column: span 2; }
  .marketplace-banner { grid-column: span 2; }
}

/* Analytics Entry Card Styles */
.analytics-entry-card {
  background: var(--surface);
  border: 1.5px solid var(--border-color);
  border-radius: 24px;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.analytics-entry-card:hover {
  border-color: var(--brand-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.entry-main {
  display: flex;
  align-items: center;
  gap: 20px;
}

.entry-icon-box {
  width: 48px;
  height: 48px;
  background: var(--brand-primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--brand-primary);
  transition: all 0.2s;
}

.analytics-entry-card:hover .entry-icon-box {
  background: var(--brand-primary);
  color: white;
}

.entry-texts {
  display: flex;
  flex-direction: column;
}

.entry-title {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 700;
  color: var(--brand-navy);
}

.entry-sub {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.entry-arrow {
  color: var(--text-muted);
  transition: color 0.2s, transform 0.2s;
}

.analytics-entry-card:hover .entry-arrow {
  color: var(--brand-primary);
  transform: translateX(4px);
}

.card-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.no-margin {
  margin-bottom: 0 !important;
}
</style>
