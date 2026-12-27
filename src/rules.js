// Balance, persistent metadata, and pure mechanics shared by UI and simulation.
export const SHIPS=[
 {id:'specter',name:'SPECTER',class:'Scout / Mk I',price:0,color:'#63f5f9',hp:105,shield:50,speed:360,damage:1,description:'Balanced interceptor. Built to slip through the impossible.'},
 {id:'wraith',name:'WRAITH',class:'Stealth interceptor',price:160,color:'#b49aff',hp:80,shield:70,speed:445,damage:1.08,description:'Exceptional thrust and shields. Precision over brute force.'},
 {id:'titan',name:'TITAN',class:'Heavy assault',price:340,color:'#ffad62',hp:175,shield:85,speed:270,damage:1.42,description:'Heavy armor and cannons. Slow, relentless, devastating.'},
 {id:'phoenix',name:'PHOENIX',class:'Rift-class prototype',price:650,color:'#ff61c7',hp:125,shield:100,speed:390,damage:1.65,description:'Advanced rift drive and devastating weapons.'}
];
export const WEAPONS=[
 {id:'pulse',name:'Pulse cannon',price:0,rate:.15,damage:18,shots:1,spread:0,color:'#7affed',description:'Rapid, precise bolts.'},
 {id:'scatter',name:'Trident array',price:220,rate:.26,damage:14,shots:3,spread:.18,color:'#ffc462',description:'Triple-shot spread at close range.'},
 {id:'rail',name:'Ion railgun',price:460,rate:.37,damage:76,shots:1,spread:0,color:'#bf9bff',description:'Long-range, high-impact ion lance.'},
];
export const ACHIEVEMENTS=[
 {id:'first',name:'First Contact',description:'Destroy your first enemy.',test:s=>s.kills>=1},
 {id:'hundred',name:'Fleet Breaker',description:'Destroy 100 enemies in one run.',test:s=>s.kills>=100},
 {id:'combo',name:'Chain Reaction',description:'Reach a 5× combo.',test:s=>s.maxCombo>=5},
 {id:'boss',name:'Riftbreaker',description:'Defeat your first boss.',test:s=>s.bosses>=1},
 {id:'wave10',name:'Into the Abyss',description:'Reach wave 10.',test:s=>s.wave>=10},
 {id:'wealth',name:'Void Baron',description:'Collect 150 credits in one run.',test:s=>s.coins>=150},
 {id:'alive',name:'Stranger in the Dark',description:'Survive for three minutes.',test:s=>s.time>=180}
];
export const UPGRADES=[
 {id:'power',name:'Overcharge',icon:'✦',description:'+25% weapon damage',apply:p=>p.damage*=1.25},
 {id:'rate',name:'Rapid Circuit',icon:'≋',description:'+22% fire rate',apply:p=>p.rate*=1.22},
 {id:'hull',name:'Nanoforge',icon:'✚',description:'+30 hull & repair 45',apply:p=>{p.maxHp+=30;p.hp=Math.min(p.maxHp,p.hp+45)}},
 {id:'shield',name:'Phase Barrier',icon:'◇',description:'+35 shield capacity',apply:p=>{p.maxShield+=35;p.shield=p.maxShield}},
 {id:'engine',name:'Vector Drive',icon:'➤',description:'+15% thrust speed',apply:p=>p.speed*=1.15},
 {id:'ability',name:'Rift Amplifier',icon:'◈',description:'−20% ability cooldown',apply:p=>p.abilityMax*=.8},
 {id:'multi',name:'Twin Protocol',icon:'⫶',description:'+1 projectile, up to 5',apply:p=>p.extraShots=Math.min(4,p.extraShots+1)}
];
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
export const hit=(a,b)=>dist2(a,b)<(a.r+b.r)**2;
export const angleTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export const limit=(x,y,max)=>{const m=Math.hypot(x,y);return m>max?[x*max/m,y*max/m]:[x,y]};
export const wavePlan=w=>({boss:w%5===0,count:w%5===0?Math.min(12,4+Math.floor(w/2)):Math.min(40,5+w*3),interval:Math.max(.35,1.1-w*.04)});
export const comboMultiplier=k=>Math.min(8,1+Math.floor(k/3));
export const defaultProfile=()=>({coins:0,ship:'specter',weapon:'pulse',ships:['specter'],weapons:['pulse'],achievements:[],scores:[],music:.45,sfx:.75,reducedMotion:false,totalKills:0,runs:0});
export function readProfile(storage=globalThis.localStorage){
 try {const data=JSON.parse(storage.getItem('rift-runner-v1')||'null');return data&&typeof data==='object'?{...defaultProfile(),...data}:defaultProfile()}catch{return defaultProfile()}
}
export function saveProfile(profile,storage=globalThis.localStorage){try{storage.setItem('rift-runner-v1',JSON.stringify(profile))}catch{}}
export function purchase(profile,item,kind){
 const set=kind==='ship'?'ships':'weapons'; if(profile[set].includes(item.id)){profile[kind]=item.id;return true}
 if(profile.coins<item.price)return false;
 profile.coins-=item.price;profile[set].push(item.id);profile[kind]=item.id;return true
}
export function completeRun(profile,stats){
 profile.coins+=stats.coins;profile.totalKills+=stats.kills;profile.runs++;
 const fresh=ACHIEVEMENTS.filter(a=>!profile.achievements.includes(a.id)&&a.test(stats));
 profile.achievements.push(...fresh.map(a=>a.id));
 profile.scores.push({...stats,date:Date.now(),ship:profile.ship});profile.scores.sort((a,b)=>b.score-a.score);profile.scores=profile.scores.slice(0,10);
 return fresh
}
export function chooseUpgrades(random=Math.random){
 const pool=[...UPGRADES];const picked=[];for(let i=0;i<3;i++)picked.push(pool.splice(Math.floor(random()*pool.length),1)[0]);return picked
}
export function applyDamage(p,amount){
 const absorb=Math.min(p.shield,amount);p.shield-=absorb;p.hp=Math.max(0,p.hp-(amount-absorb));return p.hp<=0
}
