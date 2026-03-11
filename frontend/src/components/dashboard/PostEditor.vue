<template>
  <div class="editor-container" @click.stop>
    <div class="editor-header">
      <div class="flex items-center gap-3">
        <button class="icon-btn" @click="$emit('close')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <h3>Новая статья</h3>
      </div>
      <button class="publish-btn" :disabled="publishing || !canPublish" @click="publish">
        <span v-if="!publishing">Опубликовать</span>
        <div v-else class="min-spinner"></div>
      </button>
    </div>

    <div class="editor-body">
      <!-- Title & Banner -->
      <div class="section mb-6">
        <input v-model="title" class="title-input" placeholder="Заголовок вашей статьи..." />
        
        <div v-if="!bannerPreview" class="banner-upload" @click="$refs.bannerInput.click()">
          <input ref="bannerInput" type="file" accept="image/*" class="hidden" @change="onBannerSelect" />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <span>Добавить обложку</span>
        </div>
        <div v-else class="banner-preview">
          <img :src="bannerPreview" />
          <button class="remove-banner" @click="bannerFile = null; bannerPreview = null">✕</button>
        </div>
      </div>

      <!-- Content Blocks -->
      <div class="blocks-list">
        <div v-for="(block, index) in blocks" :key="index" class="content-block" :class="block.type">
          <div v-if="block.type === 'text'">
            <textarea v-model="block.value" placeholder="Начните писать или вставьте текст..." rows="3"></textarea>
          </div>
          <div v-else-if="block.type === 'heading'">
            <input v-model="block.value" placeholder="Подзаголовок..." class="h2-input" />
          </div>
          <div v-else-if="block.type === 'image'" class="image-block">
            <div v-if="!block.preview" class="image-upload" @click="triggerImageInput(index)">
              <input :ref="'imgInput' + index" type="file" accept="image/*" class="hidden" @change="e => onImageSelect(e, index)" />
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>Загрузить изображение</span>
            </div>
            <div v-else class="image-preview">
              <img :src="block.preview" />
              <button class="remove-block" @click="removeBlock(index)">✕</button>
            </div>
          </div>
          <div v-else-if="block.type === 'link'">
            <div class="link-input-group">
              <input v-model="block.text" placeholder="Текст ссылки" />
              <input v-model="block.url" placeholder="URL (https://...)" />
            </div>
          </div>
          
          <button v-if="block.type !== 'image'" class="remove-block-abs" @click="removeBlock(index)">✕</button>
        </div>
      </div>

      <!-- Add Block Toolbar -->
      <div class="toolbar mt-4">
        <button class="tool-btn" @click="addBlock('text')" title="Текст">T</button>
        <button class="tool-btn" @click="addBlock('heading')" title="Заголовок">H</button>
        <button class="tool-btn" @click="addBlock('image')" title="Картинка">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </button>
        <button class="tool-btn" @click="addBlock('link')" title="Ссылка">🔗</button>
      </div>

      <!-- Tags -->
      <div class="tags-section mt-8">
        <label>Теги (через запятую)</label>
        <input v-model="tagsString" placeholder="советы, продажи, опыт..." />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { store } from '../../store';

const emit = defineEmits(['close', 'created']);

const title = ref('');
const bannerFile = ref(null);
const bannerPreview = ref(null);
const blocks = ref([{ type: 'text', value: '' }]);
const tagsString = ref('');
const publishing = ref(false);

const API = 'http://localhost:5001';

const canPublish = computed(() => {
  return title.value.trim() && blocks.value.some(b => b.type === 'text' && b.value.trim());
});

const onBannerSelect = (e) => {
  const file = e.target.files[0];
  if (file) {
    bannerFile.value = file;
    bannerPreview.value = URL.createObjectURL(file);
  }
};

const addBlock = (type) => {
  if (type === 'image') {
    blocks.value.push({ type: 'image', file: null, preview: null });
  } else if (type === 'link') {
    blocks.value.push({ type: 'link', text: '', url: '' });
  } else {
    blocks.value.push({ type: 'heading' === type ? 'heading' : 'text', value: '' });
  }
};

