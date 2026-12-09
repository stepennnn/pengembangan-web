// Type Alias & Union Types
export type TaskStatus = 'Belum Selesai' | 'Selesai';
export type TaskFilter = 'Semua' | TaskStatus;
export type ModalMode = 'create' | 'edit';

// Interface utama untuk struktur data tugas kuliah
// Menggunakan Primitive Types: string, number, boolean
export interface Task {
  id: string;
  title: string;
  course: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

// Interface untuk input form tambah / edit tugas
export interface TaskFormInput {
  title: string;
  course: string;
  description: string;
  deadline: string;
  status: TaskStatus;
}

// Interface untuk ringkasan statistik tugas
export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
}

// Interface untuk hasil validasi input
export interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof TaskFormInput, string>>;
}

// Interface untuk konfigurasi aplikasi dari environment variables
export interface AppConfig {
  appName: string;
  appVersion: string;
  storageKey: string;
}
