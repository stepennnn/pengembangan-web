import { APP_CONFIG } from './config.ts';
import { filterItems, getFromStorage, saveToStorage } from './storage.ts';
import type {
  Task,
  TaskFilter,
  TaskFormInput,
  TaskStats,
  TaskStatus,
  ValidationResult,
} from './types.ts';

function isValidTaskStatus(value: unknown): value is TaskStatus {
  return value === 'Belum Selesai' || value === 'Selesai';
}

function normalizeStoredTasks(rawTasks: Task[]): Task[] {
  if (!Array.isArray(rawTasks)) {
    return [];
  }

  return rawTasks
    .filter(
      (item): item is Task =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.course === 'string' &&
        typeof item.deadline === 'string'
    )
    .map((item): Task => {
      const status: TaskStatus = isValidTaskStatus(item.status)
        ? item.status
        : item.isCompleted
          ? 'Selesai'
          : 'Belum Selesai';

      return {
        id: item.id,
        title: item.title,
        course: item.course,
        description: typeof item.description === 'string' ? item.description : '',
        deadline: item.deadline,
        status,
        isCompleted: status === 'Selesai',
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      };
    });
}

function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const timestamp: number = Date.now();
  const randomSuffix: string = Math.random().toString(36).slice(2, 9);
  return `task-${timestamp}-${randomSuffix}`;
}

export class TaskManager {
  // Array untuk menyimpan seluruh data tugas kuliah
  private tasks: Task[];
  private readonly storageKey: string;

  constructor(storageKey: string = APP_CONFIG.storageKey) {
    this.storageKey = storageKey;
    const loadedTasks: Task[] = getFromStorage<Task[]>(this.storageKey, []);
    this.tasks = normalizeStoredTasks(loadedTasks);
  }

  private persist(): boolean {
    return saveToStorage<Task[]>(this.storageKey, this.tasks);
  }

  public validateInput(input: TaskFormInput): ValidationResult {
    const errors: Partial<Record<keyof TaskFormInput, string>> = {};

    const trimmedTitle: string = input.title.trim();
    const trimmedCourse: string = input.course.trim();
    const trimmedDeadline: string = input.deadline.trim();

    if (trimmedTitle.length === 0) {
      errors.title = 'Nama tugas wajib diisi.';
    }

    if (trimmedCourse.length === 0) {
      errors.course = 'Nama mata kuliah wajib diisi.';
    }

    if (trimmedDeadline.length === 0) {
      errors.deadline = 'Deadline tugas wajib dipilih.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDeadline)) {
      errors.deadline = 'Format tanggal deadline tidak valid.';
    }

    const isValid: boolean = Object.keys(errors).length === 0;
    return { isValid, errors };
  }

  public getAllTasks(): Task[] {
    return [...this.tasks].sort((a: Task, b: Task): number => {
      if (a.isCompleted !== b.isCompleted) {
        return a.isCompleted ? 1 : -1;
      }
      if (a.deadline !== b.deadline) {
        return a.deadline.localeCompare(b.deadline);
      }
      return b.createdAt - a.createdAt;
    });
  }

  public getFilteredTasks(filter: TaskFilter): Task[] {
    const sortedTasks: Task[] = this.getAllTasks();
    if (filter === 'Semua') {
      return sortedTasks;
    }
    return filterItems<Task>(
      sortedTasks,
      (task: Task): boolean => task.status === filter
    );
  }

  public getTaskById(id: string): Task | undefined {
    return this.tasks.find((task: Task): boolean => task.id === id);
  }

  public getStats(): TaskStats {
    const total: number = this.tasks.length;
    const completed: number = filterItems<Task>(
      this.tasks,
      (task: Task): boolean => task.isCompleted
    ).length;
    const pending: number = total - completed;

    return {
      total,
      pending,
      completed,
    };
  }

  public addTask(input: TaskFormInput): Task {
    const now: number = Date.now();
    const status: TaskStatus = input.status;
    const isCompleted: boolean = status === 'Selesai';

    const newTask: Task = {
      id: generateTaskId(),
      title: input.title.trim(),
      course: input.course.trim(),
      description: input.description.trim(),
      deadline: input.deadline.trim(),
      status,
      isCompleted,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks = [newTask, ...this.tasks];
    this.persist();
    return newTask;
  }

  public updateTask(id: string, input: TaskFormInput): Task | null {
    const index: number = this.tasks.findIndex((task: Task): boolean => task.id === id);
    if (index === -1) {
      return null;
    }

    const existing: Task = this.tasks[index];
    const status: TaskStatus = input.status;
    const isCompleted: boolean = status === 'Selesai';

    const updatedTask: Task = {
      ...existing,
      title: input.title.trim(),
      course: input.course.trim(),
      description: input.description.trim(),
      deadline: input.deadline.trim(),
      status,
      isCompleted,
      updatedAt: Date.now(),
    };

    this.tasks = this.tasks.map((task: Task): Task =>
      task.id === id ? updatedTask : task
    );
    this.persist();
    return updatedTask;
  }

  public deleteTask(id: string): boolean {
    const previousCount: number = this.tasks.length;
    this.tasks = filterItems<Task>(
      this.tasks,
      (task: Task): boolean => task.id !== id
    );

    const deleted: boolean = this.tasks.length < previousCount;
    if (deleted) {
      this.persist();
    }
    return deleted;
  }

  public toggleTaskStatus(id: string): Task | null {
    const existing: Task | undefined = this.getTaskById(id);
    if (!existing) {
      return null;
    }

    const nextStatus: TaskStatus =
      existing.status === 'Belum Selesai' ? 'Selesai' : 'Belum Selesai';
    const nextIsCompleted: boolean = nextStatus === 'Selesai';

    const updatedTask: Task = {
      ...existing,
      status: nextStatus,
      isCompleted: nextIsCompleted,
      updatedAt: Date.now(),
    };

    this.tasks = this.tasks.map((task: Task): Task =>
      task.id === id ? updatedTask : task
    );
    this.persist();
    return updatedTask;
  }
}
