import { APP_CONFIG } from './config.ts';
import type { TaskManager } from './taskManager.ts';
import type {
  ModalMode,
  Task,
  TaskFilter,
  TaskFormInput,
  TaskStats,
  TaskStatus,
  ValidationResult,
} from './types.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDeadline(isoDate: string): string {
  const parts: string[] = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }

  const year: number = Number(parts[0]);
  const monthIndex: number = Number(parts[1]) - 1;
  const day: number = Number(parts[2]);
  const date = new Date(year, monthIndex, day);

  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getDeadlineHint(isoDate: string, isCompleted: boolean): string {
  if (isCompleted) {
    return '';
  }

  const parts: string[] = isoDate.split('-');
  if (parts.length !== 3) {
    return '';
  }

  const target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays: number = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return 'Lewat tenggat';
  }
  if (diffDays === 0) {
    return 'Hari ini';
  }
  if (diffDays === 1) {
    return 'Besok';
  }
  return '';
}

function attachLightDismissFallback(dialog: HTMLDialogElement): void {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return;
  }

  let pressedOutside: boolean = false;
  const isOutside = (event: PointerEvent): boolean => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  dialog.addEventListener('pointerdown', (event: PointerEvent) => {
    pressedOutside = isOutside(event);
  });

  dialog.addEventListener('pointerup', (event: PointerEvent) => {
    if (pressedOutside && isOutside(event)) {
      dialog.close();
    }
    pressedOutside = false;
  });
}

export class MyTaskUI {
  private readonly root: HTMLElement;
  private readonly manager: TaskManager;
  private activeFilter: TaskFilter = 'Semua';
  private modalMode: ModalMode = 'create';
  private editingTaskId: string | null = null;
  private pendingDeleteId: string | null = null;
  private toastTimerId: number | null = null;

  private taskDialog!: HTMLDialogElement;
  private taskDialogTitle!: HTMLElement;
  private taskForm!: HTMLFormElement;
  private titleInput!: HTMLInputElement;
  private courseInput!: HTMLInputElement;
  private deadlineInput!: HTMLInputElement;
  private statusSelect!: HTMLSelectElement;
  private descriptionInput!: HTMLTextAreaElement;
  private submitButton!: HTMLButtonElement;

  private deleteDialog!: HTMLDialogElement;
  private deleteTaskNameEl!: HTMLElement;

  private totalCountEl!: HTMLElement;
  private pendingCountEl!: HTMLElement;
  private completedCountEl!: HTMLElement;
  private taskListEl!: HTMLElement;
  private filterButtons!: NodeListOf<HTMLButtonElement>;
  private toastEl!: HTMLElement;
  private liveAnnouncerEl!: HTMLElement;

  constructor(root: HTMLElement, manager: TaskManager) {
    this.root = root;
    this.manager = manager;
  }

  public init(): void {
    document.title = `${APP_CONFIG.appName} — Daftar Tugas Kuliah`;
    this.renderShell();
    this.cacheElements();
    this.bindEvents();
    this.renderAll();
  }

