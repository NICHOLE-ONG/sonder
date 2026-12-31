import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App.jsx';
import './styles/styles.css';
import './styles/pink-theme.css';
import '@fontsource/pixelify-sans/latin-400.css';
import Preview from './components/Preview.jsx';
import { PixelBackground } from './components/PixelDetails.jsx';

// The studio installs DOM event handlers in app.js. Reload on edits so those
// handlers and their imported emotion descriptions stay in sync during development.
if (import.meta.hot) {
  import.meta.hot.on('vite:beforeUpdate', ({updates}) => {
    if (!new URLSearchParams(location.search).has('preview') &&
        updates.some(({path, acceptedPath}) => /\/(emotion-model|app)\.js$/.test(path) ||
          /\/(emotion-model|app)\.js$/.test(acceptedPath))) location.reload();
  });
}

function Studio() {
  useEffect(() => { import('./studio/app.js'); }, []);
  return <App />;
}

createRoot(document.getElementById('root')).render(<>
  <PixelBackground />
  {new URLSearchParams(location.search).has('preview') ? <Preview /> : <Studio />}
</>);
