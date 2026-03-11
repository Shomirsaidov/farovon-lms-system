<template>
  <div class="marketplace-view">
    <!-- STICKY HEADER -->
    <header class="market-sticky-header">
      <div class="header-inner">
        <button class="icon-back-btn" @click="$router.push('/dashboard/profile')">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div class="header-center">
          <span class="header-label">Магазин</span>
        </div>
        <div class="header-right">
          <div class="balance-badge">
            <img src="../../assets/coin.png" class="badge-coin" />
            <span>{{ store.user?.coins || 0 }}</span>
          </div>
        </div>
      </div>
    </header>

    <div class="market-content container">
      <!-- HERO AREA -->
      <section class="market-hero">
        <div class="hero-bg-overlay"></div>
        <div class="hero-content">
          <h1 class="hero-title">Центр обмена</h1>
          <p class="hero-text">Ваши достижения конвертируются в реальность. Выбирайте мерч и подарки Farovon.</p>
        </div>
      </section>

      <!-- SEARCH & FILTER BAR -->
      <div class="filter-bar shadow-sm">
        <div class="search-input-wrap">
          <svg class="s-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input v-model="searchQuery" type="text" placeholder="Поиск по каталогу..." />
          <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <!-- PRODUCTS GRID -->
      <div v-if="loading" class="products-grid">
        <div v-for="i in 6" :key="i" class="product-skeleton shadow-sm">
          <div class="sk-media shimmer"></div>
          <div class="sk-lines">
            <div class="sk-line shimmer long"></div>
            <div class="sk-line shimmer short"></div>
          </div>
        </div>
      </div>

      <div v-else-if="filteredProducts.length === 0" class="market-empty">
        <div class="empty-art">📦</div>
        <h2>Пока ничего не найдено</h2>
        <p>Попробуйте другой запрос или загляните позже</p>
      </div>

      <div v-else class="products-grid">
        <div 
          v-for="(product, idx) in filteredProducts" 
          :key="product.id" 
          class="product-item"
          :style="{ animationDelay: `${idx * 0.05}s` }"
          @click="openProduct(product)"
        >
          <div class="item-card shadow-sm">
            <div class="item-media">
              <img :src="product.image_url" :alt="product.title" class="item-img" loading="lazy" />
              <div class="item-price-tag">
                <img src="../../assets/coin.png" class="tiny-coin" />
                {{ product.price }}
              </div>
            </div>
            <div class="item-info">
              <h3 class="item-title">{{ product.title }}</h3>
              <div class="item-footer">
                <span class="item-stock">В наличии: {{ product.stock_count }}</span>
                <span class="item-action-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { store } from '../../store';
import axios from 'axios';

const router = useRouter();

const API = `http://${window.location.hostname}:5001`;

const products = ref([]);
const searchQuery = ref('');
const loading = ref(true);

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await axios.get(`${API}/api/marketplace/products`);
    products.value = res.data;
  } catch (err) {
    console.error('Fetch products error:', err);
  } finally {
    loading.value = false;
  }
};

const filteredProducts = computed(() => {
  if (!searchQuery.value) return products.value;
  const q = searchQuery.value.toLowerCase();
  return products.value.filter(p => 
    p.title.toLowerCase().includes(q) || 
    p.description.toLowerCase().includes(q)
  );
});

const openProduct = (product) => {
  router.push(`/dashboard/marketplace/product/${product.id}`);
};

// Removed purchase logic from this view as it's now handled in detail page

onMounted(fetchProducts);
</script>

<style scoped>
.marketplace-view {
  min-height: 100vh;
  background: var(--bg-main);
  padding-bottom: 120px;
}

/* ── STICKY HEADER ──────────────────────────────────────── */
.market-sticky-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(248, 250, 252, 0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-color);
  height: 64px;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.icon-back-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: var(--brand-navy);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.icon-back-btn:hover {
  background: var(--brand-primary-light);
  color: var(--brand-primary);
}

.header-label {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--brand-navy);
}

.balance-badge {
  background: white;
  border: 1px solid var(--border-color);
  padding: 6px 12px;
  border-radius: 99px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 15px;
  color: var(--brand-navy);
  box-shadow: var(--shadow-sm);
}

.badge-coin {
  width: 18px;
  height: 18px;
}

/* ── HERO AREA ──────────────────────────────────────────── */
.market-hero {
  position: relative;
  padding: 40px 0;
  margin-bottom: 24px;
}

.hero-title {
  font-family: var(--font-heading);
  font-size: 42px;
  font-weight: 900;
  color: var(--brand-navy);
  letter-spacing: -0.04em;
  margin-bottom: 8px;
  line-height: 1;
}

.hero-text {
  font-size: var(--text-base);
  color: var(--text-secondary);
  max-width: 400px;
  line-height: 1.5;
}

/* ── SEARCH BAR ─────────────────────────────────────────── */
.filter-bar {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 4px;
  margin-bottom: 32px;
  display: flex;
  align-items: center;
}

.search-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 16px;
  height: 48px;
  gap: 12px;
}

.search-input-wrap .s-icon {
  color: var(--text-muted);
}

.search-input-wrap input {
  flex: 1;
  border: none;
  outline: none;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.clear-btn {
  background: var(--bg-main);
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  cursor: pointer;
}

/* ── PRODUCTS GRID ──────────────────────────────────────── */
.products-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

@media (min-width: 768px) {
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
  }
}