const removeBlock = (index) => {
  blocks.value.splice(index, 1);
};

const triggerImageInput = (index) => {
  const input = document.querySelector(`[ref="imgInput${index}"]`);
  // Note: reactive refs for dynamic elements in v-for work differently, but we'll use querySelector for simplicity in this proto
  const inputs = document.querySelectorAll('input[type="file"]');
  // Usually better to use a specific ref logic, but mammoth approach for now
};

const onImageSelect = (e, index) => {
  const file = e.target.files[0];
  if (file) {
    blocks.value[index].file = file;
    blocks.value[index].preview = URL.createObjectURL(file);
  }
};

const publish = async () => {
  if (!canPublish.value || publishing.value) return;
  publishing.value = true;

  try {
    // 1. Upload inline images first if any (simplified: we'll just handle banner and text for now to ensure stability)
    // Detailed rich editor would upload all images to Cloudinary via separate calls. 
    // Here we'll pack everything.
    
    const fd = new FormData();
    fd.append('user_id', store.user.id);
    fd.append('title', title.value);
    fd.append('content_json', JSON.stringify(blocks.value));
    if (bannerFile.value) fd.append('banner', bannerFile.value);
    
    const tagsArr = tagsString.value.split(',').map(t => t.trim()).filter(t => t);
    fd.append('tags', JSON.stringify(tagsArr));

    const res = await fetch(`${API}/api/posts`, {
      method: 'POST',
      body: fd
    });

    if (res.ok) {
      const newPost = await res.json();
      emit('created', newPost);
    } else {
      alert('Ошибка при публикации');
    }
  } catch (err) {
    console.error(err);
  } finally {
    publishing.value = false;
  }
};
</script>

<style scoped>
.editor-container {
  background: white;
  width: 100%;
  max-width: 700px;
  height: 90vh;
  border-radius: var(--radius-2xl);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.editor-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.editor-header h3 {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 18px;
}

.icon-btn {
  background: var(--bg-main);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-main);
  cursor: pointer;
}

.publish-btn {
  background: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-lg);
  padding: 0 16px;
  height: 40px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.publish-btn:disabled {
  opacity: 0.5;
}

.editor-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.title-input {
  width: 100%;
  border: none;
  font-family: var(--font-heading);
  font-size: 28px;
  font-weight: 900;
  outline: none;
  margin-bottom: 16px;
  color: var(--text-main);
}

.banner-upload {
  height: 200px;
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.banner-upload:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
  background: rgba(227, 6, 19, 0.02);
}

.banner-preview {
  height: 200px;
  position: relative;
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.banner-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hidden { display: none; }

.content-block {
  position: relative;
  margin-bottom: 12px;
}

.content-block textarea {
  width: 100%;
  border: none;
  font-size: 16px;
  line-height: 1.6;
  outline: none;
  resize: none;
  font-family: var(--font-body);
}

.h2-input {
  width: 100%;
  border: none;
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 800;
  outline: none;
  padding: 8px 0;
}

.image-upload {
  background: var(--bg-main);
  padding: 32px;
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.image-preview {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.image-preview img { width: 100%; display: block; }

.link-input-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  background: var(--bg-main);
  padding: 12px;
  border-radius: var(--radius-lg);
}

.link-input-group input {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
}

.remove-block-abs {
  position: absolute;
  top: 0;
  right: -32px;
  opacity: 0;
  transition: opacity 0.2s;
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
}

.content-block:hover .remove-block-abs {
  opacity: 1;
}

.remove-block {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(15, 23, 42, 0.6);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.toolbar {
  display: flex;
  gap: 12px;
  background: var(--bg-main);
  padding: 8px;
  border-radius: var(--radius-full);
  width: fit-content;
  margin: 0 auto;
}

.tool-btn {
  width: 36px;
  height: 36px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
  transform: translateY(-2px);
}

.tags-section label {
  display: block;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.tags-section input {
  width: 100%;
  border: 1px solid var(--border-color);
  background: var(--bg-main);
  border-radius: var(--radius-lg);
  padding: 12px 16px;
  outline: none;
}

.min-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
