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
  const bus=ctx.createGain();bus.connect(dry);bus.connect(reverb);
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
    schedule();timer=window.setInterval(schedule,180);
  });
  return {ready,stop(){
    if(stopped)return;stopped=true;
    if(timer!==undefined)window.clearInterval(timer);
    if(ctx.state==="running"){
      master.gain.setTargetAtTime(0,ctx.currentTime,.06);
      window.setTimeout(()=>{void ctx.close().catch(()=>{});},320);
    }else{void ctx.close().catch(()=>{});}
  }};
}
