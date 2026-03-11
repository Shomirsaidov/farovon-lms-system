<template>
  <div class="analytics-widget-card">
    <div class="widget-header">
      <h3 class="widget-title">
        <slot name="icon"></slot>
        {{ title }}
      </h3>
      <slot name="header-right"></slot>
    </div>
    <div class="widget-content">
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="widget-footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
});
</script>

<style scoped>
.analytics-widget-card {
  background: var(--surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
}

.widget-title {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 700;
  color: var(--brand-navy);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
}

.widget-content {
  flex: 1;
}

.widget-footer {
  margin-top: var(--space-8);
  padding-top: var(--space-6);
  border-top: 1px solid rgba(226, 232, 240, 0.5);
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
}

@media (min-width: 768px) {
  .widget-footer {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
