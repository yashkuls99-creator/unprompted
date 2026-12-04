import { initNav } from './nav';
import { initVideoModal } from './video';
import { initUi } from './ui';


initNav();
initUi();
initVideoModal();
// GSAP is loaded after the essentials so navigation and video work immediately.
import('./motion').then((m) => m.initMotion());
