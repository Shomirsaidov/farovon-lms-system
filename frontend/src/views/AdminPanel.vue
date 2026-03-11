<template>
  <div class="admin-shell">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <img :src="logoSrc" alt="ФАРОВОН" class="sidebar-logo" />
        <div>
          <div class="sidebar-app-name">ФАРОВОН</div>
          <div class="sidebar-subtitle">Панель управления</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <button class="nav-item" :class="{ active: activeSection === 'dashboard' }" @click="activeSection = 'dashboard'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          Главная
        </button>
        <button class="nav-item" :class="{ active: ['team-analytics', 'employee-profile'].includes(activeSection) }" @click="activeSection = 'team-analytics'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Команда
        </button>
        <button class="nav-item" :class="{ active: ['report-history', 'report-builder'].includes(activeSection) }" @click="activeSection = 'report-history'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Отчёты
        </button>
        
        <div class="sidebar-divider"></div>

        <button class="nav-item" :class="{ active: activeSection === 'courses' }" @click="activeSection = 'courses'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          Курсы
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'materials' }" @click="activeSection = 'materials'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          Материалы
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'marketplace' }" @click="activeSection = 'marketplace'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          Маркетплейс
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="admin-pill">
          <div class="admin-avatar">A</div>
          <div class="admin-info">
            <p class="admin-name">{{ admin?.full_name || 'Администратор' }}</p>
            <p class="admin-role">{{ admin?.role || 'admin' }}</p>
          </div>
        </div>
        <button class="logout-btn-admin" @click="logout" aria-label="Выйти">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <main class="admin-main">

      <!-- ══ DASHBOARD SECTION ═══════════════════════════ -->
      <AdminDashboard 
        v-if="activeSection === 'dashboard'" 
        @nav="section => activeSection = section"
        @open-profile="openProfile"
      />

      <!-- ══ TEAM ANALYTICS SECTION ═══════════════════════ -->
      <TeamAnalytics 
        v-if="activeSection === 'team-analytics'" 
        @open-profile="openProfile"
      />

      <!-- ══ REPORT BUILDER SECTION ═══════════════════════ -->
      <ReportBuilder 
        v-if="activeSection === 'report-builder'" 
        :admin="admin"
        @sent="handleReportSent"
        @cancel="activeSection = 'report-history'"
      />

      <!-- ══ REPORT HISTORY SECTION ═══════════════════════ -->
      <ReportHistory 
        v-if="activeSection === 'report-history'" 
        @new-report="activeSection = 'report-builder'"
      />

      <!-- ══ EMPLOYEE PROFILE SECTION ═════════════════════ -->
      <EmployeeHRProfile 
        v-if="activeSection === 'employee-profile'" 
        :employee-id="selectedEmployeeId"
        @back="activeSection = 'team-analytics'"
      />

      <!-- ══ COURSES SECTION ══════════════════════════════ -->
      <div v-if="activeSection === 'courses'">
        <div class="admin-topbar">
          <div>
            <h2 class="section-title">Курсы</h2>
            <p class="section-sub">Создавайте курсы и добавляйте уроки к каждому из них</p>
          </div>
          <button class="btn-primary-admin" @click="showCourseForm = !showCourseForm">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Создать курс
          </button>
        </div>

        <!-- Create course form -->
        <transition name="slide-down">
          <div v-if="showCourseForm" class="panel-box mb-8">
            <h3 class="panel-title">Новый курс</h3>
            <div class="two-col-grid">
              <div>
                <div class="input-group"><label class="input-label">Название *</label><input v-model="courseForm.title" type="text" placeholder="Введение в управление проектами" /></div>
                <div class="input-group"><label class="input-label">Описание</label><textarea v-model="courseForm.description" rows="3" placeholder="Краткое описание курса..."></textarea></div>
                <div class="input-group"><label class="input-label">Категория</label><input v-model="courseForm.category" type="text" placeholder="Onboarding, Sales, HR..." /></div>
              </div>
              <div>
                <label class="input-label">Обложка курса</label>
                <div class="cover-drop" :class="{ 'has-file': courseForm.coverFile }" @click="$refs.coverInput.click()" @dragover.prevent @drop.prevent="e => courseForm.coverFile = e.dataTransfer.files[0]">
                  <input ref="coverInput" type="file" accept="image/*" style="display:none" @change="e => courseForm.coverFile = e.target.files[0]" />
                  <img v-if="coverPreview" :src="coverPreview" class="cover-preview-img" alt="Preview" />
                  <div v-else class="cover-placeholder">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <p>Нажмите или перетащите изображение</p>
                  </div>
                </div>
                <button class="btn-submit mt-4" :disabled="courseCreating || !courseForm.title" @click="createCourse">
                  <svg v-if="courseCreating" class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                  <span v-else>Создать курс</span>
                </button>
              </div>
            </div>
          </div>
        </transition>

        <!-- Courses list -->
        <div v-if="loadingCourses" class="table-loading"><svg class="spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></div>
        <div v-else-if="courses.length === 0" class="table-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <p>Курсы не созданы</p>
        </div>
        <div v-else class="courses-grid">
          <div v-for="course in courses" :key="course.id" class="course-card" :class="{ expanded: expandedCourse === course.id }">
            <div class="course-card-head" @click="toggleCourse(course.id)">
              <img v-if="course.cover_url" :src="course.cover_url" class="course-thumb" alt="" />
              <div class="course-thumb-placeholder" v-else>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              </div>
              <div class="course-meta">
                <p class="course-name">{{ course.title }}</p>
                <div class="course-stats">
                  <span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> {{ course.lesson_count }} уроков</span>
                  <span v-if="course.category" class="cat-tag">{{ course.category }}</span>
                </div>
              </div>
              <div class="course-card-actions">
                <button class="action-btn delete-btn" @click.stop="deleteCourse(course.id)" aria-label="Удалить">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                </button>
                <div class="expand-chevron" :class="{ rotated: expandedCourse === course.id }">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
              </div>
            </div>

            <!-- Lessons section (expanded) -->
            <transition name="slide-down">
              <div v-if="expandedCourse === course.id" class="lessons-panel">
                <div class="lessons-header">
                  <span class="lessons-label">Уроки курса</span>
                  <button class="btn-ghost-add" @click="openAddLesson(course.id)">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Добавить урок
                  </button>
                </div>

                <!-- Add lesson inline form -->
                <div v-if="addLessonCourseId === course.id" class="add-lesson-form">
                  <input v-model="newLessonTitle" type="text" placeholder="Название урока..." @keyup.enter="saveLesson(course.id)" />
                  <button class="btn-sm-primary" @click="saveLesson(course.id)">Добавить</button>
                  <button class="btn-sm-ghost" @click="addLessonCourseId = null">Отмена</button>
                </div>

                <div v-if="!courseLessons[course.id]?.length && addLessonCourseId !== course.id" class="no-lessons">Уроки не добавлены</div>

                <div v-for="(lesson, li) in (courseLessons[course.id] || [])" :key="lesson.id" class="lesson-row">
                  <div class="lesson-num">{{ li + 1 }}</div>
                  <div class="lesson-info">
                    <span class="lesson-title">{{ lesson.title }}</span>
                    <span class="lesson-mcount">{{ lesson.material_count }} материалов</span>
                  </div>
                  <button class="action-btn delete-btn" @click="deleteLesson(lesson.id, course.id)" aria-label="Удалить">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                  </button>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- ══ MATERIALS SECTION ════════════════════════════ -->
      <div v-if="activeSection === 'materials'">
        <div class="admin-topbar">
          <div>
            <h2 class="section-title">Материалы курсов</h2>
            <p class="section-sub">Загружайте видео, PDF, презентации, изображения и ссылки</p>
          </div>
          <button class="btn-primary-admin" @click="showUpload = !showUpload">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Добавить материал
          </button>
        </div>

        <transition name="slide-down">
          <div v-if="showUpload" class="panel-box mb-8">
            <h3 class="panel-title">Новый материал</h3>
            <div class="mode-tabs mb-6">
              <button class="mode-tab" :class="{ active: uploadMode === 'file' }" @click="uploadMode = 'file'">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Файл
              </button>
              <button class="mode-tab" :class="{ active: uploadMode === 'link' }" @click="uploadMode = 'link'">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                Ссылка
              </button>
            </div>

            <div class="two-col-grid">
              <div>
                <div class="input-group"><label class="input-label">Название *</label><input v-model="form.title" type="text" placeholder="Название материала" /></div>
                <div class="input-group"><label class="input-label">Описание</label><textarea v-model="form.description" rows="2" placeholder="Краткое описание..."></textarea></div>
                <div class="input-group">
                  <label class="input-label">Курс</label>
                  <select v-model="form.course_id" @change="onCourseChange">
                    <option value="">— Без курса —</option>
                    <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option>
                  </select>
                </div>
                <div class="input-group" v-if="form.course_id && availableLessons.length > 0">
                  <label class="input-label">Урок</label>
                  <select v-model="form.lesson_id">
                    <option value="">— Без урока —</option>
                    <option v-for="l in availableLessons" :key="l.id" :value="l.id">{{ l.title }}</option>
                  </select>
                </div>
              </div>
              <div>
                <div v-if="uploadMode === 'file'">
                  <div class="drop-zone" :class="{ 'drag-over': isDragging, 'has-file': form.file }" @dragover.prevent="isDragging=true" @dragleave="isDragging=false" @drop.prevent="onDrop" @click="$refs.fileInput.click()">
                    <input ref="fileInput" type="file" accept="video/*,image/*,.pdf,.ppt,.pptx,.doc,.docx" style="display:none" @change="e => form.file = e.target.files[0]" />
                    <div v-if="!form.file" class="drop-placeholder">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
                      <p>Перетащите файл или <strong>нажмите</strong></p>
                      <span>Видео, PDF, PPTX, IMG — до 500 МБ</span>
                    </div>
                    <div v-else class="file-preview">
                      <div class="file-type-badge" :class="'badge-' + detectedType">{{ detectedType.toUpperCase() }}</div>
                      <p class="file-name">{{ form.file.name }}</p>
                      <p class="file-size">{{ formatSize(form.file.size) }}</p>
                      <button class="remove-file" @click.stop="form.file = null">✕</button>
                    </div>
                  </div>
                </div>
                <div v-else>
                  <div class="input-group"><label class="input-label">URL *</label><input v-model="form.link_url" type="url" placeholder="https://youtube.com/..." /></div>
                </div>

                <div v-if="uploading" class="upload-progress-bar">
                  <div class="progress-track"><div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div></div>
                  <span>Загрузка на Cloudinary… {{ uploadProgress }}%</span>
                </div>
                <div v-if="uploadError" class="upload-error-msg">{{ uploadError }}</div>
                <button class="btn-submit mt-4" :disabled="uploading || !canSubmit" @click="submitUpload">
                  <svg v-if="uploading" class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                  <span v-else>Опубликовать материал</span>
                </button>
              </div>
            </div>
          </div>
        </transition>

        <!-- Filter + Table -->
        <div class="filter-bar">
          <div class="filter-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input v-model="search" type="text" placeholder="Поиск материалов..." /></div>
          <select v-model="filterType" class="filter-select"><option value="">Все типы</option><option value="video">Видео</option><option value="image">Изображение</option><option value="pdf">PDF</option><option value="presentation">Презентация</option><option value="link">Ссылка</option></select>
          <select v-model="filterCourse" class="filter-select"><option value="">Все курсы</option><option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option></select>
        </div>

        <div class="materials-table">
          <div class="table-head"><span>Материал</span><span>Тип</span><span>Курс / Урок</span><span>Размер</span><span>Дата</span><span></span></div>
          <div v-if="loadingMaterials" class="table-loading"><svg class="spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E30613" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></div>
          <div v-else-if="filteredMaterials.length === 0" class="table-empty"><p>Материалы не найдены</p></div>
          <div v-for="mat in filteredMaterials" :key="mat.id" class="table-row">
            <div class="mat-title-cell">
              <div class="mat-type-icon" :class="'icon-' + mat.type">
                <svg v-if="mat.type==='video'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                <svg v-else-if="mat.type==='image'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                <svg v-else-if="mat.type==='link'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                  <p class="mat-name" style="margin-bottom:0;">{{ mat.title }}</p>
                  <span v-if="mat.ai_status" class="ai-status-badge" :class="'ai-status-' + mat.ai_status">
                    {{ mat.ai_status === 'pending' ? '⌛ В очереди' : mat.ai_status === 'processing' ? '⚙️ Обработка' : mat.ai_status === 'completed' ? '✨ ИИ Готов' : '⚠️ Ошибка' }}
                  </span>
                </div>
                <p class="mat-desc">{{ mat.description || '—' }}</p>
                <p v-if="mat.ai_error" style="color:#ef4444; font-size: 11px; margin-top:2px;">{{ mat.ai_error }}</p>
              </div>
            </div>
            <span class="type-badge" :class="'badge-' + mat.type">{{ mat.type.toUpperCase() }}</span>
            <div><p class="mat-course">{{ mat.course_title || '—' }}</p><p class="mat-desc">{{ mat.lesson_title || '' }}</p></div>
            <span class="mat-size">{{ mat.file_size ? formatSize(mat.file_size) : '—' }}</span>
            <span class="mat-date">{{ formatDate(mat.created_at) }}</span>
            <div class="mat-actions">
              <button v-if="mat.ai_status === 'completed' || mat.type === 'document' || mat.type === 'file'" @click="openChunksModal(mat)" class="action-btn text-btn" title="Посмотреть текст" aria-label="Посмотреть текст">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              </button>
              <a v-if="mat.cdn_url" :href="mat.cdn_url" target="_blank" class="action-btn view-btn" aria-label="Открыть"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>
              <button class="action-btn delete-btn" @click="deleteMaterial(mat.id)" aria-label="Удалить"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></button>
            </div>
          </div>
        </div>
      </div>

      <!-- ══ MARKETPLACE SECTION ══════════════════════════ -->
      <div v-if="activeSection === 'marketplace'">
        <div class="admin-topbar">
          <div>
            <h2 class="section-title">Магазин подарков</h2>
            <p class="section-sub">Управляйте товарами, которые сотрудники могут обменять на Farovon Coins</p>
          </div>
          <button class="btn-primary-admin" @click="showProductForm = !showProductForm">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Добавить товар
          </button>
        </div>

        <transition name="slide-down">
          <div v-if="showProductForm" class="panel-box mb-8">
            <h3 class="panel-title">Новый товар</h3>
            <div class="two-col-grid">
              <div>
                <div class="input-group"><label class="input-label">Название *</label><input v-model="productForm.title" type="text" placeholder="Фирменная футболка ..." /></div>
                <div class="input-group"><label class="input-label">Описание</label><textarea v-model="productForm.description" rows="3" placeholder="Описание товара..."></textarea></div>
                <div class="two-col-grid" style="gap:16px;">
                  <div class="input-group"><label class="input-label">Цена (монеты) *</label><input v-model.number="productForm.price" type="number" placeholder="500" /></div>
                  <div class="input-group"><label class="input-label">Наличие (шт) *</label><input v-model.number="productForm.stock_count" type="number" placeholder="10" /></div>
                </div>
              </div>
              <div>
                <label class="input-label">Изображение товара</label>
                <div class="cover-drop" :class="{ 'has-file': productForm.imageFile }" @click="$refs.productImageInput.click()">
                  <input ref="productImageInput" type="file" accept="image/*" style="display:none" @change="e => productForm.imageFile = e.target.files[0]" />
                  <img v-if="productPreview" :src="productPreview" class="cover-preview-img" alt="Preview" />
                  <div v-else class="cover-placeholder">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <p>Добавить фото</p>
                  </div>
                </div>
                <button class="btn-submit mt-4" :disabled="productCreating || !productForm.title || !productForm.price" @click="createProduct">
                  <svg v-if="productCreating" class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                  <span v-else>Сохранить товар</span>
                </button>
              </div>
            </div>
          </div>
        </transition>

        <div v-if="loadingProducts" class="table-loading"><svg class="spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></div>
        <div v-else-if="products.length === 0" class="table-empty">
           <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <p>В магазине еще нет товаров</p>
        </div>
        <div v-else class="materials-table">
          <div class="table-head" style="grid-template-columns: 80px 1fr 100px 100px 70px;">
            <span>Фото</span>
            <span>Название</span>
            <span>Цена</span>
            <span>Остаток</span>
            <span></span>
          </div>
          <div v-for="product in products" :key="product.id" class="table-row" style="grid-template-columns: 80px 1fr 100px 100px 70px;">
            <img :src="product.image_url" class="course-thumb" style="width: 48px; height: 48px; border-radius: 12px;" />
            <div>
              <p class="mat-name">{{ product.title }}</p>
              <p class="mat-desc">{{ product.description }}</p>
            </div>
            <div class="badge-price-admin">
              <img src="../assets/coin.png" style="width: 14px; height: 14px;" />
              {{ product.price }}
            </div>
            <span class="mat-size">{{ product.stock_count }} шт.</span>
            <div class="mat-actions">
               <button class="action-btn delete-btn" @click="deleteProduct(product.id)" aria-label="Удалить">
                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
               </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ══ CHUNKS MODAL ══════════════════════════════ -->
      <transition name="fade">
        <div v-if="viewingChunksMaterial" class="modal-overlay" @click.self="closeChunksModal">
          <div class="modal-content">
            <div class="modal-header">
              <h3 class="modal-title">Распознанный текст: {{ viewingChunksMaterial.title }}</h3>
              <button class="close-btn" @click="closeChunksModal">✕</button>
            </div>
            
            <div v-if="loadingChunks" class="modal-body flex-center">
              <svg class="spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            </div>
            
            <div v-else-if="currentChunks.length === 0" class="modal-body flex-center empty-state">
              <p>Текст не извлечен или не разбит на чанки. Убедитесь, что ИИ задача была успешна.</p>
            </div>
            
            <div v-else class="modal-body chunks-list">
              <div v-for="(chunk, index) in currentChunks" :key="chunk.id" class="chunk-item">
                <div class="chunk-header">
                  <span class="chunk-number">Чанк #{{ index + 1 }}</span>
                  <span class="chunk-length">{{ chunk.content.length }} симв.</span>
                </div>
                <div class="chunk-content">{{ chunk.content }}</div>
              </div>
            </div>
          </div>
        </div>
      </transition>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import logoSrc from '../assets/logo.png';