  private renderShell(): void {
    const appName: string = escapeHtml(APP_CONFIG.appName);
    const appVersion: string = escapeHtml(APP_CONFIG.appVersion);

    this.root.innerHTML = `
      <div class="app-shell">
        <nav class="back-nav" aria-label="Navigasi kembali">
          <a href="../index.html" class="back-link">
            <svg class="back-icon" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
              <path d="M13 8H3"></path>
              <path d="M7.5 3.5L3 8l4.5 4.5"></path>
            </svg>
            Kembali ke Beranda
          </a>
        </nav>

        <header class="app-header">
          <div class="brand">
            <a href="#top" class="brand-name">${appName}</a>
          </div>
          <nav class="header-nav" aria-label="Navigasi utama">
            <a href="#ringkasan" class="nav-link">Ringkasan</a>
            <a href="#daftar-tugas" class="nav-link">Daftar Tugas</a>
          </nav>
        </header>

        <section id="top" class="intro-section">
          <div class="intro-text">
            <h1>Daftar Tugas Kuliah</h1>
            <p>Kelola seluruh tugas mata kuliah, tenggat waktu, dan status pengerjaan Anda secara terstruktur.</p>
          </div>
          <div class="intro-action">
            <button type="button" class="btn btn-primary" id="hero-add-btn">
              + Tambah Tugas Baru
            </button>
          </div>
        </section>

        <main class="app-main">
          <section id="ringkasan" class="stats-section" aria-labelledby="stats-heading">
            <h2 id="stats-heading" class="visually-hidden">Ringkasan Tugas</h2>
            <div class="stats-grid">
              <article class="stat-card">
                <span class="stat-label">Seluruh Tugas</span>
                <strong class="stat-value" id="stat-total">0</strong>
                <span class="stat-note">Total tugas tercatat</span>
              </article>
              <article class="stat-card">
                <span class="stat-label">Belum Selesai</span>
                <strong class="stat-value" id="stat-pending">0</strong>
                <span class="stat-note">Perlu segera dikerjakan</span>
              </article>
              <article class="stat-card">
                <span class="stat-label">Selesai</span>
                <strong class="stat-value" id="stat-completed">0</strong>
                <span class="stat-note">Tugas telah diselesaikan</span>
              </article>
            </div>
          </section>

          <section id="daftar-tugas" class="tasks-section" aria-labelledby="tasks-heading">
            <div class="section-header">
              <h2 id="tasks-heading">Daftar Tugas</h2>
              <div class="filter-group" role="group" aria-label="Filter status tugas">
                <button type="button" class="filter-btn is-active" data-filter="Semua" aria-pressed="true">
                  Semua
                </button>
                <button type="button" class="filter-btn" data-filter="Belum Selesai" aria-pressed="false">
                  Belum Selesai
                </button>
                <button type="button" class="filter-btn" data-filter="Selesai" aria-pressed="false">
                  Selesai
                </button>
              </div>
            </div>

            <div id="task-list" class="task-list" aria-live="polite"></div>
          </section>
        </main>

        <footer class="app-footer">
          <p>${appName} v${appVersion} &middot;.</p>
        </footer>
      </div>

      <dialog id="task-dialog" class="modal-dialog" closedby="any" aria-labelledby="task-dialog-title">
        <div class="modal-header">
          <h1 id="task-dialog-title" class="modal-title">Tambah Tugas Baru</h1>
          <button type="button" class="icon-close-btn" id="close-task-dialog-btn" aria-label="Tutup jendela">
            &times;
          </button>
        </div>
        <form id="task-form" class="modal-form" novalidate>
          <div class="form-field">
            <label for="task-title">Nama Tugas <span class="required-mark" aria-hidden="true">*</span></label>
            <input
              type="text"
              id="task-title"
              name="title"
              required
              maxlength="120"
              placeholder="Contoh: Laporan Praktikum Basis Data"
              aria-invalid="false"
              data-error="error-title"
              autofocus
            />
            <p id="error-title" class="error-msg">
              <span class="error-icon" role="img" aria-label="Error">!</span>
              <span class="error-text">Nama tugas wajib diisi.</span>
            </p>
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="task-course">Mata Kuliah <span class="required-mark" aria-hidden="true">*</span></label>
              <input
                type="text"
                id="task-course"
                name="course"
                required
                maxlength="100"
                placeholder="Contoh: Pengembangan Web"
                aria-invalid="false"
                data-error="error-course"
              />
              <p id="error-course" class="error-msg">
                <span class="error-icon" role="img" aria-label="Error">!</span>
                <span class="error-text">Nama mata kuliah wajib diisi.</span>
              </p>
            </div>

            <div class="form-field">
              <label for="task-deadline">Deadline <span class="required-mark" aria-hidden="true">*</span></label>
              <input
                type="date"
                id="task-deadline"
                name="deadline"
                required
                aria-invalid="false"
                data-error="error-deadline"
              />
              <p id="error-deadline" class="error-msg">
                <span class="error-icon" role="img" aria-label="Error">!</span>
                <span class="error-text">Deadline tugas wajib dipilih.</span>
              </p>
            </div>
          </div>

          <div class="form-field">
            <label for="task-status">Status Pengerjaan</label>
            <select id="task-status" name="status" aria-invalid="false">
              <option value="Belum Selesai">Belum Selesai</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>

          <div class="form-field">
            <label for="task-description">Deskripsi Tugas</label>
            <textarea
              id="task-description"
              name="description"
              rows="3"
              maxlength="500"
              placeholder="Tuliskan catatan, ketentuan pengumpulan, atau detail tugas (opsional)."
              aria-invalid="false"
            ></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="cancel-task-btn">Batal</button>
            <button type="submit" class="btn btn-primary" id="submit-task-btn">Simpan Tugas</button>
          </div>
        </form>
      </dialog>

      <dialog id="delete-dialog" class="modal-dialog modal-dialog--sm" closedby="any" aria-labelledby="delete-dialog-title">
        <div class="modal-header">
          <h1 id="delete-dialog-title" class="modal-title">Hapus Tugas</h1>
          <button type="button" class="icon-close-btn" id="close-delete-dialog-btn" aria-label="Tutup jendela">
            &times;
          </button>
        </div>
        <form method="dialog" class="modal-body-delete">
          <p class="delete-copy">
            Apakah Anda yakin ingin menghapus tugas <strong id="delete-task-name"></strong>? Tindakan ini tidak dapat dibatalkan.
          </p>
          <div class="modal-actions">
            <button type="submit" value="cancel" class="btn btn-secondary" autofocus>Batal</button>
            <button type="submit" value="confirm" class="btn btn-primary">Hapus Tugas</button>
          </div>
        </form>
      </dialog>

      <div id="toast" class="toast" role="status" aria-live="polite" aria-atomic="true"></div>
      <div id="sr-announcer" class="visually-hidden" aria-live="polite"></div>
    `;
  }

