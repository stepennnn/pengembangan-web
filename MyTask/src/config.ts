import type { AppConfig } from './types.ts';

const envAppName: string = import.meta.env.VITE_APP_NAME || 'MyTask';
const envAppVersion: string = import.meta.env.VITE_APP_VERSION || '1.0.0';

export const APP_CONFIG: AppConfig = {
  appName: envAppName,
  appVersion: envAppVersion,
  storageKey: 'mytask_tasks_v1',
};
