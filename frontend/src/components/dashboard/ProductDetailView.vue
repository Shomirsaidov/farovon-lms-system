<template>
  <div class="product-detail-page">
    <header class="detail-header">
      <button class="back-link" @click="$router.back()" aria-label="Назад в магазин">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        <span>Назад в магазин</span>
      </button>
    </header>

    <div v-if="loading" class="detail-loading">
      <div class="loader-spinner large"></div>
    </div>

    <div v-else-if="product" class="detail-container container">
      <div class="detail-layout">
        <!-- Visual Section -->
        <div class="visual-side">
          <div class="visual-card">
            <div class="visual-bg-glow"></div>
            <img :src="product.image_url" :alt="product.title" class="product-hero-img" />
          </div>
        </div>

        <!-- content Section -->
        <div class="content-side">
          <div class="product-bread">
            <span class="category-tag">ОРИГИНАЛЬНЫЙ ПРОДУКТ FAROVON</span>
          </div>
          
          <h1 class="product-title">{{ product.title }}</h1>
          
          <div class="product-price-section">
            <div class="price-badge">
              <img src="../../assets/coin.png" class="price-coin-icon" alt="Coins" />
              <span class="price-value">{{ product.price }}</span>
              <span class="price-label">МОНЕТ</span>
            </div>
            <div class="stock-info">
              <span class="stock-dot" :class="{ 'low': product.stock_count < 5 }"></span>
              <span>{{ product.stock_count > 0 ? `В наличии: ${product.stock_count} шт.` : 'Нет в наличии' }}</span>
            </div>
          </div>

          <div class="product-description-card card">
            <h3 class="section-title">О товаре</h3>
            <p class="description-text">{{ product.description }}</p>
            
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-ico">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <span class="stat-txt">Гарантия качества</span>
              </div>
              <div class="stat-item">
                <div class="stat-ico">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/><path d="m2 10 3 3 3-3"/></svg>
                </div>
                <span class="stat-txt">Быстрая выдача</span>
              </div>
            </div>
          </div>

          <div class="purchase-actions">
            <button 
              class="btn-primary buy-now-btn"
              :disabled="purchasing || product.stock_count <= 0 || (store.user?.coins < product.price)"
              @click="handlePurchase"
            >
              <template v-if="!purchasing">
                <span v-if="store.user?.coins < product.price">Недостаточно монет</span>
                <span v-else-if="product.stock_count <= 0">Товар закончился</span>
                <span v-else>Обменять на монеты</span>
              </template>
              <div v-else class="loader-spinner"></div>
            </button>
            <p v-if="store.user?.coins < product.price" class="helper-text">
              Вам не хватает {{ product.price - store.user.coins }} монет
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- SUCCESS OVERLAY -->
    <transition name="fade">
      <div v-if="showSuccess" class="success-overlay" @click.self="goToStore">
        <div class="success-card card shadow-lg">
          <div class="success-icon-wrap">
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 class="success-title">Успешный обмен!</h2>
          <p class="success-desc">Поздравляем! Вы приобрели <strong>{{ product?.title }}</strong>.</p>
          <p class="sub-instruction">Инструкции по получению отправлены на вашу почту.</p>
          <button class="btn-primary btn-done" @click="goToStore">Вернуться в магазин</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store } from '../../store';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const API = `http://${window.location.hostname}:5001`;

const product = ref(null);
const loading = ref(true);
const purchasing = ref(false);
const showSuccess = ref(false);

const fetchProduct = async () => {
  loading.value = true;
  try {
    const res = await axios.get(`${API}/api/marketplace/products/${route.params.id}`);
    product.value = res.data;
  } catch (err) {
    console.error('Fetch product error:', err);
    router.replace('/dashboard/marketplace');
  } finally {
    loading.value = false;
  }
};

const handlePurchase = async () => {
  if (!product.value || !store.user) return;
  purchasing.value = true;
  try {
    const res = await axios.post(`${API}/api/marketplace/purchase`, {
      user_id: store.user.id,
      product_id: product.value.id
    });
    if (res.data.success) {
      store.user.coins = res.data.new_balance;
      showSuccess.value = true;
    }
  } catch (err) {
    alert(err.response?.data?.error || 'Ошибка при покупке');
  } finally {
    purchasing.value = false;
  }
};

