// Original procedural ambient score and synthesized SFX. No samples or external assets.
export class AudioSystem{
 constructor(profile){this.profile=profile;this.ctx=null;this.musicTimer=0;this.step=0;this.mode='menu'}
 start(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.music=this.ctx.createGain();this.fx=this.ctx.createGain();this.master=this.ctx.createDynamicsCompressor();this.music.connect(this.master);this.fx.connect(this.master);this.master.connect(this.ctx.destination);this.updateVolumes();this.schedule()}this.ctx?.resume().catch(()=>{})}
 updateVolumes(){if(this.ctx){this.music.gain.setTargetAtTime(this.profile.music*.27,this.ctx.currentTime,.08);this.fx.gain.setTargetAtTime(this.profile.sfx*.45,this.ctx.currentTime,.05)}}
 tone(freq,end,dur,volume=.2,type='sine',bus=this.fx,delay=0){if(!this.ctx||!bus)return;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(end>0)o.frequency.exponentialRampToValueAtTime(end,t+dur*.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.03)}
 noise(duration=.28,volume=.15,cutoff=600){if(!this.ctx)return;let n=this.ctx.sampleRate*duration,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**1.5;const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(this.fx);s.start()}
 play(kind){if(!this.ctx)return;switch(kind){
 case 'shoot':this.tone(580,190,.11,.1,'triangle');break;
 case 'enemy':this.tone(230,90,.18,.055,'sawtooth');break;
 case 'explode':this.noise(.35,.2,1100);this.tone(100,30,.32,.15);break;
 case 'big':this.noise(.8,.32,900);this.tone(75,22,.7,.3);break;
 case 'pickup':this.tone(620,830,.12,.2);this.tone(900,1300,.15,.13,'sine',this.fx,.07);break;
 case 'hurt':this.tone(160,50,.22,.28,'square');this.noise(.15,.13,400);break;
 case 'ability':this.tone(70,900,.4,.2,'triangle');this.tone(420,60,.6,.2,'sawtooth',this.fx,.1);break;
 case 'select':this.tone(420,640,.12,.14);break;
 case 'wave':this.tone(210,330,.3,.2);this.tone(315,470,.35,.18,'triangle',this.fx,.18);break;
 case 'boss':this.tone(90,40,.8,.24,'sawtooth');break;
 }}
 schedule(){if(!this.ctx)return;const play=()=>{if(this.ctx.state!=='running')return;const combat=this.mode==='battle'||this.mode==='boss',boss=this.mode==='boss';const chords=[[48,55,59,64],[43,50,53,57],[46,53,57,60],[45,52,55,62]],ch=chords[Math.floor(this.step/8)%4],hz=n=>440*2**((n-69)/12);const i=this.step%8;if(i===0){for(let j=0;j<ch.length;j++)this.tone(hz(ch[j]),hz(ch[j]),2.75,.065,'sine',this.music,j*.08);this.tone(hz(ch[0]-12),hz(ch[0]-12),1.5,.18,'triangle',this.music)}if(combat||i%2===0){const note=ch[(i*3+1)%4]+12;this.tone(hz(note),hz(note),boss?.14:.31,.07,'triangle',this.music)}if(combat&&i%2===0)this.tone(58,30,.15,.16,'sine',this.music);if(boss)this.tone(hz(ch[0]-24),35,.22,.09,'sawtooth',this.music);this.step++};this.musicTimer=setInterval(play,325)}
}
