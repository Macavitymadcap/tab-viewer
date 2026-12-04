import './ui/style.css';
import { App } from './ui/app.ts';

const root = document.querySelector<HTMLElement>('#app');
if (root) {
  // The app lives for as long as the page, so it is never destroyed.
  new App(root);
}
