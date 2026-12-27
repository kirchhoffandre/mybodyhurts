/** Only in the test build: window.app gives the tests every exported name, and state values to read and set. */
import * as THREE from 'three';
import { state } from './state.ts';

const app = { THREE };
for (const file of Object.values(
  import.meta.glob(['./**/*.js', '!./app.js', '!./main*.js', '!./test-hook.js'], { eager: true }),
))
  for (const name of Object.keys(file)) Object.defineProperty(app, name, { get: () => file[name] });
for (const name of Object.keys(state))
  Object.defineProperty(app, name, { get: () => state[name], set: (v) => (state[name] = v) });
window.app = app;