  private cacheElements(): void {
    this.taskDialog = this.getRequiredElement<HTMLDialogElement>('#task-dialog');
    this.taskDialogTitle = this.getRequiredElement<HTMLElement>('#task-dialog-title');
    this.taskForm = this.getRequiredElement<HTMLFormElement>('#task-form');
    this.titleInput = this.getRequiredElement<HTMLInputElement>('#task-title');
    this.courseInput = this.getRequiredElement<HTMLInputElement>('#task-course');
    this.deadlineInput = this.getRequiredElement<HTMLInputElement>('#task-deadline');
    this.statusSelect = this.getRequiredElement<HTMLSelectElement>('#task-status');
    this.descriptionInput = this.getRequiredElement<HTMLTextAreaElement>('#task-description');
    this.submitButton = this.getRequiredElement<HTMLButtonElement>('#submit-task-btn');

    this.deleteDialog = this.getRequiredElement<HTMLDialogElement>('#delete-dialog');
    this.deleteTaskNameEl = this.getRequiredElement<HTMLElement>('#delete-task-name');

    this.totalCountEl = this.getRequiredElement<HTMLElement>('#stat-total');
    this.pendingCountEl = this.getRequiredElement<HTMLElement>('#stat-pending');
    this.completedCountEl = this.getRequiredElement<HTMLElement>('#stat-completed');
    this.taskListEl = this.getRequiredElement<HTMLElement>('#task-list');
    this.filterButtons = this.root.querySelectorAll<HTMLButtonElement>('.filter-btn');
    this.toastEl = this.getRequiredElement<HTMLElement>('#toast');
    this.liveAnnouncerEl = this.getRequiredElement<HTMLElement>('#sr-announcer');
  }

  private getRequiredElement<T extends HTMLElement>(selector: string): T {
    const element: T | null = this.root.querySelector<T>(selector);
    if (!element) {
      throw new Error(`Elemen wajib tidak ditemukan: ${selector}`);
    }
    return element;
  }

