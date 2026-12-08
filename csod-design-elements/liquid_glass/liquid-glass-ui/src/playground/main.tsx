import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ShapeMatrixStudio } from './ShapeMatrixStudio.tsx';
import { setRenderModeOverride } from '../core/support.ts';
import './studio.css';

// ?render=css previews the blur fallback that Safari and Firefox get; ?render=svg forces refraction
const forced = new URLSearchParams(location.search).get('render');
if (forced === 'css' || forced === 'svg') setRenderModeOverride(forced);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ShapeMatrixStudio />
  </StrictMode>,
);
