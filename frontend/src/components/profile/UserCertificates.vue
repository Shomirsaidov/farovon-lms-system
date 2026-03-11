<template>
  <div class="user-certificates-module">
    <div class="flex justify-between items-center mb-5">
      <h2 class="section-heading no-margin flex-1 text-left">Сертификаты</h2>
      <span class="count-badge">{{ certificates.length }}</span>
    </div>

    <div v-if="!certificates.length" class="empty-state">
      У пользователя пока нет сертификатов
    </div>

    <div v-else class="certs-grid">
      <div 
        v-for="cert in certificates" 
        :key="cert.id" 
        class="cert-mini cursor-pointer paper-look"
        @click="openCert(cert)"
      >
        <div class="paper-border">
          <div class="paper-inner-border">
            <h4 class="paper-brand">ФАРОВОН</h4>
            <div class="paper-title">СЕРТИФИКАТ</div>
            <div class="paper-course">«{{ cert.course_title }}»</div>
            <div class="paper-footer">
              <span class="paper-date">{{ formatDate(cert.issue_date) }}</span>
              <div class="paper-seal">
                 <svg width="24" height="24" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#D4AF37" stroke-width="3"/><circle cx="50" cy="50" r="30" fill="none" stroke="#D4AF37" stroke-width="2"/><circle cx="50" cy="50" r="10" fill="#D4AF37"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CERTIFICATE MODAL -->
    <teleport to="body">
      <transition name="fade">
        <div v-if="activeCert" class="cert-modal-overlay" @click.self="closeCert">
          <div class="cert-modal-content">
            <button class="cert-close-btn" @click="closeCert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            <button class="cert-print-btn" @click="printCert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              В печать (Ctrl+P)
            </button>

            <!-- FULL PAPER CERTIFICATE -->
            <div class="cert-paper" id="printable-cert">
               <div class="cert-border">
                 <div class="cert-inner-border">
                   
                   <div class="cert-header">
                     <div class="cert-logo">ФАРОВОН</div>
                     <div class="cert-title">СЕРТИФИКАТ</div>
                   </div>

                   <div class="cert-body">
                     <p class="cert-text">Настоящий сертификат подтверждает, что</p>
                     <h2 class="cert-name">{{ userName }}</h2>
                     <div class="cert-divider"></div>
                     <p class="cert-text">успешно завершил(а) курс</p>
                     <h3 class="cert-course-name">«{{ activeCert.course_title }}»</h3>
                   </div>

                   <div class="cert-footer">
                     <div class="cert-sig">
                       <div class="cert-sig-line"></div>
                       <p>Генеральный директор</p>
                     </div>
                     <div class="cert-seal">
                       <svg width="60" height="60" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#D4AF37" stroke-width="2"/><circle cx="50" cy="50" r="30" fill="none" stroke="#D4AF37" stroke-width="1"/><text x="50" y="55" font-size="12" text-anchor="middle" fill="#D4AF37" font-weight="bold">FAROVON</text></svg>
                     </div>
                     <div class="cert-sig text-right">
                       <p class="cert-date-val">{{ formatDate(activeCert.issue_date) }}</p>
                       <p>Дата выдачи</p>
                       <p class="cert-hash">ID: {{ activeCert.certificate_hash }}</p>
                     </div>
                   </div>

                 </div>
               </div>
            </div>

          </div>
        </div>
      </transition>
    </teleport>

  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  certificates: { type: Array, default: () => [] },
  userName: { type: String, default: 'Имя Пользователя' }
});

const activeCert = ref(null);

const openCert = (cert) => {
  activeCert.value = cert;
  document.body.style.overflow = 'hidden';
};

const closeCert = () => {
  activeCert.value = null;
  document.body.style.overflow = '';
};

const printCert = () => {
  window.print();
};

const formatDate = (str) => {
  if (!str) return '';
  return new Date(str).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
};
</script>

<style scoped>
.user-certificates-module { margin-top: 16px; margin-bottom: 24px; }
.section-heading {
  font-family: var(--font-heading);
  font-size: 13px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.count-badge {
  background: var(--brand-primary-light);
  color: var(--brand-primary);
  padding: 4px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 800;
}
.empty-state { text-align: center; padding: 24px 0; color: var(--text-muted); font-size: 14px; background: var(--bg-main); border-radius: 20px; border: 1px dashed var(--border-color); }

.certs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }

.cert-mini {
  position: relative;
  aspect-ratio: 1.414; /* A4 landscape */
  background: #FDFAF5;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.15), 0 1px 3px rgba(0,0,0,0.08);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  background-image: repeating-linear-gradient(45deg, rgba(212,175,55,0.02) 0, rgba(212,175,55,0.02) 1px, transparent 1px, transparent 5px);
}
.cert-mini:hover {
  transform: translateY(-6px) scale(1.02);
  box-shadow: 0 12px 24px rgba(212, 175, 55, 0.25), 0 4px 8px rgba(0,0,0,0.1);
  z-index: 2;
}

