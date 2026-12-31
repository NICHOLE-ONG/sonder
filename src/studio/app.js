import { emotions as moods, classifyEmotion } from '../analysis/emotion-model.js';
import { renderScene } from '../visuals/scenes.js';
import { faces, defaultFace } from '../visuals/faces.js';
const $ = s => document.querySelector(s);
let mood = 'nostalgia', playing = false, phase = 0, audioUrl = null, currentFile = '', analysisVersion = 0;
const canvas = $('#art'), ctx = canvas.getContext('2d'), audio = $('#audio');
let features=null, detection=null;
let analysisWorker=null;
let transcriptionWorker=null, englishText='';
let finishTranscription=null;
function stopTranscription() {
  if(transcriptionWorker) { transcriptionWorker.terminate(); transcriptionWorker=null; }
  if(finishTranscription) { finishTranscription(); finishTranscription=null; }
}
function loading(step) {
  $('#analysis-loader').hidden=false;
  $('#loader-step').textContent=step;
  $('#save').disabled=true;
  $('#share').disabled=true;
}
function finishLoading() {
  $('#analysis-loader').hidden=true;
  $('#save').disabled=false;
  $('#share').disabled=false;
}
async function transcribeEnglish(buffer,version) {
  stopTranscription();
  return new Promise(resolve=>{
    let timer;
    const complete=()=>{
      clearTimeout(timer);
      if(finishTranscription===complete) {
        if(transcriptionWorker) {transcriptionWorker.terminate();transcriptionWorker=null;}
        finishTranscription=null;
      }
      resolve();
    };
    finishTranscription=complete;
    timer=setTimeout(()=>{
      if(version===analysisVersion) $('#transcription-status').textContent='English analysis timed out. Using audio features.';
      complete();
    },90000);
    prepare().catch(error=>{
      console.warn('English analysis failed:',error);
      if(version===analysisVersion) $('#transcription-status').textContent='English analysis unavailable. Using audio features.';
      complete();
    });
    async function prepare() {
  const status=$('#transcription-status');
  status.textContent='Preparing optional English vocal analysis…';
  try {
    const length=Math.min(buffer.duration,45);
    const offline=new OfflineAudioContext(1,Math.ceil(length*16000),16000);
    const source=offline.createBufferSource();
    source.buffer=buffer;source.connect(offline.destination);source.start(0,0,length);
    const rendered=await offline.startRendering();
    if(version!==analysisVersion) { complete(); return; }
    const samples=rendered.getChannelData(0).slice();
    const worker=new Worker(new URL('../analysis/transcription-worker.js',import.meta.url),{type:'module'});
    transcriptionWorker=worker;
    worker.onmessage=({data})=>{
      if(version!==analysisVersion) {worker.terminate();return;}
      if(data.status) { status.textContent=data.status; $('#loader-step').textContent=data.status; }
      if(data.text!==undefined) {
        englishText=data.text;
        status.textContent=englishText?'English vocal analysis complete.':'No clear English vocals found. Using audio features.';
        complete();
      }
      if(data.error) {
        console.warn('English vocal analysis failed:',data.error);
        status.textContent='English analysis failed. Check your connection or browser console. Using audio features.';
        complete();
      }
    };
    worker.onerror=(error)=>{console.warn('English worker failed:',error);if(version===analysisVersion)status.textContent='English analysis failed to start. Using audio features.';complete();};
    worker.postMessage(samples.buffer,[samples.buffer]);
  } catch(error) {
    console.warn('English audio preparation failed:',error);
    if(version===analysisVersion) status.textContent='English analysis unavailable. Using audio features.';
    complete();
  }
    }
  });
}
function analyseInWorker(buffer) {
  if (analysisWorker) analysisWorker.terminate();
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('../analysis/analysis-worker.js',import.meta.url),{type:'module'});
    analysisWorker=worker;
    // Downsample for analysis to limit memory and processing on mobile devices.
    const stride=Math.max(1,Math.floor(buffer.sampleRate/11025));
    const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>{
      const source=buffer.getChannelData(i), out=new Float32Array(Math.floor(source.length/stride));
      for(let j=0;j<out.length;j++) out[j]=source[j*stride];
      return out.buffer;
    });
    worker.onmessage=({data})=>{
      worker.terminate();
      if(analysisWorker===worker) analysisWorker=null;
      data.error?reject(Error(data.error)):resolve(data.result);
    };
    worker.onerror=()=>{worker.terminate();reject(Error('Audio analysis failed.'));};
    worker.postMessage({channels,sampleRate:buffer.sampleRate/stride},channels);
  });
}
function showDetection() {
  if(!features) return;
  detection=classifyEmotion(features,englishText);
  if(mood!==detection.primary || !featuresShown) sceneStarted=performance.now()/1000;
  mood=detection.primary;
  featuresShown=true;
  $('#mood-name').textContent=moods[mood].name;
  $('#mood-caption').textContent=moods[mood].description;
  $('#secondary-mood').textContent=detection.secondary?'Secondary feeling: '+moods[detection.secondary].name:'';
  $('#scores').replaceChildren();
  detection.scores.forEach(({id,score})=>{
    const row=document.createElement('div');
    row.className='score-row';
    row.textContent=moods[id].name+' · '+Math.round(score*100)+'%';
    const bar=document.createElement('progress');bar.max=1;bar.value=score;row.append(bar);
    $('#scores').append(row);
  });
  $('#dimensions').textContent='Estimated valence '+Math.round(detection.valence*100)+'% · arousal '+Math.round(detection.arousal*100)+'%. '+(detection.lyricsUsed?'Lyrics included.':'Audio only; no recognized lyric cues.');
}
function drawPortrait(target,width,height,time) {
  if(!featuresShown) {
    renderScene(target,width,height,reduced.matches?0:time,'default',defaultFace,false);
    return;
  }
  const definition={...moods[mood],face:faces[mood]};
  const elapsed=Math.max(0,time-sceneStarted);
  // Four seconds of face followed by eight seconds of scene, repeating.
  const showScene=featuresShown && elapsed%12>=4;
  renderScene(target,width,height,reduced.matches?0:time,mood,definition,showScene);
}
let sceneStarted=0;
let featuresShown=false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let lastDraw=0;
function frame(now) {
  if(now-lastDraw<33){requestAnimationFrame(frame);return;}
  lastDraw=now;
  phase = now / 1000;
  drawPortrait(ctx, canvas.width, canvas.height, phase);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function openFile(file) {
  if(!file) return;
  const version=++analysisVersion;
  const message=$('#message');
  if(file.size>150*1024*1024){message.textContent='Choose a file under 150 MB.';return;}
  features=null;
  featuresShown=false;
  englishText='';
  stopTranscription();
  $('#transcription-status').textContent='';
  $('#secondary-mood').textContent='';
  $('#scores').replaceChildren();
  $('#dimensions').textContent='';
  $('#mood-name').textContent='Analysing';
  $('#mood-caption').textContent='Estimating emotion';
  audio.pause();
  message.textContent='Decoding and analysing audio…';
  loading('Decoding and analysing audio…');
  $('#canvas-status').textContent='ANALYSING';
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  let context;
  try {
    if(!AudioContextClass) throw Error('Web Audio is unavailable in this browser.');
    context=new AudioContextClass();
    const buffer=await context.decodeAudioData(await file.arrayBuffer());
    if(version!==analysisVersion) return;
    const result=await analyseInWorker(buffer);
    if(version!==analysisVersion) return;
    features=result;
    $('#loader-step').textContent='Preparing English vocal analysis…';
    await transcribeEnglish(buffer,version);
    if(version!==analysisVersion) return;
    showDetection();
    $('#tempo').textContent=result.bpm||'—';
    $('#energy').textContent=Math.min(100,Math.round(result.rms*600))+'%';
    $('#brightness').textContent=Math.min(100,Math.round(result.centroid/4200*100))+'%';
    $('#analysis-note').textContent='Estimated across sections of the song. Open the breakdown for scores and dimensions.';
    if(audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl=URL.createObjectURL(file);
    audio.src=audioUrl;
    currentFile=file.name.replace(/\.[^.]+$/,'');
    $('#track-name').textContent=currentFile;
    $('#track-detail').textContent='Local audio · ready to play';
    $('#canvas-status').textContent='ANALYSED';
    finishLoading();
    message.textContent='Sonder portrait ready. The face and scene alternate automatically.';
  } catch(e) {
    if(version===analysisVersion){
      finishLoading();
      message.textContent=/Choose audio at least|Audio is silent/.test(e.message)?e.message:'Could not analyse this file. Try an MP3 or WAV supported by your browser.';
      $('#canvas-status').textContent='PREVIEW';
      $('#mood-name').textContent=defaultFace.name;
      $('#mood-caption').textContent='Upload a song to detect its emotion';
    }
  } finally { if(context) await context.close(); }
}
$('#file-input').addEventListener('change',e=>{openFile(e.target.files[0]);e.target.value='';});
const drop=$('#dropzone');
['dragenter','dragover'].forEach(name=>drop.addEventListener(name,e=>{e.preventDefault();drop.classList.add('drag');}));
['dragleave','drop'].forEach(name=>drop.addEventListener(name,e=>{e.preventDefault();drop.classList.remove('drag');}));
drop.addEventListener('drop',e=>openFile(e.dataTransfer.files[0]));
audio.addEventListener('play',()=>{playing=true;$('#track-detail').textContent='Playing locally';});
['pause','ended'].forEach(name=>audio.addEventListener(name,()=>{playing=false;if(currentFile)$('#track-detail').textContent='Local audio · paused';}));
async function makePortraitFile(view) {
  const out=document.createElement('canvas');out.width=1200;out.height=1000;
  const c=out.getContext('2d');
  c.fillStyle='#000000';c.fillRect(0,0,1200,1000);
  const definition=featuresShown?{...moods[mood],face:faces[mood]}:defaultFace;
  renderScene(c,1200,800,phase,featuresShown?mood:'default',definition,view==='scene' && featuresShown);
  c.fillStyle='#ffffff';c.font='42px "Pixelify Sans", sans-serif';c.fillText(definition.name,50,875);
  c.font='24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
  c.fillText(definition.description,50,915,1100);
  c.fillStyle='#bba4b1';c.font='20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
  c.fillText((currentFile||'Sonder preview').slice(0,75),50,960,920);
  c.font='28px "Pixelify Sans", sans-serif';c.fillStyle='#ffffff';c.fillText('sonder.',1030,960);
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
  if(!blob) throw Error('Could not export portrait.');
  return new File([blob],'sonder-'+definition.name.toLowerCase()+'-'+view+'.png',{type:'image/png'});
}
async function exportPortrait(share) {
  await document.fonts.load('42px "Pixelify Sans"');
  let files;
  try {
    files=await Promise.all(['face',...(featuresShown?['scene']:[])].map(makePortraitFile));
  } catch(error) {
    $('#message').textContent='Could not export portraits.';return;
  }
  if(share && navigator.canShare?.({files})){
    try{await navigator.share({files,title:'My Sonder portraits'});return;}catch(e){if(e.name==='AbortError')return;}
  }
  for(const file of files) {
    const url=URL.createObjectURL(file), a=document.createElement('a');
    a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('#message').textContent=files.length===2?'Face and scene portraits downloaded.':'Preview portrait downloaded.';
}
$('#save').onclick=()=>exportPortrait(false);
$('#share').onclick=()=>exportPortrait(true);
