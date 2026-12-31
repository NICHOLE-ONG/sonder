import { analyseAudio } from './emotion-model.js';

self.onmessage = ({data}) => {
  try {
    const channels=data.channels.map(c=>new Float32Array(c));
    const buffer={sampleRate:data.sampleRate,length:channels[0].length,
      duration:channels[0].length/data.sampleRate,numberOfChannels:channels.length,
      getChannelData:i=>channels[i]};
    self.postMessage({result:analyseAudio(buffer)});
  } catch(error) {
    self.postMessage({error:error.message});
  }
};
