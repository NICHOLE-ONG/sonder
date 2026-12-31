export const emotions = {
  euphoria: {name:'Euphoria', colors:['#287356','#50aa73','#d7f38c'], caption:'Joyful · bright motion', description:'When everything feels a little brighter.', point:[.85,.65]},
  melancholy: {name:'Melancholy', colors:['#203b65','#507cba','#a4d8ef'], caption:'Sorrowful · slow drift', description:'A quiet ache, like rain falling on places you once called home.', point:[.12,.3]},
  affection: {name:'Affection', colors:['#713951','#b96583','#f3b4be'], caption:'Tender · warm motion', description:'Sometimes, the smallest moments hold the deepest love.', point:[.82,.38]},
  serenity: {name:'Serenity', colors:['#235b62','#499c9a','#a2dfc1'], caption:'Peaceful · gentle float', description:'In the stillness, everything feels just right.', point:[.68,.15]},
  elation: {name:'Elation', colors:['#80502c','#cc8742','#ffe587'], caption:'Excited · quick bounce', description:"A fleeting rush you'd give anything to relive.", point:[.72,.95]},
  nostalgia: {name:'Nostalgia', colors:['#443275','#8260b5','#d3a5e6'], caption:'Reflective · drifting sparks', description:'Some memories feel like places we can never return to.', point:[.38,.4]}
};
export const galleryDescriptions = {
  euphoria:'A bright, carefree feeling, like sunshine falling over a field of flowers.',
  melancholy:'A quiet sadness that lingers, like watching waves break on an empty shore.',
  affection:'A warm, tender feeling of closeness, like sharing a moment with someone you love.',
  serenity:'A sense of calm and ease, like resting under a tree beside a peaceful pond.',
  elation:'An energetic rush of excitement, like stepping onto a dance floor beneath a disco ball.',
  nostalgia:'A wistful longing for the past, like remembering old times with a friend at sunset.'
};
const clamp = x => Math.max(0,Math.min(1,x));
const avg = a => a.reduce((s,v)=>s+v,0)/(a.length||1);
const spread = a => { const mean=avg(a); return Math.sqrt(avg(a.map(v=>(v-mean)**2))); };

// Radix two FFT, used for spectral distribution and positive spectral flux.
function spectrum(samples, start, stride, n) {
  const re=new Float64Array(n), im=new Float64Array(n);
  for(let i=0,j=0;i<n;i++){
    re[j]=(samples[start+i*stride]||0)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));
    let bit=n>>1; while(j&bit){j^=bit;bit>>=1;} j^=bit;
  }
  for(let len=2;len<=n;len<<=1){
    for(let k=0;k<len/2;k++){
      const wr=Math.cos(-2*Math.PI*k/len), wi=Math.sin(-2*Math.PI*k/len);
      for(let i=k;i<n;i+=len){
        const j=i+len/2, r=wr*re[j]-wi*im[j], t=wr*im[j]+wi*re[j];
        re[j]=re[i]-r;im[j]=im[i]-t;re[i]+=r;im[i]+=t;
      }
    }
  }
  return Array.from(re.slice(0,n/2), (v,i)=>Math.hypot(v,im[i]));
}

