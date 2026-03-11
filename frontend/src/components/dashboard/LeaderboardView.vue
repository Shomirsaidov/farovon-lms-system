<template>
  <div class="leaderboard-view">
    
    <!-- HEADER -->
    <header class="lb-header">
      <div class="lb-header-content">
        <h1 class="lb-title">Рейтинг сотрудников</h1>
        <p class="lb-subtitle">Зарабатывайте монеты, проходя курсы и делитесь знаниями</p>
      </div>
      
      <!-- TABS -->
      <div class="lb-tabs-wrap">
        <div class="lb-tabs">
          <button 
            class="lb-tab-btn" 
            :class="{ active: activeTab === 'users' }" 
            @click="activeTab = 'users'"
          >
            Сотрудники
          </button>
          <button 
            class="lb-tab-btn" 
            :class="{ active: activeTab === 'departments' }" 
            @click="activeTab = 'departments'"
          >
            Филиалы
          </button>
        </div>
      </div>
    </header>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <main class="lb-main" v-else>
      
      <!-- USERS TAB -->
      <div v-if="activeTab === 'users'" class="lb-list fade-in">
        
        <div v-if="!users.length" class="empty-state">
          Пока никто не заработал монет. Станьте первым!
        </div>

        <div 
          v-for="(user, index) in users" 
          :key="user.id" 
          class="lb-user-row"
          :class="{ 'top-1': index === 0, 'top-2': index === 1, 'top-3': index === 2 }"
          @click="$router.push(`/dashboard/u/${user.id}`)"
        >
          <!-- Rank Badge -->
          <div class="lb-rank">
            <template v-if="index === 0">🥇</template>
            <template v-else-if="index === 1">🥈</template>
            <template v-else-if="index === 2">🥉</template>
            <template v-else>{{ index + 1 }}</template>
          </div>

          <!-- Avatar -->
          <div class="lb-avatar">
            <img v-if="user.avatar_url" :src="user.avatar_url" alt="" />
            <span v-else>{{ user.full_name?.charAt(0) }}</span>
          </div>

          <!-- Info -->
          <div class="lb-info">
            <div class="lb-name">{{ user.full_name }}</div>
            <div class="lb-role">
              {{ user.position_title || 'Сотрудник' }} 
              <span v-if="user.location_name"> • {{ user.location_name }}</span>
            </div>
          </div>

          <!-- Coins -->
          <div class="lb-coins">
            <img src="../../assets/coin.png" alt="Coins" class="lb-coin-img" />
            <span class="lb-coin-val">{{ user.coins }}</span>
          </div>
        </div>
      </div>

      <!-- DEPARTMENTS TAB -->
      <div v-if="activeTab === 'departments'" class="lb-list fade-in">
        
        <div v-if="!departments.length" class="empty-state">
          Информация по филиалам отсутствует.
        </div>

        <div 
          v-for="(dept, index) in departments" 
          :key="index" 
          class="lb-dept-row"
          :class="{ 'top-1': index === 0 }"
        >
          <!-- Rank Badge -->
          <div class="lb-rank">
            <template v-if="index === 0">🥇</template>
            <template v-else-if="index === 1">🥈</template>
            <template v-else-if="index === 2">🥉</template>
            <template v-else>{{ index + 1 }}</template>
          </div>

          <!-- Info -->
          <div class="lb-info">
            <div class="lb-name">{{ dept.location_name || 'Главный офис' }}</div>
            <div class="lb-role">{{ dept.user_count }} сотрудников в рейтинге</div>
          </div>

          <!-- Coins -->
          <div class="lb-coins">
            <img src="../../assets/coin.png" alt="Coins" class="lb-coin-img" />
            <span class="lb-coin-val">{{ dept.total_coins }}</span>
          </div>
        </div>
      </div>

    </main>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const activeTab = ref('users');
const loading = ref(true);
const users = ref([]);
const departments = ref([]);

