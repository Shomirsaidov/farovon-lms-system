<template>
  <div class="report-builder">
    <header class="admin-topbar">
      <div>
        <h2 class="section-title">Конструктор отчёта</h2>
        <p class="section-sub">Заполните данные для отправки руководству</p>
      </div>
      <div class="header-actions">
        <button class="btn-sm-ghost mr-3" @click="$emit('cancel')">Отмена</button>
        <button class="btn-sm-primary" @click="confirmSend">Отправить руководству</button>
      </div>
    </header>

    <div class="builder-content scroll-parent">
      <div class="builder-form panel-box">
        
        <!-- SECTION 1: BASIC INFO -->
        <section class="form-section">
          <div class="section-badge">01</div>
          <div class="section-main">
            <h3 class="section-label">Основная информация</h3>
            <div class="form-grid-3">
              <div class="input-group">
                <label class="input-label">Отчётный период</label>
                <select v-model="report.period">
                  <option value="February 2026">Февраль 2026</option>
                  <option value="March 2026">Март 2026</option>
                </select>
              </div>
              <div class="input-group">
                <label class="input-label">Подразделение / Объект</label>
                <input v-model="report.department" readonly class="readonly-input" />
              </div>
              <div class="input-group">
                <label class="input-label">Автор отчёта</label>
                <input v-model="report.author" readonly class="readonly-input" />
              </div>
            </div>
          </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 2: HEADCOUNT -->
        <section class="form-section">
            <div class="section-badge">02</div>
            <div class="section-main">
                <h3 class="section-label">Штатная численность</h3>
                <div class="form-grid-3">
                    <div class="input-group"><label class="input-label">Всего сотрудников</label><input type="number" v-model="report.headcount.total" /></div>
                    <div class="input-group"><label class="input-label">Новых за период</label><input type="number" v-model="report.headcount.new" /></div>
                    <div class="input-group"><label class="input-label">Уволенных</label><input type="number" v-model="report.headcount.resigned" /></div>
                </div>
            </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 3: L&D -->
        <section class="form-section">
            <div class="section-badge">03</div>
            <div class="section-main">
                <h3 class="section-label">Обучение и развитие</h3>
                <div class="form-grid-2">
                    <div class="input-group">
                        <label class="input-label">Завершено курсов (всего)</label>
                        <input type="number" v-model="report.training.completed" />
                    </div>
                    <div class="input-group">
                        <label class="input-label">Средний балл тестов</label>
                        <input type="number" v-model="report.training.avgScore" />
                    </div>
                </div>
                <div class="input-group mt-3">
                    <label class="input-label">Комментарий по обучению</label>
                    <textarea v-model="report.training.comment" rows="2" placeholder="Опишите основные успехи или проблемы в обучении..."></textarea>
                </div>
            </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 4: MENTORSHIP -->
        <section class="form-section">
            <div class="section-badge">04</div>
            <div class="section-main">
                <h3 class="section-label">Программа наставничества</h3>
                <div class="form-grid-2">
                    <div class="input-group"><label class="input-label">Активных пар</label><input type="number" v-model="report.mentorship.activePairs" /></div>
                    <div class="input-group"><label class="input-label">Проведено встреч</label><input type="number" v-model="report.mentorship.meetings" /></div>
                </div>
                <div class="input-group mt-3">
                    <label class="input-label">Результаты оценки</label>
                    <textarea v-model="report.mentorship.results" rows="2" placeholder="Общие итоги работы наставников..."></textarea>
                </div>
            </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 5: VIOLATIONS -->
        <section class="form-section">
            <div class="section-badge warn">05</div>
            <div class="section-main">
                <h3 class="section-label">Нарушения и инциденты</h3>
                <div class="input-group">
                    <label class="input-label">Список зафиксированных нарушений</label>
                    <textarea v-model="report.violations" rows="3" placeholder="Если нарушений нет, оставьте поле пустым..."></textarea>
                </div>
            </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 6: PLANS -->
        <section class="form-section">
            <div class="section-badge success">06</div>
            <div class="section-main">
                <h3 class="section-label">Планы на следующий период</h3>
                <div class="input-group">
                    <label class="input-label">Ключевые задачи</label>
                    <textarea v-model="report.plans" rows="3" placeholder="Что планируется сделать в следующем месяце..."></textarea>
                </div>
            </div>
        </section>

        <div class="divider"></div>

        <!-- SECTION 7: GENERAL COMMENT -->
        <section class="form-section">
            <div class="section-badge">07</div>
            <div class="section-main">
                <h3 class="section-label">Общий комментарий HR</h3>
                <div class="input-group">
                    <label class="input-label">Заключение и рекомендации</label>
                    <textarea v-model="report.generalComment" rows="4" placeholder="Ваши мысли по текущему состоянию команды..."></textarea>
                </div>
            </div>
        </section>

        <div class="footer-btns mt-8">
            <button class="btn-ghost-full" @click="saveDraft">Сохранить черновик</button>
            <button class="btn-primary-full" @click="confirmSend">Отправить руководству</button>
        </div>
      </div>
    </div>

    <!-- CONFIRMATION MODAL -->
    <transition name="fade">
      <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
        <div class="confirm-box">
          <div class="confirm-icon">
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 11 20 2 12"/><path d="M7 19a5 5 0 0 1 10 0"/><circle cx="12" cy="8" r="4"/></svg>
          </div>
          <h3>Отправка отчёта</h3>
          <p>Отчёт за <b>{{ report.period }}</b> будет отправлен руководителю: <br/><b>{{ managerName }}</b></p>
          <div class="confirm-actions">
            <button class="btn-sm-ghost" @click="showConfirm = false">Отмена</button>
            <button class="btn-sm-primary" @click="sendReport">Подтвердить и отправить</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const emit = defineEmits(['sent', 'drafted', 'cancel']);