  private bindEvents(): void {
    const heroAddBtn = this.getRequiredElement<HTMLButtonElement>('#hero-add-btn');
    const closeTaskDialogBtn = this.getRequiredElement<HTMLButtonElement>('#close-task-dialog-btn');
    const cancelTaskBtn = this.getRequiredElement<HTMLButtonElement>('#cancel-task-btn');
    const closeDeleteDialogBtn = this.getRequiredElement<HTMLButtonElement>('#close-delete-dialog-btn');

    heroAddBtn.addEventListener('click', () => this.openCreateModal());
    closeTaskDialogBtn.addEventListener('click', () => this.taskDialog.close());
    cancelTaskBtn.addEventListener('click', () => this.taskDialog.close());
    closeDeleteDialogBtn.addEventListener('click', () => this.deleteDialog.close('cancel'));

    attachLightDismissFallback(this.taskDialog);
    attachLightDismissFallback(this.deleteDialog);

    this.taskDialog.addEventListener('close', () => {
      this.taskDialog.returnValue = '';
      this.resetFormValidation();
    });

    this.deleteDialog.addEventListener('close', () => {
      const action: string = this.deleteDialog.returnValue;
      this.deleteDialog.returnValue = '';

      if (action === 'confirm' && this.pendingDeleteId !== null) {
        const deleted: boolean = this.manager.deleteTask(this.pendingDeleteId);
        if (deleted) {
          this.renderAll();
          this.showFeedback('Tugas berhasil dihapus.');
        }
      }
      this.pendingDeleteId = null;
    });

    this.filterButtons.forEach((button: HTMLButtonElement) => {
      button.addEventListener('click', () => {
        const filterValue = button.dataset.filter as TaskFilter | undefined;
        if (!filterValue) {
          return;
        }
        this.activeFilter = filterValue;
        this.updateFilterButtons();
        this.renderTaskList();
      });
    });

    const validatedFields: HTMLInputElement[] = [
      this.titleInput,
      this.courseInput,
      this.deadlineInput,
    ];

    validatedFields.forEach((field: HTMLInputElement) => {
      field.addEventListener('blur', () => {
        this.syncFieldValidity(field, true);
      });
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          this.syncFieldValidity(field, false);
        }
      });
    });

    this.taskForm.addEventListener('submit', (event: SubmitEvent) => {
      event.preventDefault();
      this.handleFormSubmit();
    });

    this.taskListEl.addEventListener('click', (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) {
        return;
      }

      const emptyAddBtn = target.closest<HTMLButtonElement>('[data-action="empty-add"]');
      if (emptyAddBtn) {
        this.openCreateModal();
        return;
      }

      const resetFilterBtn = target.closest<HTMLButtonElement>('[data-action="reset-filter"]');
      if (resetFilterBtn) {
        this.activeFilter = 'Semua';
        this.updateFilterButtons();
        this.renderTaskList();
        return;
      }

      const actionBtn = target.closest<HTMLButtonElement>('[data-task-action]');
      if (!actionBtn) {
        return;
      }

      const taskId: string | undefined = actionBtn.dataset.taskId;
      const action: string | undefined = actionBtn.dataset.taskAction;
      if (!taskId || !action) {
        return;
      }

      if (action === 'toggle') {
        const updated: Task | null = this.manager.toggleTaskStatus(taskId);
        if (updated) {
          this.renderAll();
          const statusLabel: string =
            updated.status === 'Selesai'
              ? 'ditandai selesai'
              : 'dikembalikan ke belum selesai';
          this.showFeedback(`Tugas "${updated.title}" ${statusLabel}.`);
        }
      } else if (action === 'edit') {
        this.openEditModal(taskId);
      } else if (action === 'delete') {
        this.openDeleteModal(taskId);
      }
    });
  }

  private openCreateModal(): void {
    this.modalMode = 'create';
    this.editingTaskId = null;
    this.taskDialogTitle.textContent = 'Tambah Tugas Baru';
    this.submitButton.textContent = 'Simpan Tugas';
    this.taskForm.reset();
    this.statusSelect.value = 'Belum Selesai';
    this.resetFormValidation();
    this.taskDialog.showModal();
    this.titleInput.focus();
  }

  private openEditModal(taskId: string): void {
    const task: Task | undefined = this.manager.getTaskById(taskId);
    if (!task) {
      return;
    }

    this.modalMode = 'edit';
    this.editingTaskId = task.id;
    this.taskDialogTitle.textContent = 'Edit Tugas Kuliah';
    this.submitButton.textContent = 'Simpan Perubahan';
    this.resetFormValidation();

    this.titleInput.value = task.title;
    this.courseInput.value = task.course;
    this.deadlineInput.value = task.deadline;
    this.statusSelect.value = task.status;
    this.descriptionInput.value = task.description;

    this.taskDialog.showModal();
    this.titleInput.focus();
  }

  private openDeleteModal(taskId: string): void {
    const task: Task | undefined = this.manager.getTaskById(taskId);
    if (!task) {
      return;
    }

    this.pendingDeleteId = task.id;
    this.deleteTaskNameEl.textContent = `"${task.title}"`;
    this.deleteDialog.showModal();
  }

  private readFormInput(): TaskFormInput {
    const statusValue: TaskStatus =
      this.statusSelect.value === 'Selesai' ? 'Selesai' : 'Belum Selesai';

    return {
      title: this.titleInput.value,
      course: this.courseInput.value,
      description: this.descriptionInput.value,
      deadline: this.deadlineInput.value,
      status: statusValue,
    };
  }

  private setFieldErrorState(
    field: HTMLInputElement,
    errorMessage: string | undefined,
    announce: boolean
  ): void {
    const errorId: string | undefined = field.dataset.error;
    const errorEl: HTMLElement | null = errorId
      ? this.root.querySelector<HTMLElement>(`#${errorId}`)
      : null;

    if (errorMessage) {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      if (errorId) {
        field.setAttribute('aria-describedby', errorId);
      }
      if (errorEl) {
        const textSpan = errorEl.querySelector<HTMLElement>('.error-text');
        if (textSpan) {
          textSpan.textContent = errorMessage;
        }
        errorEl.classList.add('is-visible');
      }
      if (announce) {
        this.liveAnnouncerEl.textContent = errorMessage;
      }
    } else {
      field.classList.remove('is-invalid');
      field.setAttribute('aria-invalid', 'false');
      field.removeAttribute('aria-describedby');
      if (errorEl) {
        errorEl.classList.remove('is-visible');
      }
    }
  }

  private syncFieldValidity(field: HTMLInputElement, announce: boolean): void {
    const input: TaskFormInput = this.readFormInput();
    const result: ValidationResult = this.manager.validateInput(input);
    const fieldName = field.name as keyof TaskFormInput;
    this.setFieldErrorState(field, result.errors[fieldName], announce);
  }

  private resetFormValidation(): void {
    const fields: HTMLInputElement[] = [
      this.titleInput,
      this.courseInput,
      this.deadlineInput,
    ];
    fields.forEach((field: HTMLInputElement) => {
      this.setFieldErrorState(field, undefined, false);
    });
  }

  private handleFormSubmit(): void {
    const input: TaskFormInput = this.readFormInput();
    const validation: ValidationResult = this.manager.validateInput(input);

    const fieldMap: Array<{ key: keyof TaskFormInput; el: HTMLInputElement }> = [
      { key: 'title', el: this.titleInput },
      { key: 'course', el: this.courseInput },
      { key: 'deadline', el: this.deadlineInput },
    ];

    let firstInvalidField: HTMLInputElement | null = null;
    for (const item of fieldMap) {
      const errorMessage: string | undefined = validation.errors[item.key];
      this.setFieldErrorState(item.el, errorMessage, false);
      if (errorMessage && !firstInvalidField) {
        firstInvalidField = item.el;
      }
    }

    if (!validation.isValid) {
      firstInvalidField?.focus();
      return;
    }

    if (this.modalMode === 'edit' && this.editingTaskId !== null) {
      const updated: Task | null = this.manager.updateTask(this.editingTaskId, input);
      if (updated) {
        this.taskDialog.close();
        this.renderAll();
        this.showFeedback(`Tugas "${updated.title}" berhasil diperbarui.`);
      }
      return;
    }

    const created: Task = this.manager.addTask(input);
    this.taskDialog.close();
    this.renderAll();
    this.showFeedback(`Tugas "${created.title}" berhasil ditambahkan.`);
  }

  private updateFilterButtons(): void {
    this.filterButtons.forEach((button: HTMLButtonElement) => {
      const isActive: boolean = button.dataset.filter === this.activeFilter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  private renderAll(): void {
    this.renderStats();
    this.renderTaskList();
  }

  private renderStats(): void {
    const stats: TaskStats = this.manager.getStats();
    this.totalCountEl.textContent = String(stats.total);
    this.pendingCountEl.textContent = String(stats.pending);
    this.completedCountEl.textContent = String(stats.completed);
  }

  private renderTaskList(): void {
    const tasks: Task[] = this.manager.getFilteredTasks(this.activeFilter);
    const totalTasks: number = this.manager.getStats().total;

    if (tasks.length === 0) {
      if (totalTasks === 0) {
        this.taskListEl.innerHTML = `
          <div class="empty-state">
            <h3>Belum ada tugas kuliah</h3>
            <p>Mulai catat tugas kuliah Anda agar tenggat waktu dan progres pengerjaan lebih mudah dipantau.</p>
            <button type="button" class="btn btn-primary" data-action="empty-add">
              + Tambah Tugas Pertama
            </button>
          </div>
        `;
      } else {
        this.taskListEl.innerHTML = `
          <div class="empty-state">
            <h3>Tidak ada tugas pada filter "${escapeHtml(this.activeFilter)}"</h3>
            <p>Ubah filter untuk melihat seluruh daftar tugas kuliah Anda.</p>
            <button type="button" class="btn btn-secondary" data-action="reset-filter">
              Tampilkan Semua Tugas
            </button>
          </div>
        `;
      }
      return;
    }

    this.taskListEl.innerHTML = tasks
      .map((task: Task): string => this.renderTaskCard(task))
      .join('');
  }

  private renderTaskCard(task: Task): string {
    const safeId: string = escapeHtml(task.id);
    const safeTitle: string = escapeHtml(task.title);
    const safeCourse: string = escapeHtml(task.course);
    const safeDescription: string = task.description
      ? escapeHtml(task.description)
      : '';
    const formattedDate: string = escapeHtml(formatDeadline(task.deadline));
    const deadlineHint: string = getDeadlineHint(task.deadline, task.isCompleted);

    const cardStateClass: string = task.isCompleted ? 'task-card is-completed' : 'task-card';
    const badgeClass: string = task.isCompleted
      ? 'status-badge status-badge--done'
      : 'status-badge status-badge--pending';
    const statusIcon: string = task.isCompleted ? '&#10003;' : '&#9675;';
    const toggleBtnText: string = task.isCompleted
      ? 'Tandai Belum Selesai'
      : 'Tandai Selesai';

    return `
      <article class="${cardStateClass}">
        <div class="task-card-top">
          <div class="task-heading-group">
            <div class="task-title-row">
              <h3 class="task-title">${safeTitle}</h3>
            </div>
            <span class="course-tag">${safeCourse}</span>
          </div>
          <span class="${badgeClass}">
            <span aria-hidden="true">${statusIcon}</span>
            ${escapeHtml(task.status)}
          </span>
        </div>

        ${
          safeDescription
            ? `<p class="task-description">${safeDescription}</p>`
            : `<p class="task-description task-description--empty">Tidak ada deskripsi tambahan.</p>`
        }

        <div class="task-card-footer">
          <div class="task-meta">
            <span class="deadline-info">
              <svg class="meta-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="2" y="3" width="12" height="11" rx="1.5"></rect>
                <path d="M5 1.75V4M11 1.75V4M2 6.5H14"></path>
              </svg>
              Deadline: <time datetime="${escapeHtml(task.deadline)}">${formattedDate}</time>
            </span>
            ${
              deadlineHint
                ? `<span class="deadline-hint">${escapeHtml(deadlineHint)}</span>`
                : ''
            }
          </div>

          <div class="task-actions">
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              data-task-action="toggle"
              data-task-id="${safeId}"
            >
              ${toggleBtnText}
            </button>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              data-task-action="edit"
              data-task-id="${safeId}"
            >
              Edit
            </button>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              data-task-action="delete"
              data-task-id="${safeId}"
            >
              Hapus
            </button>
          </div>
        </div>
      </article>
    `;
  }

  private showFeedback(message: string): void {
    if (this.toastTimerId !== null) {
      window.clearTimeout(this.toastTimerId);
    }

    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');

    this.toastTimerId = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
      this.toastTimerId = null;
    }, 3000);
  }
}
