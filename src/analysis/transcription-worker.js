import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels=false;
let transcriber;
self.onmessage=async ({data})=>{
  try {
    if(!transcriber) {
      self.postMessage({status:'Downloading English speech model…'});
      transcriber=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny.en',{dtype:'q8',device:'wasm'});
    }
    self.postMessage({status:'Estimating English vocal sentiment…'});
    const result=await transcriber(new Float32Array(data),{chunk_length_s:30,stride_length_s:5});
    self.postMessage({text:result.text||''});
  } catch(error) {
    self.postMessage({error:error.message||'English analysis unavailable.'});
  }
};
