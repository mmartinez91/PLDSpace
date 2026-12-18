import { createRoot } from 'react-dom/client';

const container = document.getElementById('root');

if (!window.__reactRoot) {
    window.__reactRoot = createRoot(container);
}

export const root = window.__reactRoot;
