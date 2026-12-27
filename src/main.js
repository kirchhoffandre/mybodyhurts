import { start } from './app.js';
import { offerInstall } from './ui/install.js';
import { offerSuggestions } from './ui/suggest.js';

start();
if (import.meta.env.MODE === 'production') {
  offerInstall();
  offerSuggestions();
}