// Import New Admin Components
import AdminDashboard from '../components/admin/AdminDashboard.vue';
import TeamAnalytics from '../components/admin/TeamAnalytics.vue';
import ReportBuilder from '../components/admin/ReportBuilder.vue';
import ReportHistory from '../components/admin/ReportHistory.vue';
import EmployeeHRProfile from '../components/admin/EmployeeHRProfile.vue';

const API = `http://${window.location.hostname}:5001`;
const router = useRouter();
const admin = ref(null);

onMounted(() => {
  const stored = localStorage.getItem('farovon_admin');
  if (!stored) { router.push('/admin'); return; }
  admin.value = JSON.parse(stored);
  loadCourses();
  loadMaterials();
  loadProducts();
});

const logout = () => { localStorage.removeItem('farovon_admin'); router.push('/admin'); };
const activeSection = ref('dashboard');
const selectedEmployeeId = ref(null);

const openProfile = (id) => {
    selectedEmployeeId.value = id;
    activeSection.value = 'employee-profile';
};

const handleReportSent = (report) => {
    // Notify manager (Simulation)
    alert(`Отчёт за ${report.period} успешно отправлен руководителю ${report.manager || 'Алишер Саидов (COO)'}.\nУведомление отправлено.`);
    activeSection.value = 'report-history';
};

