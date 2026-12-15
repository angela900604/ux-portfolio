// Original instrumental room ambience, synthesized locally. No extracted
// YouTube audio, external samples, hidden players, or third-party requests.
const chords = [
  [48,55,60,64,67],[45,52,57,60,64],
  [41,48,53,57,60],[43,50,55,59,62],
  [52,55,60,64,67],[45,52,57,60,64],
  [41,48,53,57,64],[43,50,55,60,62],
];
const melody = [
  [72,76,79],[76,72,69],[72,69,65],[67,71,74],
  [76,79,84],[81,76,72],[69,72,76],[74,72,67],
];
const hz=(m:number)=>440*Math.pow(2,(m-69)/12);
export function startRoomMusic(){
  const Ctor=window.AudioContext;
  const ctx=new Ctor();
  const master=ctx.createGain(), dry=ctx.createGain(), wet=ctx.createGain();
  master.gain.value=0;dry.gain.value=.76;wet.gain.value=.28;
  dry.connect(master);wet.connect(master);master.connect(ctx.destination);
  const reverb=ctx.createConvolver(),length=Math.floor(ctx.sampleRate*2.8);
  const ir=ctx.createBuffer(2,length,ctx.sampleRate);
  let seed=4521;
  for(let ch=0;ch<2;ch++){
    const arr=ir.getChannelData(ch);
    for(let i=0;i<length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      arr[i]=(seed/4294967296*2-1)*Math.pow(1-i/length,3.8)*.45;
    }
  }
  reverb.buffer=ir;reverb.connect(wet);
  const bus=ctx.createGain();bus.gain.value=1.38;bus.connect(dry);bus.connect(reverb);
  // Independent fireplace layer: low continuous ember noise and irregular
  // short wood pops. A long buffer avoids an obvious two-second repetition.
  const fireSeconds=37, fireLength=Math.floor(ctx.sampleRate*fireSeconds);
  const fireBuffer=ctx.createBuffer(1,fireLength,ctx.sampleRate);
  const fireData=fireBuffer.getChannelData(0);
  let low=0,slow=0;
  for(let i=0;i<fireLength;i++){
    const n=Math.random()*2-1;
    low=.93*low+.07*n;
    slow=.9994*slow+.0006*n;
    fireData[i]=(.12*low+.32*slow+.012*n)*(.77+.23*Math.sin(i/ctx.sampleRate*.78));
  }
  for(let i=0;i<fireLength;){
    i+=Math.floor(ctx.sampleRate*(.07+Math.random()*.63));
    const duration=Math.floor(ctx.sampleRate*(.012+Math.random()*.095));
    const amp=.15+Math.random()*.55;
    let grain=0;
    for(let k=0;k<duration&&i+k<fireLength;k++){
      grain=.34*grain+.66*(Math.random()*2-1);
      const envelope=Math.min(1,k/Math.max(1,ctx.sampleRate*.0015))*Math.exp(-k/(duration*.23));
      fireData[i+k]+=grain*amp*envelope;
    }
  }
  // Blend the endpoints for clean looping.
  const fade=Math.floor(ctx.sampleRate*.04);
  for(let i=0;i<fade;i++){
    fireData[i]*=i/fade;fireData[fireLength-1-i]*=i/fade;
  }
  const fire=ctx.createBufferSource();fire.buffer=fireBuffer;fire.loop=true;
  const fireHigh=ctx.createBiquadFilter();fireHigh.type="highpass";fireHigh.frequency.value=75;
  const fireLow=ctx.createBiquadFilter();fireLow.type="lowpass";fireLow.frequency.value=3100;
  const fireGain=ctx.createGain();fireGain.gain.value=.18;
  fire.connect(fireHigh);fireHigh.connect(fireLow);fireLow.connect(fireGain);fireGain.connect(master);
  let fireStarted=false;
  let stopped=false,bar=0,next=ctx.currentTime+.12;
  let timer:number|undefined;
  function note(m:number,t:number,amp:number,decay:number){
    const fundamental=hz(m);
    for(const [ratio,level,tail] of [[1,1,1],[2,.19,.55],[3,.045,.32],[4.012,.015,.22]]){
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type="sine";osc.frequency.value=fundamental*ratio;
      gain.gain.setValueAtTime(.00001,t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.00002,amp*level),t+.027);
      gain.gain.exponentialRampToValueAtTime(.00001,t+decay*tail);
      osc.connect(gain);gain.connect(bus);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(t);osc.stop(t+decay*tail+.03);
    }
  }
  function schedule(){
    if(stopped||ctx.state!=="running")return;
    if(next<ctx.currentTime)next=ctx.currentTime+.08;
    while(next<ctx.currentTime+1){
      const k=bar%chords.length,c=chords[k],t=next;
      note(c[0],t,.095,4.8);
      note(c[1],t+.28,.035,3.3);
      note(c[2],t+1.05,.036,3.5);
      note(c[3],t+1.87,.029,3.2);
      note(c[4],t+2.68,.025,3.2);
      const m=melody[k];
      note(m[0],t+.55,.044,3);
      if(bar%3!==1)note(m[1],t+2.05,.031,2.6);
      if(bar%4!==2)note(m[2],t+3.75,.026,2.5);
      bar++;next+=5.3;
    }
  }
  const ready=ctx.resume().then(()=>{
    if(stopped)return;
    master.gain.setTargetAtTime(.33,ctx.currentTime,.18);
    fire.start();fireStarted=true;
    schedule();timer=window.setInterval(schedule,180);
  });
  // A long, airy rustle synchronized to the curved paper animation. All
  // sound goes through the room master, so mute also stops an in-flight turn.
  function playPage(){
    if(stopped||ctx.state!=="running")return;
    const duration=1.42,n=Math.floor(ctx.sampleRate*duration);
    const buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
    let smooth=0,grain=0;
    for(let i=0;i<n;i++){
      const t=i/n,white=Math.random()*2-1;
      smooth=.84*smooth+.16*white;
      grain=.33*grain+.67*white;
      const swell=Math.pow(Math.sin(Math.PI*t),1.5);
      const flutter=.62+.23*Math.sin(t*39)+.12*Math.sin(t*91);
      const edge=.28*Math.exp(-Math.pow((t-.80)/.13,2));
      data[i]=(grain*.30+smooth*.45)*(swell*flutter+edge);
    }
    const source=ctx.createBufferSource();source.buffer=buffer;
    const high=ctx.createBiquadFilter();high.type="highpass";high.frequency.value=460;
    const low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=4800;
    const volume=ctx.createGain();volume.gain.value=.19;
    source.connect(high);high.connect(low);low.connect(volume);volume.connect(master);
    source.onended=()=>{source.disconnect();high.disconnect();low.disconnect();volume.disconnect();};
    source.start();
  }
  return {ready,playPage,stop(){
    if(stopped)return;stopped=true;
    if(timer!==undefined)window.clearInterval(timer);
    if(ctx.state==="running"){
      master.gain.setTargetAtTime(0,ctx.currentTime,.06);
      window.setTimeout(()=>{if(fireStarted){try{fire.stop();}catch{}}void ctx.close().catch(()=>{});},320);
    }else{void ctx.close().catch(()=>{});}
  }};
}