export function analyseAudio(buffer) {
  const sr=buffer.sampleRate, stride=Math.max(1,Math.floor(sr/11025)), rate=sr/stride;
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
  const length=buffer.length, n=512, hop=Math.round(rate*.023);
  if(buffer.duration<1) throw Error('Choose audio at least one second long.');
  const mono=new Float32Array(length);
  for(let i=0;i<length;i++) mono[i]=channels.reduce((s,c)=>s+c[i],0)/channels.length;
  const windowSeconds=Math.min(12,buffer.duration), count=5;
  const segments=[], centroids=[], lows=[], highs=[], rmsValues=[], flatness=[], perc=[];
  for(let part=0;part<count;part++){
    const start=Math.floor((buffer.duration-windowSeconds)*part/(count-1)*sr);
    const end=Math.min(length,start+Math.floor(windowSeconds*sr));
    let prev=null, flux=[], localEnergy=[], localCentroid=[];
    for(let pos=start;pos+(n-1)*stride<end;pos+=hop*stride){
      const mag=spectrum(mono,pos,stride,n);
      let sum=0,weighted=0,low=0,high=0,power=0,log=0,change=0;
      for(let k=1;k<mag.length;k++){
        const v=mag[k], f=k*rate/n;
        sum+=v;weighted+=v*f;power+=v*v;log+=Math.log(v+1e-8);
        if(f<250)low+=v;if(f>2500)high+=v;
        if(prev)change+=Math.max(0,v-prev[k]);
      }
      let sq=0;for(let k=0;k<n;k++)sq+=(mono[pos+k*stride]||0)**2;
      const rms=Math.sqrt(sq/n), centroid=sum?weighted/sum:0;
      flux.push(prev?change/(sum+1e-8):0);
      localEnergy.push(rms);localCentroid.push(centroid);
      centroids.push(centroid);lows.push(low/(sum+1e-8));highs.push(high/(sum+1e-8));
      rmsValues.push(rms);flatness.push(sum>1e-6?Math.exp(log/(mag.length-1))/(sum/(mag.length-1)+1e-8):0);
      prev=mag;
    }
    if(flux.length<10)continue;
    const mean=avg(flux), sd=spread(flux);
    const onset=flux.map(v=>Math.max(0,v-mean*.65));
    let best=0, bestCorr=0;
    for(let lag=Math.round(60/(210*hop/rate));lag<=Math.round(60/(45*hop/rate)) && lag<onset.length/2;lag++){
      let xy=0,xx=0,yy=0;
      for(let i=lag;i<onset.length;i++){xy+=onset[i]*onset[i-lag];xx+=onset[i]**2;yy+=onset[i-lag]**2;}
      const corr=xy/(Math.sqrt(xx*yy)+1e-9);
      if(corr>bestCorr){bestCorr=corr;best=lag;}
    }
    const peaks=onset.filter((v,i)=>i>0&&i<onset.length-1&&v>mean+sd*.65&&v>onset[i-1]&&v>=onset[i+1]).length;
    segments.push({bpm:best?60/(best*hop/rate):0, consistency:bestCorr, density:peaks/windowSeconds, strength:mean, variation:spread(localEnergy)});
  }
  const bpms=segments.map(s=>s.bpm).filter(Boolean).sort((a,b)=>a-b);
  const bpm=bpms.length?bpms[Math.floor(bpms.length/2)]:0;
  if(avg(rmsValues)<1e-5) throw Error('Audio is silent or too quiet to analyse.');
  return {bpm:Math.round(bpm), tempoChange:spread(bpms), consistency:avg(segments.map(s=>s.consistency)),
    density:avg(segments.map(s=>s.density)), strength:avg(segments.map(s=>s.strength)),
    rms:avg(rmsValues), centroid:avg(centroids), low:avg(lows), high:avg(highs),
    flatness:avg(flatness), dynamics:avg(segments.map(s=>s.variation))};
}

// Language independent acoustic estimates, scaled to 0–1.
export function acousticScores(f) {
  const speed=clamp((f.bpm-55)/125), energy=clamp(f.rms*6);
  const bright=clamp(f.centroid/4200), beat=clamp(f.strength*7);
  const density=clamp(f.density/6), steady=clamp(f.consistency);
  // Spectral flatness and flux provide noisy/percussive texture proxies.
  const texture=clamp(f.flatness*3), percussive=clamp(beat*.65+texture*.35);
  const change=clamp(f.tempoChange/35+f.dynamics*4);
  const arousal=clamp(.35*energy+.25*speed+.25*beat+.15*density);
  // Brightness alone is a weak proxy for positivity, especially in love songs.
  const valence=clamp(.53+.16*(bright-.45)+.07*(steady-.5)-.08*(texture-.4));
  const ids=Object.keys(emotions);
  const tempo=Object.fromEntries(ids.map(id=>{
    const target={euphoria:.62,melancholy:.27,affection:.37,serenity:.18,elation:.87,nostalgia:.35}[id];
    return [id,clamp(1-Math.abs(speed-target)*.8-change*.08)];
  }));
  const rhythm=Object.fromEntries(ids.map(id=>{
    const [target,regular]=({euphoria:[.65,.75],melancholy:[.3,.4],affection:[.32,.55],serenity:[.12,.55],elation:[.95,.8],nostalgia:[.35,.3]})[id];
    return [id,clamp(1-.65*Math.abs((beat+density)/2-target)-.35*Math.abs(steady-regular))];
  }));
  const sound=Object.fromEntries(ids.map(id=>{
    const [v,a]=emotions[id].point;
    const warm=clamp(f.low*2), distance=Math.hypot(valence-v,arousal-a)/1.414;
    const extra=id==='affection'?warm*.19+(1-percussive)*.05:id==='nostalgia'?change*.12:id==='serenity'?(1-percussive)*.08:id==='elation'?percussive*.1:bright*.06;
    return [id,clamp(1-distance*.85+extra)];
  }));
  return {tempo,rhythm,sound,valence,arousal};
}