const fetchLeaderboard = async () => {
    loading.value = true;
    try {
        const [uRes, dRes] = await Promise.all([
            fetch(`http://${window.location.hostname}:5001/api/leaderboard/users`),
            fetch(`http://${window.location.hostname}:5001/api/leaderboard/departments`)
        ]);

        if (uRes.ok) users.value = await uRes.json();
        if (dRes.ok) departments.value = await dRes.json();
    } catch (e) {
        console.error('Failed to load leaderboard', e);
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchLeaderboard();
});
</script>

<style scoped>
.leaderboard-view {
  min-height: 100%;
}

/* HEADER */
.lb-header {
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: 28px;
  padding: 32px 24px 24px;
  text-align: center;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  background-image: radial-gradient(var(--brand-primary-light) 0.5px, transparent 0.5px);
  background-size: 16px 16px;
  background-position: 0 0;
}
.lb-title {
  font-family: var(--font-heading);
  font-size: 28px;
  font-weight: 900;
  color: var(--brand-navy);
  margin-bottom: 8px;
}
.lb-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 320px;
  margin: 0 auto;
  line-height: 1.4;
}

/* TABS */
.lb-tabs-wrap {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
.lb-tabs {
  display: flex;
  background: var(--bg-main);
  padding: 6px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-color);
  gap: 4px;
}
.lb-tab-btn {
  background: transparent;
  border: none;
  padding: 10px 24px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 800;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.lb-tab-btn:hover { color: var(--brand-navy); }
.lb-tab-btn.active {
  background: white;
  color: var(--brand-navy);
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

/* MAIN CONTENT */
.lb-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ROWS */
.lb-user-row, .lb-dept-row {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  padding: 16px 20px;
  border-radius: 20px;
  border: 1.5px solid var(--border-color);
  cursor: pointer;
  transition: all 0.2s;
}
.lb-user-row:hover, .lb-dept-row:hover {
  border-color: var(--brand-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  background: white;
}

.lb-rank {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 900;
  color: var(--text-muted);
  background: var(--bg-main);
  border-radius: 12px;
}
.top-1 .lb-rank { background: #FEF3C7; color: #D97706; font-size: 20px; border: 1px solid #FDE68A; }
.top-2 .lb-rank { background: #F1F5F9; color: #475569; font-size: 20px; border: 1px solid #E2E8F0; }
.top-3 .lb-rank { background: #FFF7ED; color: #C2410C; font-size: 20px; border: 1px solid #FFEDD5; }

.lb-avatar {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: var(--brand-primary-light);
  color: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 800;
  overflow: hidden;
  flex-shrink: 0;
}
.lb-avatar img { width: 100%; height: 100%; object-fit: cover; }

.lb-info { flex: 1; min-width: 0; }
.lb-name {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 800;
  color: var(--brand-navy);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lb-role {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lb-coins {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #FFFBF0;
  border-radius: 14px;
  border: 1px solid #FEF3C7;
  flex-shrink: 0;
}
.top-1 .lb-coins { background: #FEF3C7; border-color: #FDE68A; }

.lb-coin-img { width: 24px; height: 24px; object-fit: contain; }
.lb-coin-val {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 900;
  color: #D97706;
}

/* UTILS */
.empty-state { text-align: center; padding: 40px 20px; color: var(--text-muted); font-size: 14px; font-weight: 600; }
.fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.loading-state { display: flex; justify-content: center; padding: 60px 0; }
.spinner { width: 44px; height: 44px; border: 4px solid var(--border-color); border-top-color: var(--brand-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 480px) {
  .lb-header { padding: 24px 16px 20px; border-radius: 20px; }
  .lb-title { font-size: 24px; }
  .lb-user-row, .lb-dept-row { padding: 12px 16px; border-radius: 16px; gap: 12px; }
  .lb-avatar { width: 40px; height: 40px; border-radius: 12px; font-size: 16px; }
  .lb-name { font-size: 15px; }
  .lb-role { font-size: 12px; }
  .lb-coin-val { font-size: 16px; }
  .lb-coin-img { width: 20px; height: 20px; }
  .lb-coins { padding: 6px 10px; }
  .lb-rank { width: 32px; height: 32px; font-size: 14px; border-radius: 10px; }
  .top-1 .lb-rank, .top-2 .lb-rank, .top-3 .lb-rank { font-size: 18px; }
}
</style>