// ── COURSES ──────────────────────────────────────────────
const courses = ref([]);
const loadingCourses = ref(false);
const showCourseForm = ref(false);
const courseCreating = ref(false);
const expandedCourse = ref(null);
const courseLessons = ref({}); // courseId → lessons[]
const addLessonCourseId = ref(null);
const newLessonTitle = ref('');

const courseForm = ref({ title: '', description: '', category: '', coverFile: null });
const coverPreview = computed(() => courseForm.value.coverFile ? URL.createObjectURL(courseForm.value.coverFile) : null);

const loadCourses = async () => {
  loadingCourses.value = true;
  const res = await fetch(`${API}/api/admin/courses`);
  courses.value = await res.json();
  loadingCourses.value = false;
};

const createCourse = async () => {
  if (!courseForm.value.title || courseCreating.value) return;
  courseCreating.value = true;
  const fd = new FormData();
  fd.append('title', courseForm.value.title);
  if (courseForm.value.description) fd.append('description', courseForm.value.description);
  if (courseForm.value.category) fd.append('category', courseForm.value.category);
  if (courseForm.value.coverFile) fd.append('cover', courseForm.value.coverFile);
  const res = await fetch(`${API}/api/admin/courses`, { method: 'POST', body: fd });
  const data = await res.json();
  if (res.ok) {
    courses.value.unshift({ ...data.course, lesson_count: 0, material_count: 0 });
    courseForm.value = { title: '', description: '', category: '', coverFile: null };
    showCourseForm.value = false;
  }
  courseCreating.value = false;
};

