# Sonder

A free, browser-based music emotion visualizer. Choose a local audio file to estimate tempo, energy and brightness, then view its animated pixel portrait. Playback, analysis and PNG export happen on the device. No Spotify account, API key or server is required.

## Project structure

```text
src/
  analysis/     Emotion scoring and audio/voice workers
  assets/       Logo used by the app
  components/   React studio, gallery and shared UI
  studio/       Playback, analysis flow and PNG export
  styles/       Shared styles, theme and gallery styles
  visuals/      Pixel faces and animated scenes
design/         Original logo artwork and unused font experiment
tools/          Design utilities
index.html      App entry point
mobile-preview.html  Phone-width layout preview
```

## Run locally

Install Node.js 20.19+ or 22.12+, then run `npm install` and `npm run dev`. Open the URL printed by Vite.

## Publish

Run `npm run build` and publish the `dist` folder to a static host. For GitHub Pages project sites, set the Vite base to the repository path or keep the provided relative base. A GitHub Actions deployment workflow is included.

For GitHub Pages, select GitHub Actions as the Pages source in repository settings. Push to the main branch or run the Deploy Sonder workflow manually.

## Audio and emotions

MP3 and WAV are widely supported. M4A, OGG and FLAC support depends on the browser. Files up to 150 MB are accepted. A worker samples up to five sections across the song, estimating tempo, tempo variation, onset strength, beat consistency, density, RMS, spectral centroid and frequency distribution. Spectral flatness and flux act as proxies for percussive texture.

Sonder scores Euphoria, Melancholy, Affection, Serenity, Elation and Nostalgia using tempo (20%), rhythm (25%), sound (25%) and English vocal sentiment (30%). A local Whisper tiny English model transcribes up to 45 seconds of the uploaded audio. The first analysis downloads model files from Hugging Face and may take time. The audio stays on the device. English keyword cues in the transcript provide sentiment estimates. When the model fails or finds no recognized cues, acoustic weights are normalized to 100%. A close second is shown when scores differ by at most 3.5 percentage points. Scores and estimated valence and arousal appear in the detection breakdown.

Emotion estimates are subjective. Singing, backing instruments and accents can reduce transcription accuracy. English keyword sentiment is experimental and does not reliably understand context. The detected portrait cannot be manually changed.

Use audio you have permission to play. The app does not upload audio. Save exports separate face and scene PNGs after detection. Share uses the device share sheet where supported or downloads the PNGs.
