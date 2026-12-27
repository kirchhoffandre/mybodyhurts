import { start } from './app.js';
import { offerInstall } from './ui/install.js';

start();
if (import.meta.env.MODE === 'production') offerInstall();