const goToStore = () => {
  router.push('/dashboard/marketplace');
};

onMounted(fetchProduct);
</script>

<style scoped>
.product-detail-page {
  min-height: 100vh;
  background: var(--bg-main);
  padding: var(--space-10) 0 120px;
}

.detail-header {
  max-width: 1200px;
  margin: 0 auto var(--space-8);
  padding: 0 var(--space-6);
}

.back-link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: 600;
  cursor: pointer;
  padding: var(--space-2) var(--space-1);
  transition: all 0.2s ease;
  border-radius: var(--radius-md);
}

.back-link:hover {
  color: var(--brand-primary);
  background: var(--brand-primary-light);
}

.detail-container {
  max-width: 1100px;
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: var(--space-12);
  align-items: start;
}

@media (max-width: 768px) {
  .detail-layout {
    grid-template-columns: 1fr;
    gap: var(--space-10);
  }
}

.visual-side {
  position: sticky;
  top: 100px;
}

@media (max-width: 768px) {
  .visual-side {
    position: static;
  }
}

.visual-card {
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-2xl);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: var(--space-10);
  box-shadow: var(--shadow-sm);
}

.visual-bg-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 150%;
  height: 150%;
  background: radial-gradient(circle, rgba(227, 6, 19, 0.03) 0%, transparent 70%);
  pointer-events: none;
}

.product-hero-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 10px 20px rgba(0,0,0,0.05));
}

/* Content side */
.category-tag {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  background: var(--bg-main);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 0.06em;
  margin-bottom: var(--space-4);
  font-family: var(--font-body);
}

.product-title {
  font-family: var(--font-heading);
  font-size: var(--text-3xl);
  font-weight: 800;
  color: var(--brand-navy);
  margin-bottom: var(--space-6);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.product-price-section {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  margin-bottom: var(--space-10);
}

.price-badge {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--brand-navy);
  color: var(--white);
  padding: var(--space-2) var(--space-6);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-md);
}

.price-coin-icon {
  width: 20px;
  height: 20px;
}

.price-value {
  font-size: var(--text-xl);
  font-weight: 800;
  font-family: var(--font-heading);
}

.price-label {
  font-size: var(--text-xs);
  font-weight: 700;
  opacity: 0.8;
  letter-spacing: 0.04em;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: 600;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.stock-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10B981;
}

.stock-dot.low { background: #F59E0B; }

.product-description-card {
  padding: var(--space-8);
  margin-bottom: var(--space-10);
  border-radius: var(--radius-xl);
}

.section-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: 700;
  margin-bottom: var(--space-4);
  color: var(--brand-navy);
}

.description-text {
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--text-primary);
  margin-bottom: var(--space-8);
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-main);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border-color);
}

.stat-ico {
  color: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-txt {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-primary);
}

.purchase-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.buy-now-btn {
  width: 100%;
  height: 56px;
  font-size: var(--text-base);
  font-weight: 700;
}

.helper-text {
  text-align: center;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--brand-primary);
}

/* Loading */
.detail-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.loader-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(227, 6, 19, 0.1);
  border-top-color: var(--brand-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loader-spinner.large {
  width: 48px;
  height: 48px;
  border-width: 4px;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Success Modal */
.success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
}

.success-card {
  max-width: 440px;
  width: 100%;
  padding: var(--space-12) var(--space-8);
  text-align: center;
  border-radius: var(--radius-2xl);
  animation: entrance 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes entrance {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.success-icon-wrap {
  width: 80px;
  height: 80px;
  background: #10B981;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--space-6);
  box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
}

.success-title {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: var(--text-2xl);
  margin-bottom: var(--space-3);
  color: var(--brand-navy);
}

.success-desc {
  color: var(--text-secondary);
  font-size: var(--text-base);
  line-height: 1.5;
  margin-bottom: var(--space-2);
}

.sub-instruction {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-bottom: var(--space-8);
}

.btn-done {
  width: 100%;
  height: 52px;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