// English cues applied to locally transcribed vocals.
const lexicon = {
  euphoria:['joy','happy','happiness','smile','wonderful','sunshine','cheer','joyful','laugh','laughter','bright days','beautiful day','glad'],
  melancholy:['sad','cry','tears','heartbreak','heartbroken','lonely','alone','pain','sorrow','broken heart','weeping','goodbye','left me','left alone','without you','missing you'],
  affection:['love','kiss','darling','tender','embrace','hold me','beloved','hold you','sweetheart','in your arms','together','my heart','falling for you','fall in love','in love','my love','love you','need you','beside you','you and me','your smile','your touch'],
  serenity:['peace','calm','quiet','sleep','breathe','gentle','peaceful','stillness','softly','rest','silence'],
  elation:['excited','electric','dance','rush','fire','party','alive','wild','energy','scream','tonight','jump'],
  nostalgia:['remember','memories','memory','yesterday','long ago','miss you','remembering','wistful','those days','used to','back then','childhood']
};
export function lyricScores(text) {
  const normalized=text.normalize('NFKC').toLowerCase();
  const counts=Object.fromEntries(Object.entries(lexicon).map(([id,terms])=>[
    id,terms.reduce((sum,term)=>{
      const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const pattern=/^[a-z ]+$/.test(term)?new RegExp('\\b'+escaped+'\\b','gu'):new RegExp(escaped,'gu');
      let count=0;
      for(const match of normalized.matchAll(pattern)){
        const before=normalized.slice(Math.max(0,match.index-18),match.index);
        const nearby=normalized.slice(Math.max(0,match.index-22),match.index+term.length+22);
        // A love word in a breakup phrase should not imply a tender love song.
        if(id==='affection' && /(?:lost|ended|broken|without|no longer|used to|left|never|not)\s+(?:\w+\s+){0,2}(?:love|you|heart)|(?:love|you)\s+(?:is gone|left me|left us|don.t love)/u.test(nearby)) continue;
        if(id==='melancholy' && /(?:without a care|no more pain|never lonely|not alone)/u.test(nearby)) continue;
        // Ignore common negated cues rather than treating "not happy" as joy.
        if(!/(?:\b(?:not|never|no|without|don't|can't)\s+)$/u.test(before)) count++;
      }
      return sum+count;
    },0)
  ]));
  const total=Object.values(counts).reduce((a,b)=>a+b,0);
  if(!total)return null;
  return Object.fromEntries(Object.entries(counts).map(([id,n])=>[id,.15+.85*n/Math.max(...Object.values(counts))]));
}
export function classifyEmotion(features, lyrics='') {
  const acoustic=acousticScores(features), words=lyricScores(lyrics);
  const weights={tempo:.2,rhythm:.25,sound:.25,lyrics:.3};
  const scores=Object.keys(emotions).map(id=>{
    const parts={tempo:acoustic.tempo[id],rhythm:acoustic.rhythm[id],sound:acoustic.sound[id],lyrics:words?.[id]??null};
    const active=words?1:.7;
    const score=Object.entries(parts).reduce((s,[k,v])=>s+(v===null?0:v*weights[k]),0)/active;
    return {id,score,parts};
  }).sort((a,b)=>b.score-a.score);
  const secondary=scores[0].score-scores[1].score<=.035?scores[1].id:null;
  return {scores,primary:scores[0].id,secondary,valence:acoustic.valence,arousal:acoustic.arousal,lyricsUsed:!!words};
}
