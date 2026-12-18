import './style.css';
import { createTimeline } from './timeline.js';

// Phase 1: a plain 2D timeline.
// Phase 2 will add `scene.js` (Three.js sea and boat) and pass its
// `moveTo(progress)` function as the timeline's onChange callback.
createTimeline();