const props = defineProps({
  admin: Object
});

const report = ref({
  period: 'March 2026',
  department: 'Khujand Branch',
  author: '',
  headcount: { total: 124, new: 8, resigned: 3 },
  training: { completed: 42, avgScore: 88, comment: '' },
  mentorship: { activePairs: 12, meetings: 48, results: '' },
  violations: '',
  plans: '',
  generalComment: ''
});

const showConfirm = ref(false);
const managerName = ref('Алишер Саидов (COO)');

onMounted(() => {
    if (props.admin) {
        report.value.author = props.admin.full_name;
        report.value.department = props.admin.department || 'Dushanbe HQ';
    }
});

const saveDraft = () => {
    emit('drafted', { ...report.value, id: Date.now(), status: 'draft' });
};

const confirmSend = () => {
    showConfirm.value = true;
};

const sendReport = () => {
    emit('sent', { ...report.value, id: Date.now(), status: 'sent', sentAt: new Date().toISOString() });
    showConfirm.value = false;
};
</script>

<style scoped>
.builder-content { padding-top: 10px; max-width: 900px; margin: 0 auto; }
.builder-form { padding: 40px; }

.form-section { display: flex; gap: 32px; padding: 12px 0; }
.section-badge { 
    width: 48px; height: 48px; border-radius: 12px; background: var(--bg-main); 
    display: flex; align-items: center; justify-content: center; 
    font-family: var(--font-heading); font-weight: 800; color: var(--text-muted); font-size: 18px; flex-shrink: 0;
}
.section-badge.warn { background: #FFF7ED; color: #F97316; }
.section-badge.success { background: #F0FDF4; color: #16A34A; }

.section-main { flex: 1; }
.section-label { font-family: var(--font-heading); font-size: 14px; font-weight: 800; text-transform: uppercase; color: var(--brand-navy); margin-bottom: 24px; letter-spacing: 0.05em; }

.form-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.form-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }

.readonly-input { background: var(--bg-main) !important; color: var(--text-secondary); cursor: not-allowed; }

.divider { height: 1px; background: var(--bg-main); margin: 32px 0; border-radius: 1px; }

.footer-btns { display: grid; grid-template-columns: 1fr 2fr; gap: 16px; }
.btn-ghost-full { border: 2.5px solid var(--border-color); background: transparent; height: 52px; border-radius: 16px; font-weight: 800; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
.btn-ghost-full:hover { border-color: var(--brand-primary); color: var(--brand-primary); }

.confirm-box { background: white; border-radius: 32px; padding: 40px; width: 400px; text-align: center; box-shadow: var(--shadow-lg); }
.confirm-icon { width: 80px; height: 80px; border-radius: 50%; background: var(--brand-primary-light); color: var(--brand-primary); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
.confirm-box h3 { font-family: var(--font-heading); font-size: 20px; font-weight: 900; color: var(--brand-navy); margin-bottom: 12px; }
.confirm-box p { color: var(--text-secondary); font-size: 15px; margin-bottom: 32px; line-height: 1.5; }
.confirm-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.modal-overlay { z-index: 2000; }
.mr-3 { margin-right: 12px; }
</style>