.paper-border {
  position: absolute; inset: 8px; border: 2px solid rgba(212, 175, 55, 0.5); padding: 3px;
}
.paper-inner-border {
  width: 100%; height: 100%; border: 1px solid rgba(212, 175, 55, 0.3);
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  padding: 12px 16px; text-align: center;
}
.paper-brand { font-family: var(--font-heading); font-size: 10px; font-weight: 900; color: var(--brand-primary); letter-spacing: 0.1em; opacity: 0.8; margin: 0; }
.paper-title { font-family: serif; font-size: 16px; font-weight: bold; color: #1E293B; letter-spacing: 0.05em; margin-top: 4px; }
.paper-course { font-family: serif; font-size: 13px; font-weight: 600; color: var(--text-secondary); line-height: 1.3; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; margin-top: auto; margin-bottom: auto;}
.paper-footer { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; margin-top: 8px; }
.paper-date { font-size: 10px; font-weight: 600; color: #64748B; font-family: monospace; }
.paper-seal { color: #D4AF37; opacity: 0.8; }

/* MODAL / FULL SCREEN */
.cert-modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(10px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; }
.cert-modal-content { position: relative; max-width: 900px; width: 100%; display: flex; flex-direction: column; align-items: center; }
.cert-close-btn { position: absolute; top: -50px; right: 0; width: 40px; height: 40px; background: white; border: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--brand-navy); }
.cert-print-btn { position: absolute; top: -50px; left: 0; height: 40px; padding: 0 20px; background: var(--brand-primary); border: none; border-radius: 12px; display: flex; gap: 8px; align-items: center; font-weight: 800; cursor: pointer; color: white; transition: background 0.2s; }
.cert-print-btn:hover { background: var(--brand-navy); }

/* PAPER STYLING */
.cert-paper {
  background: #fff; width: 100%; aspect-ratio: 1.414; /* A4 Landscape ratio */
  padding: 30px; 
  background-image: repeating-linear-gradient(45deg, rgba(212,175,55,0.03) 0, rgba(212,175,55,0.03) 2px, transparent 2px, transparent 10px);
  box-shadow: 0 24px 48px rgba(0,0,0,0.3);
}
.cert-border { width: 100%; height: 100%; border: 4px solid #D4AF37; padding: 6px; }
.cert-inner-border { width: 100%; height: 100%; border: 1px solid #D4AF37; padding: 40px; display: flex; flex-direction: column; position: relative; }

.cert-header { text-align: center; margin-bottom: 40px; }
.cert-logo { font-family: var(--font-heading); font-size: 24px; font-weight: 900; color: var(--brand-primary); letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 20px; }
.cert-title { font-family: serif; font-size: 48px; font-weight: bold; color: #1E293B; letter-spacing: 0.1em; }

.cert-body { text-align: center; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.cert-text { font-family: serif; font-size: 18px; color: #475569; font-style: italic; }
.cert-name { font-family: serif; font-size: 42px; font-weight: bold; color: #1E293B; margin: 24px 0 10px; }
.cert-divider { width: 300px; height: 1px; background: #D4AF37; margin: 0 auto 24px; }
.cert-course-name { font-family: serif; font-size: 26px; font-weight: bold; color: var(--brand-primary); max-width: 80%; line-height: 1.3; margin-top: 10px; }

.cert-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; }
.cert-sig { width: 220px; text-align: center; }
.cert-sig p { font-size: 14px; font-weight: 600; color: #475569; }
.cert-sig-line { width: 100%; border-bottom: 1px solid #1E293B; height: 30px; margin-bottom: 8px; }
.cert-date-val { font-size: 16px; font-weight: bold; color: #1E293B; border-bottom: 1px solid #1E293B; padding-bottom: 8px; margin-bottom: 8px; }
.text-right { text-align: right; }
.text-right p { font-size: 14px; font-weight: 600; color: #475569; }
.cert-hash { font-family: monospace; font-size: 10px !important; color: #94A3B8 !important; margin-top: 8px; }

.cert-seal { position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); }

/* PRINT STYLES */
@media print {
  body * { visibility: hidden; }
  #printable-cert, #printable-cert * { visibility: visible; }
  #printable-cert { position: absolute; left: 0; top: 0; width: 297mm; height: 210mm; /* A4 Landscape exact mm */ padding: 15mm; box-shadow: none; }
}

@media (max-width: 768px) {
  .cert-paper { padding: 10px; aspect-ratio: auto; min-height: 500px; }
  .cert-inner-border { padding: 20px; }
  .cert-title { font-size: 28px; }
  .cert-name { font-size: 24px; }
  .cert-course-name { font-size: 18px; }
  .cert-footer { flex-direction: column; gap: 20px; align-items: center; }
  .cert-seal { position: static; transform: none; margin: 20px 0; }
  .cert-sig, .text-right { text-align: center; }
}
</style>
