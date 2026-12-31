import React from 'react';
import PixelDetails from './PixelDetails.jsx';
import Brand from './Brand.jsx';

export default function App() {
  return (
  <>
  <header className="header">
    <Brand />
    <a className="preview-link" href="?preview">Preview all emotions ↗</a>
  </header>
  <main>
    <div className="intro"><PixelDetails/><div className="overline"><i></i> MUSIC IN PIXELS</div><h1>What does your music look like<span>?</span></h1><p>Turn every melody into an emotion, one pixel at a time.</p></div>
    <div className="workspace">
      <section className="portrait" id="portrait">
        <div className="portrait-head"><span><i></i> SONDER CANVAS</span><span id="canvas-status">PREVIEW</span></div>
        <div className="canvas-stage">
          <canvas id="art" width="800" height="560" aria-label="Animated pixel emotion portrait"></canvas>
          <div id="analysis-loader" className="analysis-loader" hidden role="status" aria-live="polite">
            <div className="loader-pixels" aria-hidden="true"><i></i><i></i><i></i></div>
            <strong>Finding your emotion</strong>
            <span id="loader-step">Preparing audio…</span>
          </div>
        </div>
        <div className="portrait-foot"><span id="mood-name">Prelude</span><span id="mood-caption" aria-live="polite">The studio is ready. Upload a song to discover its emotion.</span></div>
      </section>
      <aside className="panel">
        <section className="upload-panel">
          <div className="overline"><i></i> 01 / AUDIO INPUT</div>
          <h2>Upload a song</h2>
          <p>Choose an audio file from your device. It stays in your browser.</p>
          <label className="dropzone" id="dropzone" htmlFor="file-input" tabIndex={0} role="button" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('file-input').click(); } }}>
            <span className="upload-icon">↑</span><strong>Choose an audio file</strong><span>or drag and drop it here</span><small>MP3, WAV, M4A, OGG, FLAC</small>
          </label>
          <input type="file" id="file-input" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" hidden />
          <div id="message" role="status" aria-live="polite"></div>
        </section>
        <section className="analysis-panel">
          <div className="overline"><i></i> 02 / SOUND ANALYSIS</div>
          <div className="metrics"><div><strong id="tempo">—</strong><span>TEMPO / BPM</span></div><div><strong id="energy">—</strong><span>ENERGY</span></div><div><strong id="brightness">—</strong><span>BRIGHTNESS</span></div></div>
          <p id="analysis-note">Upload a song to estimate its sound characteristics.</p>
        </section>
        <section className="mood-panel">
          <div className="overline"><i></i> 03 / EMOTION RESULT</div>
          <p>English vocals are analysed locally when available.</p>
          <p id="transcription-status" role="status"></p>
          <p id="secondary-mood" role="status"></p>
          <details id="score-details"><summary>Detection breakdown</summary><div id="scores"></div><p id="dimensions"></p></details>
        </section>
      </aside>
    </div>
    <section className="player">
      <div className="track-icon">♫</div><div className="track-info"><strong id="track-name">No song selected</strong><span id="track-detail">Upload audio to enable playback</span></div>
      <audio id="audio" controls preload="metadata"></audio>
      <button id="save" className="save">↓ Save portrait</button><button id="share" className="secondary">↗ Share</button>
    </section>
    <footer><span>SONDER · MUSIC IN PIXELS</span><span>Audio is processed on your device</span></footer>
  </main>
  </>
  );
}
