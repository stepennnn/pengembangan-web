import './style.css';
import { TaskManager } from './taskManager.ts';
import { MyTaskUI } from './ui.ts';

const appRoot: HTMLElement | null = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  const taskManager = new TaskManager();
  const appUI = new MyTaskUI(appRoot, taskManager);
  appUI.init();
}
