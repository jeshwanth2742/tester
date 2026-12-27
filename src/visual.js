import {clamp} from './rules.js';
const TAU=Math.PI*2;
const rand=(a,b)=>a+Math.random()*(b-a);
function seeded(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function polygon(ctx,points,fill,stroke,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function ellipse(ctx,x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=color;ctx.fill()}
function line(ctx,x,y,X,Y,color,width=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
export function shipArt(ctx,x,y,angle,color='#73efff',scale=1,kind='specter',thrust=1,time=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 const heavy=kind==='titan'||kind==='boss',wing=heavy?24:17,fore=heavy?30:26;
 const g=ctx.createLinearGradient(-25,-wing,26,wing);g.addColorStop(0,'#141c32');g.addColorStop(.45,'#d4e6eb');g.addColorStop(.57,'#7c9bab');g.addColorStop(1,'#182943');
 const engine=ctx.createLinearGradient(-20,0,-54,0);engine.addColorStop(0,'#fff');engine.addColorStop(.18,color);engine.addColorStop(1,color+'00');
 const pulse=(Math.sin(time*37)+1)*.5;
 ctx.globalAlpha=.85;polygon(ctx,[[-17,-4],[-32,-6],[-(34+thrust*22+pulse*9),0],[-32,6],[-17,4]],engine);ctx.globalAlpha=1;
 for(const sign of [-1,1]){
   let y=sign*wing;
   polygon(ctx,[[-20,sign*5],[-23,y*.78],[-9,y], [5,y*.62],[fore*.56,sign*4]],'#1f3652',color,1.1);
   polygon(ctx,[[-17,sign*7],[-19,y*.8],[-8,y*.82],[3,y*.45]],'#6a8293','#14283e',.6);
   polygon(ctx,[[-15,y*.72],[-9,y],[-11,y*.54]],color);
   line(ctx,-15,sign*8,3,sign*5,color,.8);
   ellipse(ctx,-18,y*.58,2.6,2,color);
 }
 polygon(ctx,[[fore,0],[7,-8],[-15,-9],[-24,-4],[-21,0],[-24,4],[-15,9],[7,8]],g,'#c8e7f0',.75);
 polygon(ctx,[[fore-4,0],[7,-4],[-1,-3],[-7,0],[-1,3],[7,4]],'#061327',color,1);
 const glass=ctx.createLinearGradient(-3,-5,12,5);glass.addColorStop(0,'#e4ffff');glass.addColorStop(.5,color);glass.addColorStop(1,'#0f4669');polygon(ctx,[[14,0],[4,-4],[-3,-3],[-7,0],[-3,3],[4,4]],glass);
 line(ctx,-18,0,-9,0,color,1.8);ellipse(ctx,-19,0,3,2,'#fff');ctx.restore();
}
export class Visual{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});this.time=0;this.mx=.5;this.my=.5;this.particles=[];this.rings=[];this.shake=0;this.flash=0;this.stars=[];this.nebula=document.createElement('canvas');this.nebula.width=1000;this.nebula.height=740;this.generateNebula();this.planetCache=document.createElement('canvas');this.planetCache.width=640;this.planetCache.height=480;this.planet(this.planetCache.getContext('2d'),320,240,190);this.vignette=document.createElement('canvas');this.quality=1;this.frameSum=0;this.frameCount=0;this.resize()}
 resize(){const r=this.canvas.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);this.setResolution();this.vignette.width=Math.max(1,Math.round(this.w*.5));this.vignette.height=Math.max(1,Math.round(this.h*.5));const v=this.vignette.getContext('2d'),vw=this.vignette.width,vh=this.vignette.height,vg=v.createRadialGradient(vw*.5,vh*.45,vh*.18,vw*.5,vh*.5,Math.max(vw,vh)*.73);vg.addColorStop(0,'#02040c00');vg.addColorStop(1,'#02040cc3');v.fillStyle=vg;v.fillRect(0,0,vw,vh);const rnd=seeded(777);this.stars=Array.from({length:this.w<600?120:240},()=>({x:rnd()*this.w,y:rnd()*this.h,z:rnd(),s:rnd()*1.6+.2,t:rnd()*TAU}))}
 setResolution(){this.dpr=Math.min(1.75,window.devicePixelRatio||1)*this.quality;this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0)}
 frameQuality(dt){if(dt>.25)return;this.frameSum+=dt;this.frameCount++;if(this.frameSum<2)return;const fps=this.frameCount/this.frameSum;this.frameSum=0;this.frameCount=0;const q=fps<42?Math.max(.6,this.quality-.2):this.quality;if(q!==this.quality){this.quality=q;this.setResolution()}}
 drawPlanet(ctx,x,y,r){const scale=r/190;ctx.drawImage(this.planetCache,x-320*scale,y-240*scale,640*scale,480*scale)}
 generateNebula(){const c=this.nebula.getContext('2d'),w=this.nebula.width,h=this.nebula.height,random=seeded(72);c.fillStyle='#060917';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';for(let j=0;j<70;j++){let t=random()*TAU,r=80+random()*280,x=w*.72+Math.cos(t)*r*1.7,y=h*.43+Math.sin(t)*r*.58;let radius=30+random()*110;let g=c.createRadialGradient(x,y,0,x,y,radius);const hue=Math.floor(191+random()*85);g.addColorStop(0,`hsla(${hue},65%,42%,${.035+random()*.06})`);g.addColorStop(1,`hsla(${hue},65%,20%,0)`);c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)}
 c.globalCompositeOperation='source-over';for(let i=0;i<2300;i++){const x=random()*w,y=random()*h,dx=(x-w*.7)/w,dy=(y-h*.45)/h;if(Math.abs(dy+dx*.36)<.16&&random()<.5){c.fillStyle=`rgba(144,191,230,${random()*.16})`;c.fillRect(x,y,.6+random()*1.1,.6+random()*1.1)}}
 }
 pointer(x,y){this.mx=x/this.w;this.my=y/this.h;if(this.particles.length<160){const a=Math.random()*TAU;this.trail(x,y,Math.cos(a)*22,Math.sin(a)*22,'#77d8ff')}}
 burst(x,y,color='#78fcff',n=14,power=160){const budget=this.w<600?300:600;for(let i=0;i<n&&this.particles.length<budget;i++){const a=Math.random()*TAU,v=rand(25,power);this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.22,.75),max:.8,size:rand(.8,3.6),color})}}
 trail(x,y,vx,vy,color){if(this.particles.length>350)return;this.particles.push({x,y,vx,vy,life:.25,max:.25,size:rand(1,3),color})}
 ring(x,y,color,r=80){this.rings.push({x,y,color,r,life:.45,max:.45});if(this.rings.length>15)this.rings.shift()}
 update(dt){this.time+=dt;this.shake*=Math.pow(.008,dt);this.flash=Math.max(0,this.flash-dt*2);for(let i=this.particles.length-1;i>=0;i--){const p=this.particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.25,dt);p.vy*=Math.pow(.25,dt);p.life-=dt;if(p.life<=0)this.particles.splice(i,1)}for(let i=this.rings.length-1;i>=0;i--){this.rings[i].life-=dt;if(this.rings[i].life<=0)this.rings.splice(i,1)}}
 planet(ctx,x,y,r){ctx.save();ctx.translate(x,y);let gr=ctx.createRadialGradient(-r*.4,-r*.4,r*.04,0,0,r);gr.addColorStop(0,'#486b8f');gr.addColorStop(.35,'#1f435e');gr.addColorStop(.7,'#0c1a32');gr.addColorStop(1,'#030614');ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=gr;ctx.fill();ctx.save();ctx.clip();for(let i=0;i<22;i++){ctx.beginPath();let yy=-r+i*r*.09;ctx.moveTo(-r,yy);ctx.bezierCurveTo(-r*.3,yy-r*.25,r*.3,yy+r*.1,r,yy-r*.18);ctx.strokeStyle=i%3===0?'#66c9f222':'#b0cbe50a';ctx.lineWidth=4+i%5*2;ctx.stroke()}ctx.restore();ctx.strokeStyle='#5cbee54c';ctx.lineWidth=1.2;ctx.stroke();ctx.rotate(-.26);ctx.beginPath();ctx.ellipse(0,0,r*1.4,r*.19,0,0,TAU);ctx.strokeStyle='#a8cafa2e';ctx.lineWidth=7;ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,r*1.48,r*.22,0,0,TAU);ctx.strokeStyle='#dce9ff17';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 background(game,menu){const c=this.ctx,w=this.w,h=this.h,t=this.time,px=(this.mx-.5)*14,py=(this.my-.5)*14;
 c.fillStyle='#050916';c.fillRect(0,0,w,h);c.save();c.globalAlpha=.93;c.drawImage(this.nebula,-20-px,-20-py,w+40,h+40);c.restore();
 const drift=menu?0:game.wave*11;
 for(const s of this.stars){const x=(s.x+px*s.z*2+w*2+(t*2+drift)*s.z)%w,y=(s.y+py*s.z*2+h*2+t*5*s.z)%h;let a=.25+s.z*.58+Math.sin(s.t+t*1.5)*.13;c.fillStyle=`rgba(191,224,255,${a})`;c.fillRect(x,y,s.s,s.s);if(s.z>.95){c.fillStyle='#a5e4ff40';c.fillRect(x-3,y,7,.65);c.fillRect(x,y-3,.65,7)}}
 if(menu){const x=w*.76-px*2,y=h*.67-py*2,r=Math.min(w*.26,h*.38);this.drawPlanet(c,x,y,r);const cx=w*.73-px*3,cy=h*.36-py*3+Math.sin(t*.8)*9;
 if(w>680){c.strokeStyle='#86d4fb26';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.ellipse(cx,cy,100+i*46,95+i*19,-.28,Math.PI*.15,Math.PI*1.65);c.stroke()}line(c,cx-170,cy-85,cx-80,cy-34,'#a6f1fd3f');line(c,cx+100,cy+28,cx+170,cy+65,'#a6f1fd3f')}
 c.globalAlpha=.9;shipArt(c,cx,cy,-.32,game?.ship?.color||'#78f8ff',Math.min(w<650?2.3:5.2,h/120),game?.ship?.id||'specter',.8,t);c.globalAlpha=1;
 }else{this.drawPlanet(c,w*.86,h*.89,Math.min(w*.13,h*.17));c.strokeStyle='#31537018';c.lineWidth=1;for(let x=0;x<w;x+=85){c.beginPath();c.moveTo(x,h*.1);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=85){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}}
 c.drawImage(this.vignette,0,0,w,h)
 }
 asteroid(c,a){c.save();c.translate(a.x,a.y);c.rotate(a.rot);const g=c.createLinearGradient(-a.r,-a.r,a.r,a.r);g.addColorStop(0,'#8794a0');g.addColorStop(.43,'#3e4b5e');g.addColorStop(1,'#1a2338');let pts=a.vertices.map((v,i)=>[Math.cos(i/a.vertices.length*TAU)*v*a.r,Math.sin(i/a.vertices.length*TAU)*v*a.r]);polygon(c,pts,g,'#a9c6cc82',1);for(let i=0;i<3;i++){ellipse(c,Math.sin(i*2.5)*a.r*.45,Math.cos(i*2.3)*a.r*.42,a.r*(.13+i*.025),a.r*.1,'#19273b99')}c.restore()}
 enemy(c,e){if(e.type==='boss'){c.save();c.translate(e.x,e.y);c.rotate(e.a);const s=e.r/26;c.scale(s,s);polygon(c,[[33,0],[9,-15],[-20,-23],[-10,-8],[-28,0],[-10,8],[-20,23],[9,15]],'#493146','#ff8fbc',1.1);polygon(c,[[22,0],[3,-7],[-11,0],[3,7]],'#ff6995','#fff4ff',.6);for(let d of [-1,1]){polygon(c,[[11,5*d],[-18,20*d],[-25,12*d],[-6,4*d]],'#19223b','#e8a6f2',1);ellipse(c,-12,14*d,3,3,'#ff6ea2')}ellipse(c,-18,0,3,2,'#ffebd6');c.restore();return}
 shipArt(c,e.x,e.y,e.a,e.color,e.r/19,e.type==='tank'?'titan':'specter',.5,this.time);
 if(e.hp<e.maxHp){c.fillStyle='#151927';c.fillRect(e.x-e.r,e.y-e.r-8,e.r*2,2);c.fillStyle=e.color;c.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*clamp(e.hp/e.maxHp,0,1),2)}
 }
 render(g,mode){const c=this.ctx,w=this.w,h=this.h,menu=!g||mode==='menu';c.setTransform(this.dpr,0,0,this.dpr,0,0);this.background(g,menu);if(menu){c.save();c.globalCompositeOperation='lighter';for(const p of this.particles){c.globalAlpha=Math.min(1,p.life/p.max)*.7;ellipse(c,p.x,p.y,p.size,p.size,p.color)}c.restore();return;}
 c.save();if(this.shake>.3&&!g.profile.reducedMotion)c.translate(rand(-this.shake,this.shake),rand(-this.shake,this.shake));for(const a of g.asteroids)this.asteroid(c,a);for(const p of g.pickups){c.save();c.translate(p.x,p.y);const wave=Math.sin(this.time*5+p.phase)*2;let col=p.type==='coin'?'#ffd46d':p.type==='energy'?'#7be8ff':p.type==='repair'?'#80ffaf':'#f1a1ff';c.globalAlpha=.17;ellipse(c,0,0,p.r+8+wave,p.r+8+wave,col);c.globalAlpha=1;c.rotate(this.time*1.4+p.phase);if(p.type==='coin')polygon(c,[[0,-8],[6,-3],[6,3],[0,8],[-6,3],[-6,-3]],'#c5893e',col,1.5);else polygon(c,[[0,-7],[7,0],[0,7],[-7,0]],col,'white',.6);c.restore()}
 for(const e of g.enemies)this.enemy(c,e);c.globalCompositeOperation='lighter';for(const b of [...g.bullets,...g.enemyBullets]){let l=b.enemy?8:b.rail?26:14;line(c,b.x-Math.cos(b.a)*l,b.y-Math.sin(b.a)*l,b.x,b.y,b.color,b.rail?4:3);line(c,b.x-Math.cos(b.a)*l*.55,b.y-Math.sin(b.a)*l*.55,b.x,b.y,'#f1fcff',1.2);ellipse(c,b.x,b.y,b.r*.6,b.r*.6,b.color)}
 for(const p of this.particles){c.globalAlpha=Math.min(1,p.life/p.max);ellipse(c,p.x,p.y,p.size,p.size,p.color)}c.globalAlpha=1;for(const r of this.rings){c.globalAlpha=r.life/r.max;c.beginPath();c.arc(r.x,r.y,r.r*(1-r.life/r.max)+5,0,TAU);c.strokeStyle=r.color;c.lineWidth=3;c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const p=g.player;if(p.hp>0){shipArt(c,p.x,p.y,p.a,g.ship.color,1.03,g.ship.id,Math.hypot(p.vx,p.vy)/p.speed,this.time);if(p.invuln>0||p.shieldFlash>0){c.beginPath();c.arc(p.x,p.y,29,0,TAU);c.strokeStyle=p.invuln>0?'#e7c1ffb0':'#7addff95';c.lineWidth=2;c.stroke()}if(!g.touch){c.beginPath();c.arc(g.aim.x,g.aim.y,9,0,TAU);c.strokeStyle='#8ccce570';c.lineWidth=1;c.stroke();line(c,g.aim.x-14,g.aim.y,g.aim.x-6,g.aim.y,'#96eefa8a');line(c,g.aim.x+6,g.aim.y,g.aim.x+14,g.aim.y,'#96eefa8a');line(c,g.aim.x,g.aim.y-14,g.aim.x,g.aim.y-6,'#96eefa8a');line(c,g.aim.x,g.aim.y+6,g.aim.x,g.aim.y+14,'#96eefa8a')}}
 c.restore();if(this.flash&&!g.profile.reducedMotion){c.globalAlpha=this.flash*.22;c.fillStyle='#ff648a';c.fillRect(0,0,w,h);c.globalAlpha=1}
 }
}