.product-item {
  animation: itemReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes itemReveal {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.item-card {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 24px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.item-card:hover {
  transform: translateY(-6px);
  border-color: var(--brand-primary);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.item-media {
  aspect-ratio: 1/1;
  background: var(--bg-main);
  position: relative;
  overflow: hidden;
}

.item-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.item-card:hover .item-img {
  transform: scale(1.1);
}

.item-price-tag {
  position: absolute;
  top: 12px;
  right: 12px;
  background: white;
  padding: 4px 10px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 900;
  color: var(--brand-navy);
  font-size: 13px;
  box-shadow: var(--shadow-sm);
  z-index: 5;
}

.tiny-coin {
  width: 14px;
  height: 14px;
}

.item-info {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.item-title {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  color: var(--brand-navy);
  margin-bottom: 12px;
  line-height: 1.3;
}

.item-footer {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-stock {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
}

.item-action-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--brand-primary-light);
  color: var(--brand-primary);
  display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}

.item-card:hover .item-action-icon {
  background: var(--brand-primary);
  color: white;
}

/* ── PRODUCT SHEET (MODAL) ──────────────────────────────── */
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(12px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.sheet-container {
  width: 100%;
  max-width: 900px;
  background: white;
  border-radius: 40px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 40px 80px -20px rgba(0,0,0,0.5);
}

.sheet-up-enter-active { animation: sheetUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes sheetUp {
  from { opacity: 0; transform: translateY(40px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.sheet-close {
  position: absolute;
  top: 24px;
  right: 24px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: white;
  border: 1px solid var(--border-color);
  color: var(--brand-navy);
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.sheet-close:hover {
  transform: rotate(90deg);
  background: var(--brand-primary-light);
  color: var(--brand-primary);
}

.sheet-layout {
  display: flex;
  flex-direction: column;
}

@media (min-width: 900px) {
  .sheet-layout {
    flex-direction: row;
    height: 600px;
  }
}

.sheet-visual {
  flex: 1.2;
  background: var(--bg-main);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.visual-bg {
  position: absolute;
  width: 140%;
  height: 140%;
  background: radial-gradient(circle, rgba(227, 6, 19, 0.05) 0%, transparent 70%);
  animation: bgPulse 8s ease-in-out infinite;
}

@keyframes bgPulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 1; }
}

.main-visual-img {
  width: 80%;
  height: 80%;
  object-fit: contain;
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 20px 40px rgba(0,0,0,0.1));
}

.sheet-details {
  flex: 1;
  padding: 50px;
  display: flex;
  flex-direction: column;
}

.category-pill {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--brand-primary);
  margin-bottom: 12px;
  display: block;
}

.detail-title {
  font-family: var(--font-heading);
  font-size: 32px;
  font-weight: 900;
  color: var(--brand-navy);
  margin-bottom: 20px;
  line-height: 1.1;
  letter-spacing: -0.04em;
}

.detail-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 40px;
}

.big-coin { width: 32px; height: 32px; }
.price-val { font-size: 48px; font-weight: 950; color: var(--brand-navy); line-height: 1; }
.price-suffix { font-size: 14px; font-weight: 800; color: var(--text-muted); margin-left: 4px; }

.section-label {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.description {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.detail-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 40px;
}

.stat-box {
  background: var(--bg-main);
  padding: 16px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
}

.stat-val { font-size: 20px; font-weight: 800; color: var(--brand-navy); }
.stat-lab { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

.exchange-btn {
  width: 100%;
  height: 64px;
  border-radius: 20px;
  border: none;
  background: var(--brand-navy);
  color: white;
  font-size: 17px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 10px 30px -10px rgba(15, 23, 42, 0.3);
  margin-top: auto;
}

.exchange-btn:not(:disabled):hover {
  background: var(--brand-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-red);
}

.exchange-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--text-muted);
}

.warning-box {
  background: #FFF1F2;
  border: 1px solid #FECACA;
  color: #E11D48;
  padding: 12px;
  border-radius: 14px;
  margin-bottom: 16px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── LOADER ─────────────────────────────────────────────── */
.loader-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── SUCCESS BOX ────────────────────────────────────────── */
.success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.9);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.success-box {
  background: white;
  padding: 40px;
  border-radius: 32px;
  text-align: center;
  max-width: 400px;
  animation: popIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes popIn {
  from { scale: 0.8; opacity: 0; }
  to { scale: 1; opacity: 1; }
}

.success-icon-wrap {
  width: 80px;
  height: 80px;
  background: #10B981;
  border-radius: 50%;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 20px 30px -10px rgba(16, 185, 129, 0.3);
}

.success-box h2 {
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
  color: var(--brand-navy);
  margin-bottom: 12px;
}

.success-box p {
  color: var(--text-secondary);
  line-height: 1.5;
  font-size: 15px;
}

/* ── UTILS & SKELETON ───────────────────────────────────── */
.product-skeleton { border-radius: 24px; background: white; padding-bottom: 16px; overflow: hidden; }
.sk-media { height: 200px; }
.sk-lines { padding: 16px; }
.sk-line { height: 12px; background: var(--bg-main); border-radius: 6px; margin-bottom: 8px; }
.sk-line.short { width: 40%; }
.shimmer {
  background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }

.market-empty { text-align: center; padding: 100px 20px; }
.empty-art { font-size: 64px; margin-bottom: 16px; }

@media (max-width: 600px) {
  .hero-title { font-size: 32px; }
  .sheet-details { padding: 24px; }
}
</style>
