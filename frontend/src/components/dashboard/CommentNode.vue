<template>
  <div class="comment-node">
    <!-- The comment itself -->
    <div class="comment-item">
      <!-- Vote column -->
      <div class="c-votes">
        <button 
          class="vote-btn up" 
          :class="{ active: currentVote === 1 }"
          @click.stop="$emit('vote', 'answer', node.id, 1)"
          aria-label="Голосовать за"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 19h20L12 2z"/></svg>
        </button>
        <span class="vote-count">{{ node.upvotes }}</span>
        <button 
          class="vote-btn down" 
          :class="{ active: currentVote === -1 }"
          @click.stop="$emit('vote', 'answer', node.id, -1)"
          aria-label="Голосовать против"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="transform:rotate(180deg)"><path d="M12 2L2 19h20L12 2z"/></svg>
        </button>
      </div>

      <!-- Thread line (vertical bar that children indent from) -->
      <div class="c-thread-line" v-if="node.children && node.children.length" @click="collapsed = !collapsed" :title="collapsed ? 'Развернуть' : 'Свернуть'"></div>
      <div class="c-thread-line-empty" v-else></div>

      <!-- Content column -->
      <div class="c-content">
        <!-- Author meta -->
        <div class="c-header">
          <div class="c-avatar-wrap">
            <img v-if="node.author_avatar" :src="node.author_avatar" class="c-avatar" :alt="node.author_name" />
            <div v-else class="c-avatar-fallback">{{ node.author_name?.charAt(0)?.toUpperCase() }}</div>
          </div>
          <span class="c-author-name">{{ node.author_name }}</span>
          <span class="c-dot">·</span>
          <span class="c-date">{{ formatDate(node.created_at) }}</span>
          <span v-if="node.upvotes > 0" class="c-score-badge">+{{ node.upvotes }}</span>
        </div>

        <!-- Text -->
        <p class="c-text">{{ node.content }}</p>

        <!-- Actions -->
        <div class="c-actions">
          <button class="action-btn" @click.stop="$emit('reply', node.id)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>
            Ответить
          </button>
          <button class="action-btn" v-if="node.children?.length" @click="collapsed = !collapsed">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline v-if="!collapsed" points="18 15 12 9 6 15"/>
              <polyline v-else points="6 9 12 15 18 9"/>
            </svg>
            {{ collapsed ? `Показать ${node.children.length}` : 'Свернуть' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Recursive Children — with a single indent + colored left border -->
    <transition name="collapse">
      <div class="children-wrap" v-if="!collapsed && node.children && node.children.length">
        <CommentNode
          v-for="child in node.children"
          :key="child.id"
          :node="child"
          :depth="depth + 1"
          :user-votes="userVotes"
          @vote="$emit('vote', $event.type, $event.id, $event.val)"
          @reply="$emit('reply', $event)"
        />
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 },
  userVotes: { type: Object, default: () => ({}) }
});

const emit = defineEmits(['vote', 'reply']);
const collapsed = ref(false);

// Cycle through 6 distinct brand-harmonious colors for depth indicator
const depthColors = [
  '#E30613', // brand red
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#8B5CF6', // violet
  '#EC4899', // pink
];
const lineColor = computed(() => depthColors[props.depth % depthColors.length]);

const currentVote = computed(() => props.userVotes[`answer_${props.node.id}`] || 0);

const formatDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'только что';
  if (mins < 60) return `${mins} мин. назад`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ч. назад`;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

// Emit events with typed payload so parent can re-emit properly
const handleVote = (type, id, val) => emit('vote', { type, id, val });
const handleReply = (id) => emit('reply', id);
</script>

<style scoped>
.comment-node {
  display: flex;
  flex-direction: column;
  position: relative;
}

/* ── Single comment row ─────────────────────────────────────────── */
.comment-item {
  display: flex;
  gap: 0;
  padding: 10px 0 6px;
  align-items: flex-start;
}

/* ── Vote column ────────────────────────────────────────────────── */
.c-votes {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 28px;
  flex-shrink: 0;
}

.vote-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 3px;
  border-radius: 4px;
  color: #94A3B8;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  min-height: 24px;
  transition: color 0.15s, background 0.15s;
}
.vote-btn:hover { background: #F1F5F9; }
.vote-btn.up:hover, .vote-btn.up.active { color: #10B981; }
.vote-btn.down:hover, .vote-btn.down.active { color: #EF4444; }

.vote-count {
  font-size: 11px;
  font-weight: 800;
  color: #64748B;
  line-height: 1;
}

/* ── Thread line (vertical bar + indent) ───────────────────────── */
.c-thread-line,
.c-thread-line-empty {
  width: 16px;
  flex-shrink: 0;
  position: relative;
  margin: 0 2px 0 4px;
  align-self: stretch;
}

.c-thread-line {
  cursor: pointer;
}

/* ── Content ────────────────────────────────────────────────────── */
.c-content {
  flex: 1;
  min-width: 0;
}

.c-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.c-avatar-wrap {
  flex-shrink: 0;
}

.c-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

.c-avatar-fallback {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--brand-primary, #E30613);
  color: white;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.c-author-name {
  font-size: 13px;
  font-weight: 800;
  color: #1E293B;
}

.c-dot {
  color: #CBD5E1;
  font-size: 11px;
}

.c-date {
  font-size: 11px;
  color: #94A3B8;
  font-weight: 600;
}

.c-score-badge {
  font-size: 10px;
  font-weight: 800;
  background: #ECFDF5;
  color: #059669;
  padding: 1px 7px;
  border-radius: 20px;
  border: 1px solid #A7F3D0;
}

.c-text {
  font-size: 14px;
  line-height: 1.6;
  color: #334155;
  white-space: pre-wrap;
  margin-bottom: 8px;
  word-break: break-word;
}

.c-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  color: #94A3B8;
  padding: 4px 8px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: color 0.15s, background 0.15s;
  min-height: 28px;
}
.action-btn:hover {
  color: #475569;
  background: #F1F5F9;
}

/* ── Children indent ─────────────────────────────────────────────── */
.children-wrap {
  padding-left: 28px;
  margin-left: 14px;
}

/* ── Collapse animation ──────────────────────────────────────────── */
.collapse-enter-active,
.collapse-leave-active {
  transition: max-height 0.25s ease, opacity 0.25s ease;
  max-height: 2000px;
  overflow: hidden;
}
.collapse-enter-from,
.collapse-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