const deleteCourse = async (id) => {
  if (!confirm('Удалить этот курс?')) return;
  await fetch(`${API}/api/admin/courses/${id}`, { method: 'DELETE' });
  courses.value = courses.value.filter(c => c.id !== id);
  if (expandedCourse.value === id) expandedCourse.value = null;
};

const toggleCourse = async (id) => {
  if (expandedCourse.value === id) { expandedCourse.value = null; return; }
  expandedCourse.value = id;
  if (!courseLessons.value[id]) await loadLessons(id);
};

const loadLessons = async (courseId) => {
  const res = await fetch(`${API}/api/admin/courses/${courseId}/lessons`);
  courseLessons.value[courseId] = await res.json();
};

const openAddLesson = (courseId) => { addLessonCourseId.value = courseId; newLessonTitle.value = ''; };

const saveLesson = async (courseId) => {
  if (!newLessonTitle.value.trim()) return;
  const order = (courseLessons.value[courseId]?.length || 0);
  const res = await fetch(`${API}/api/admin/courses/${courseId}/lessons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: newLessonTitle.value.trim(), display_order: order }),
  });
  const data = await res.json();
  if (res.ok) {
    if (!courseLessons.value[courseId]) courseLessons.value[courseId] = [];
    courseLessons.value[courseId].push({ ...data.lesson, material_count: 0 });
    const c = courses.value.find(x => x.id === courseId);
    if (c) c.lesson_count++;
  }
  addLessonCourseId.value = null;
  newLessonTitle.value = '';
};

const deleteLesson = async (lessonId, courseId) => {
  if (!confirm('Удалить урок?')) return;
  await fetch(`${API}/api/admin/lessons/${lessonId}`, { method: 'DELETE' });
  courseLessons.value[courseId] = courseLessons.value[courseId].filter(l => l.id !== lessonId);
  const c = courses.value.find(x => x.id === courseId);
  if (c) c.lesson_count--;
};

// ── MARKETPLACE ──────────────────────────────────────────
const products = ref([]);
const loadingProducts = ref(false);
const showProductForm = ref(false);
const productCreating = ref(false);
const productForm = ref({ title: '', description: '', price: null, stock_count: 10, imageFile: null });
const productPreview = computed(() => productForm.value.imageFile ? URL.createObjectURL(productForm.value.imageFile) : null);

const loadProducts = async () => {
  loadingProducts.value = true;
  try {
    const res = await fetch(`${API}/api/admin/marketplace/products`);
    products.value = await res.json();
  } catch (err) { console.error(err); }
  finally { loadingProducts.value = false; }
};

const createProduct = async () => {
  if (!productForm.value.title || !productForm.value.price || productCreating.value) return;
  productCreating.value = true;
  try {
    const fd = new FormData();
    fd.append('title', productForm.value.title);
    fd.append('description', productForm.value.description);
    fd.append('price', productForm.value.price);
    fd.append('stock_count', productForm.value.stock_count);
    if (productForm.value.imageFile) fd.append('image', productForm.value.imageFile);

    const res = await fetch(`${API}/api/admin/marketplace/products`, {
      method: 'POST',
      body: fd
    });
    const data = await res.json();
    if (res.ok) {
      products.value.unshift(data.product);
      productForm.value = { title: '', description: '', price: null, stock_count: 10, imageFile: null };
      showProductForm.value = false;
    } else {
      alert(data.error || 'Ошибка при сохранении товара');
    }
  } catch (err) {
    console.error(err);
    alert('Сетевая ошибка или ошибка сервера');
  } finally {
    productCreating.value = false;
  }
};

const deleteProduct = async (id) => {
  if (!confirm('Удалить этот товар?')) return;
  try {
    await fetch(`${API}/api/admin/marketplace/products/${id}`, { method: 'DELETE' });
    products.value = products.value.filter(p => p.id !== id);
  } catch (err) { console.error(err); }
};

// ── MATERIALS ─────────────────────────────────────────────
const materials = ref([]);
const loadingMaterials = ref(false);
const showUpload = ref(false);
const uploadMode = ref('file');
const isDragging = ref(false);
const uploading = ref(false);
const uploadProgress = ref(0);
const uploadError = ref('');
const fileInput = ref(null);
const search = ref('');
const filterType = ref('');
const filterCourse = ref('');
const availableLessons = ref([]);

const form = ref({ title: '', description: '', course_id: '', lesson_id: '', file: null, link_url: '' });

const detectedType = computed(() => {
  if (!form.value.file) return 'file';
  const mime = form.value.file.type;
  const ext = form.value.file.name.split('.').pop().toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';
  if (mime === 'application/pdf') return 'pdf';
  if (['ppt', 'pptx'].includes(ext)) return 'presentation';
  return 'file';
});

const canSubmit = computed(() => {
  if (!form.value.title.trim()) return false;
  return uploadMode.value === 'file' ? !!form.value.file : !!form.value.link_url.trim();
});

const onDrop = (e) => { isDragging.value = false; form.value.file = e.dataTransfer.files[0] || null; };

const onCourseChange = async () => {
  form.value.lesson_id = '';
  if (!form.value.course_id) { availableLessons.value = []; return; }
  const res = await fetch(`${API}/api/admin/courses/${form.value.course_id}/lessons`);
  availableLessons.value = await res.json();
};

const loadMaterials = async () => {
  loadingMaterials.value = true;
  const res = await fetch(`${API}/api/admin/materials`);
  materials.value = await res.json();
  loadingMaterials.value = false;
};

const filteredMaterials = computed(() => {
  let list = materials.value;
  if (search.value) { const q = search.value.toLowerCase(); list = list.filter(m => m.title.toLowerCase().includes(q)); }
  if (filterType.value) list = list.filter(m => m.type === filterType.value);
  if (filterCourse.value) list = list.filter(m => m.course_id == filterCourse.value);
  return list;
});

const submitUpload = async () => {
  if (!canSubmit.value || uploading.value) return;
  uploading.value = true; uploadError.value = ''; uploadProgress.value = 20;
  try {
    const fd = new FormData();
    fd.append('title', form.value.title);
    if (form.value.description) fd.append('description', form.value.description);
    if (form.value.course_id) fd.append('course_id', form.value.course_id);
    if (form.value.lesson_id) fd.append('lesson_id', form.value.lesson_id);
    if (uploadMode.value === 'file') fd.append('file', form.value.file);
    else fd.append('link_url', form.value.link_url);
    uploadProgress.value = 40;
    const res = await fetch(`${API}/api/admin/materials/upload`, { method: 'POST', body: fd });
    uploadProgress.value = 90;
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    materials.value.unshift(data.material);
    uploadProgress.value = 100;
    setTimeout(() => {
      form.value = { title: '', description: '', course_id: '', lesson_id: '', file: null, link_url: '' };
      showUpload.value = false; uploadProgress.value = 0;
      if (form.value.course_id) loadLessons(form.value.course_id);
    }, 500);
  } catch (e) { uploadError.value = e.message; uploadProgress.value = 0; }
  finally { uploading.value = false; }
};

// ── CHUNKS MODAL LOGIC ────────────────────────────────────
const viewingChunksMaterial = ref(null);
const currentChunks = ref([]);
const loadingChunks = ref(false);

const openChunksModal = async (material) => {
  viewingChunksMaterial.value = material;
  loadingChunks.value = true;
  currentChunks.value = [];
  try {
    const res = await fetch(`${API}/api/admin/materials/${material.id}/chunks`);
    if (res.ok) {
      const data = await res.json();
      currentChunks.value = data.chunks || [];
    }
  } catch (err) {
    console.error('Error loading chunks:', err);
  } finally {
    loadingChunks.value = false;
  }
};

const closeChunksModal = () => {
  viewingChunksMaterial.value = null;
  currentChunks.value = [];
};

const deleteMaterial = async (id) => {
  if (!confirm('Удалить материал?')) return;
  await fetch(`${API}/api/admin/materials/${id}`, { method: 'DELETE' });
  materials.value = materials.value.filter(m => m.id !== id);
};

const formatSize = (b) => {
  if (!b) return '—';
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
};
const formatDate = (dt) => dt ? new Date(dt).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
</script>

<style scoped>
.admin-shell { display: flex; min-height: 100vh; background: var(--bg-main); font-family: var(--font-body); }

/* ── SIDEBAR ─────────────────────────────────────────── */
.sidebar { width: 260px; flex-shrink: 0; background: var(--surface); border-right: 1px solid var(--border-color); display: flex; flex-direction: column; }
.sidebar-brand { display: flex; align-items: center; gap: 14px; padding: 28px 24px 24px; border-bottom: 1px solid var(--border-color); }
.sidebar-logo { width: 36px; height: 36px; object-fit: contain; }
.sidebar-app-name { font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: var(--brand-navy); }
.sidebar-subtitle { font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.sidebar-nav { flex: 1; padding: 16px 12px; }
.nav-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 16px; border: none; border-radius: 12px; font-family: var(--font-body); font-size: 14px; font-weight: 600; color: var(--text-secondary); background: transparent; cursor: pointer; transition: all 0.2s ease; text-align: left; }
.nav-item:hover { background: var(--bg-main); color: var(--brand-primary); }
.nav-item.active { background: var(--brand-primary); color: white; }
.sidebar-footer { padding: 16px 16px 24px; border-top: 1px solid var(--border-color); display: flex; align-items: center; gap: 12px; }
.admin-pill { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.admin-avatar { width: 36px; height: 36px; background: var(--brand-primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; flex-shrink: 0; }
.admin-name { font-size: 13px; font-weight: 700; color: var(--brand-navy); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.admin-role { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.logout-btn-admin { background: none; border: 1px solid var(--border-color); border-radius: 10px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; flex-shrink: 0; }
.logout-btn-admin:hover { border-color: var(--brand-primary); color: var(--brand-primary); }

/* ── MAIN ────────────────────────────────────────────── */
.admin-main { flex: 1; overflow-y: auto; padding: 40px 48px; min-width: 0; }
.admin-topbar { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 32px; }
.section-title { font-family: var(--font-heading); font-size: 24px; font-weight: 800; color: var(--brand-navy); margin-bottom: 4px; }
.section-sub { font-size: 14px; color: var(--text-muted); font-weight: 500; }
.btn-primary-admin { display: flex; align-items: center; gap: 8px; background: var(--brand-primary); color: white; border: none; border-radius: 12px; padding: 12px 20px; font-family: var(--font-heading); font-size: 14px; font-weight: 700; cursor: pointer; transition: background 0.2s; flex-shrink: 0; }
.btn-primary-admin:hover { background: var(--brand-primary-dark); }

/* ── PANEL BOX (form container) ──────────────────────── */
.panel-box { background: var(--surface); border: 1px solid var(--border-color); border-radius: 20px; padding: 32px; overflow: hidden; }
.panel-title { font-family: var(--font-heading); font-size: 18px; font-weight: 700; color: var(--brand-navy); margin-bottom: 24px; }
.two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }

/* Light form inputs */
.panel-box .input-label, .two-col-grid .input-label { color: var(--text-muted); }
.panel-box input, .panel-box textarea, .panel-box select { background: var(--bg-main); border: 1.5px solid var(--border-color); color: var(--text-primary); border-radius: 12px; height: 48px; padding: 0 16px; width: 100%; transition: all 0.2s; }
.panel-box input::placeholder, .panel-box textarea::placeholder { color: var(--text-muted); }
.panel-box input:focus, .panel-box textarea:focus, .panel-box select:focus { border-color: var(--brand-primary); outline: none; box-shadow: 0 0 0 3px var(--brand-primary-light); }
.panel-box textarea { height: auto; padding: 14px 16px; resize: vertical; }

/* Cover drop */
.cover-drop { border: 2px dashed var(--border-color); border-radius: 16px; height: 180px; display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; transition: border-color 0.2s; }
.cover-drop:hover, .cover-drop.has-file { border-color: var(--brand-primary); border-style: solid; }
.cover-preview-img { width: 100%; height: 100%; object-fit: cover; }
.cover-placeholder { text-align: center; color: var(--text-muted); }
.cover-placeholder svg { margin: 0 auto 12px; display: block; color: var(--text-muted); }
.cover-placeholder p { font-size: 14px; font-weight: 600; color: var(--text-secondary); }

/* Drop zone */
.drop-zone { border: 2px dashed var(--border-color); border-radius: 16px; padding: 32px 24px; text-align: center; cursor: pointer; transition: all 0.2s; min-height: 180px; display: flex; align-items: center; justify-content: center; }
.drop-zone:hover, .drop-zone.drag-over { border-color: var(--brand-primary); background: var(--brand-primary-light); }
.drop-zone.has-file { border-color: #15803D; border-style: solid; background: rgba(21,128,61,0.05); }
.drop-placeholder { color: var(--text-muted); }
.drop-placeholder svg { margin: 0 auto 12px; display: block; color: var(--text-muted); }
.drop-placeholder p { font-size: 14px; font-weight: 600; color: var(--text-secondary); margin-bottom: 4px; }
.drop-placeholder p strong { color: var(--brand-primary); }
.drop-placeholder span { font-size: 12px; color: var(--text-muted); }
.file-preview { position: relative; text-align: center; }
.file-type-badge { display: inline-block; padding: 4px 12px; border-radius: 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.06em; margin-bottom: 10px; background: var(--brand-primary-light); color: var(--brand-primary); }
.badge-video { background: rgba(124,58,237,0.1); color: #7C3AED; }
.badge-image { background: rgba(21,128,61,0.1); color: #15803D; }
.badge-pdf { background: rgba(220,38,38,0.1); color: #DC2626; }
.badge-presentation { background: rgba(234,88,12,0.1); color: #EA580C; }
.badge-link { background: rgba(59,130,246,0.1); color: #3B82F6; }
.badge-file { background: var(--bg-main); color: var(--text-secondary); }
.file-name { font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.file-size { font-size: 12px; color: var(--text-muted); }
.remove-file { position: absolute; top: -6px; right: -6px; background: var(--border-color); color: var(--text-secondary); border: none; border-radius: 50%; width: 22px; height: 22px; font-size: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

.upload-progress-bar { margin-top: 12px; font-size: 12px; color: var(--text-muted); font-weight: 600; }
.progress-track { height: 4px; background: var(--bg-main); border-radius: 2px; margin-bottom: 6px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--brand-primary); border-radius: 2px; transition: width 0.35s ease; }
.upload-error-msg { margin-top: 10px; background: #FEF2F2; border: 1px solid #FCA5A5; color: #B91C1C; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-weight: 600; }

.btn-submit { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 48px; background: #E30613; color: white; border: none; border-radius: 12px; font-family: var(--font-heading); font-size: 15px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
.btn-submit:hover:not(:disabled) { background: #C30511; }
.btn-submit:disabled { opacity: 0.4; cursor: not-allowed; }

/* Mode tabs */
.mode-tabs { display: flex; gap: 8px; }
.mode-tab { display: flex; align-items: center; gap: 8px; padding: 10px 20px; border: 1.5px solid var(--border-color); border-radius: 10px; background: transparent; font-family: var(--font-body); font-size: 14px; font-weight: 700; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
.mode-tab:hover { border-color: var(--brand-primary); color: var(--brand-primary); }
.mode-tab.active { background: var(--brand-primary); border-color: var(--brand-primary); color: white; }

/* ── COURSES GRID ────────────────────────────────────── */
.courses-grid { display: flex; flex-direction: column; gap: 12px; }
.course-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; transition: border-color 0.2s; }
.course-card.expanded { border-color: var(--brand-primary); }
.course-card-head { display: flex; align-items: center; gap: 16px; padding: 20px 24px; cursor: pointer; transition: background 0.2s; }
.course-card-head:hover { background: var(--bg-main); }
.course-thumb { width: 56px; height: 40px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
.course-thumb-placeholder { width: 56px; height: 40px; border-radius: 8px; background: var(--bg-main); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--text-muted); }
.course-meta { flex: 1; min-width: 0; }
.course-name { font-size: 15px; font-weight: 700; color: var(--brand-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 4px; }
.course-stats { display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--text-muted); font-weight: 600; }
.course-stats span { display: flex; align-items: center; gap: 4px; }
.cat-tag { background: var(--brand-primary-light); color: var(--brand-primary); padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; }
.course-card-actions { display: flex; align-items: center; gap: 8px; }
.expand-chevron { color: var(--text-muted); transition: transform 0.25s ease; display: flex; align-items: center; }
.expand-chevron.rotated { transform: rotate(180deg); }

/* ── LESSONS ─────────────────────────────────────────── */
.lessons-panel { border-top: 1px solid var(--border-color); background: var(--bg-main); padding: 20px 24px; }
.lessons-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.lessons-label { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.btn-ghost-add { display: flex; align-items: center; gap: 6px; background: none; border: 1.5px solid var(--border-color); border-radius: 8px; padding: 6px 12px; font-family: var(--font-body); font-size: 12px; font-weight: 700; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
.btn-ghost-add:hover { border-color: var(--brand-primary); color: var(--brand-primary); }
.add-lesson-form { display: flex; gap: 8px; margin-bottom: 12px; }
.add-lesson-form input { flex: 1; background: var(--surface); border: 1.5px solid var(--border-color); border-radius: 10px; padding: 10px 14px; color: var(--text-primary); font-family: var(--font-body); font-size: 14px; }
.add-lesson-form input:focus { outline: none; border-color: var(--brand-primary); }
.btn-sm-primary { background: var(--brand-primary); color: white; border: none; border-radius: 10px; padding: 10px 16px; font-family: var(--font-body); font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.btn-sm-ghost { background: transparent; color: var(--text-secondary); border: 1.5px solid var(--border-color); border-radius: 10px; padding: 10px 16px; font-family: var(--font-body); font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.no-lessons { font-size: 13px; color: var(--text-muted); font-weight: 600; padding: 8px 0; }
.lesson-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border-color); }
.lesson-row:last-child { border-bottom: none; }
.lesson-num { width: 24px; height: 24px; background: var(--bg-main); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: var(--text-muted); flex-shrink: 0; }
.lesson-info { flex: 1; min-width: 0; }
.lesson-title { font-size: 14px; font-weight: 700; color: var(--brand-navy); display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lesson-mcount { font-size: 11px; color: var(--text-muted); font-weight: 600; }

/* ── FILTER + TABLE ──────────────────────────────────── */
.filter-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.filter-search { flex: 1; display: flex; align-items: center; gap: 10px; background: var(--surface); border: 1px solid var(--border-color); border-radius: 12px; padding: 0 16px; height: 44px; color: var(--text-muted); }
.filter-search input { border: none; background: transparent; color: var(--text-primary); font-size: 14px; flex: 1; height: 100%; }
.filter-search input::placeholder { color: var(--text-muted); }
.filter-search input:focus { outline: none; }
.filter-select { height: 44px; padding: 0 36px 0 14px; background: var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center; border: 1px solid var(--border-color); border-radius: 12px; color: var(--text-secondary); font-family: var(--font-body); font-size: 14px; font-weight: 600; cursor: pointer; appearance: none; -webkit-appearance: none; }
.materials-table { background: var(--surface); border: 1px solid var(--border-color); border-radius: 20px; overflow: hidden; }
.table-head { display: grid; grid-template-columns: 2fr 90px 1fr 80px 100px 70px; padding: 14px 24px; border-bottom: 1px solid var(--border-color); font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); gap: 16px; }
.table-row { display: grid; grid-template-columns: 2fr 90px 1fr 80px 100px 70px; padding: 16px 24px; border-bottom: 1px solid var(--bg-main); align-items: center; gap: 16px; background: var(--white); transition: background 0.2s; }
.table-row:hover { background: var(--bg-main); }
.table-row:last-child { border-bottom: none; }
.table-loading, .table-empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 60px 0; color: var(--text-muted); font-size: 14px; font-weight: 500; }
.mat-title-cell { display: flex; align-items: center; gap: 12px; min-width: 0; }
.mat-type-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.mat-type-icon.icon-video { background: rgba(124,58,237,0.1); color: #7C3AED; }
.mat-type-icon.icon-image { background: rgba(21,128,61,0.1); color: #15803D; }
.mat-type-icon.icon-pdf { background: rgba(220,38,38,0.1); color: #DC2626; }
.mat-type-icon.icon-presentation { background: rgba(234,88,12,0.1); color: #EA580C; }
.mat-type-icon.icon-link { background: rgba(59,130,246,0.1); color: #3B82F6; }
.mat-type-icon.icon-file { background: var(--bg-main); color: var(--text-secondary); }
.mat-name { font-size: 14px; font-weight: 700; color: var(--brand-navy); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mat-desc { font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mat-course { font-size: 13px; color: var(--text-secondary); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mat-size { font-size: 13px; color: var(--text-muted); }
.mat-date { font-size: 12px; color: var(--text-muted); }
.type-badge { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; letter-spacing: 0.05em; display: inline-block; }
.ai-status-badge { font-size: 10px; padding: 2px 6px; border-radius: 4px; font-weight: 700; }
.ai-status-pending { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }
.ai-status-processing { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
.ai-status-completed { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.ai-status-error { background: rgba(239, 68, 68, 0.1); color: #EF4444; }
.mat-actions { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
.action-btn { width: 32px; height: 32px; border: none; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; text-decoration: none; }
.view-btn { background: rgba(59,130,246,0.1); color: #3B82F6; }
.view-btn:hover { background: rgba(59,130,246,0.25); }
.text-btn { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.text-btn:hover { background: rgba(16, 185, 129, 0.25); }
.delete-btn { background: rgba(220,38,38,0.1); color: #DC2626; }
.delete-btn:hover { background: rgba(220,38,38,0.25); }

/* Animations */
.slide-down-enter-active { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
.slide-down-enter-from { opacity: 0; transform: translateY(-12px); }
.slide-down-leave-active { transition: all 0.2s ease; }
.slide-down-leave-to { opacity: 0; transform: translateY(-8px); }
@keyframes spin { to { transform: rotate(360deg); } }
.spin { animation: spin 0.8s linear infinite; }
.mt-4 { margin-top: 16px; }
.mb-8 { margin-bottom: 32px; }
.mb-6 { margin-bottom: 24px; }

/* ── MODALS ──────────────────────────────────────────── */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 24px; }
.modal-content { background: var(--surface); border: 1px solid var(--border-color); border-radius: 20px; width: 100%; max-width: 800px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: var(--shadow-lg); }
.modal-header { padding: 20px 24px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; }
.modal-title { font-family: var(--font-heading); color: var(--brand-navy); font-size: 18px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 16px; }
.close-btn { background: none; border: none; color: var(--text-muted); font-size: 18px; cursor: pointer; padding: 4px; display: flex; align-items: center; justify-content: center; transition: color 0.2s; }
.close-btn:hover { color: var(--brand-navy); }
.modal-body { padding: 24px; overflow-y: auto; flex: 1; }
.flex-center { display: flex; justify-content: center; align-items: center; min-height: 200px; }
.empty-state { color: var(--text-muted); font-size: 14px; text-align: center; }
.chunks-list { display: flex; flex-direction: column; gap: 16px; }
.chunk-item { background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 12px; padding: 16px; }
.chunk-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px dashed var(--border-color); }
.chunk-number { font-size: 12px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.chunk-length { font-size: 11px; color: var(--text-secondary); font-weight: 600; background: var(--surface); padding: 2px 8px; border-radius: 10px; }
.chunk-content { color: var(--text-primary); font-size: 14px; line-height: 1.6; white-space: pre-wrap; font-family: var(--font-body); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.badge-price-admin {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(227, 6, 19, 0.1);
  color: #E30613;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 800;
  width: fit-content;
}

.sidebar-divider {
    height: 1px;
    background: var(--border-color);
    margin: 12px 16px;
    opacity: 0.6;
}
</style>
