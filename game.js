// Game logic. You normally only edit content.js
const NEW={b:0,run:0,total:0,clicks:0,rebirths:0,tok:0,up:{},tree:{},active:{},started:true,seen:false,best:0,ach:{},skin:'normal',owned:{},secrets:{},stage:{},m:{},mt:{},sound:true,volume:.3,pops:true};
const copy=()=>JSON.parse(JSON.stringify(NEW));
let S=copy();
try{Object.assign(S,JSON.parse(localStorage.getItem('blok')))}catch(e){}
const $=id=>document.getElementById(id);
const fmt=n=>n<1e4?String(Math.floor(n*100+1e-6)/100):Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(n);
// events and skin quests work the same way
const STAGES=[...EVENTS.map(e=>({...e,isEvent:true})),...SKINS.filter(k=>k.quest).map(k=>({...k.quest,id:'quest_'+k.id,name:k.name+' quest',image:k.quest.image||'quest_'+k.id,skin:k.id}))];
const data=id=>S.stage[id]||(S.stage[id]={c:0,total:0,up:{},done:false,m:{},mt:{}});
// bring over Christmas progress from the old one-file game
if(!S.stage.christmas&&(S.candyTotal||S.done))S.stage.christmas={c:S.candy||0,total:S.candyTotal||0,done:!!S.done,up:{cane:S.up.cane,elf:S.up.elf,deer:S.up.deer,sleigh:S.up.sleigh}};
for(const u of [...UPGRADES,...STAGES.flatMap(x=>x.upgrades)]){u.grow=u.grow||1.5;u.max=u.max||10}
for(const u of TREE)u.max=u.max||1;
const ended=x=>!!x.ends&&Date.now()>new Date(x.ends+'T23:59:59').getTime();
const live=x=>x.eventType!=='deleted'&&!ended(x);

const IMG={};
// IMG: true = found, false = missing, null = still loading
function load(name){
 IMG[name]=null;
 return new Promise(done=>{const i=new Image();i.onload=()=>{IMG[name]=true;done()};i.onerror=()=>{IMG[name]=false;done()};i.src=`images/${name}.png`});
}
// a skin's picture: image:'x', or <id>.png, or skin_<id>.png
const skinImg=k=>k.skinImage||(!k.quest&&k.image)||(k.id==='normal'?'blok':IMG[k.id]?k.id:'skin_'+k.id);
function pic(name,cls,ph){
 if(!(name in IMG))load(name);
 return IMG[name]?`<img class="${cls}" src="images/${name}.png" alt="">`:ph&&IMG[name]===false?`<span class="${cls} ph">${name}.png</span>`:'';
}
const level=id=>S.up[id]||S.tree[id]||Object.values(S.stage).map(x=>x.up[id]).find(Boolean)||0;
// returns [have, need] for any goal
function progress(g,st){
 if(g.currency){const p=st||S,main=st?STAGES.find(x=>data(x.id)===st).currency:'bloks';return [g.of&&g.of!==main?(p.mt||{})[g.of]||0:p.total,g.currency]}
 if(g.buy)return [level(g.buy),g.times||1];
 if(g.clicks)return [S.clicks,g.clicks];
 if(g.rebirths)return [S.rebirths,g.rebirths];
 if(g.mods)return [S.best,g.mods];
 if(g.event)return [+data(g.event).done,1];
 if(g.secret)return [+!!S.secrets[g.secret],1];
 return [0,1];
}
const met=(g,st)=>{const [a,b]=progress(g,st);return a>=b};
const bar=(g,st)=>{const [a,b]=progress(g,st),v=Math.min(a,b);return `<progress max="${b}" value="${v}"></progress>${fmt(v)} / ${fmt(b)}`};
function has(k){
 if(k.type==='hidden')return false;
 // Roblox badge skins are never remembered: no badge right now = locked
 if(k.unlock&&String(k.unlock.secret||'').startsWith('rb_'))return met(k.unlock);
 const open=k.quest?data('quest_'+k.id).done:!k.unlock?(k.type==='secret'?!!S.secrets[k.id]:!k.type||k.type==='exclusive'):met(k.unlock);
 if(k.type!=='unobtainable'&&open)S.owned[k.id]=true;
 return !!S.owned[k.id];
}
const money=id=>MONEY.find(m=>m.id===id)||{id,name:id,symbol:''};
const icon=id=>pic(id,'icon')||money(id).symbol||'';
// click/auto of an upgrade with makes:'x' goes to currency x
const other=(u,k,main)=>u.makes&&u.makes!==main&&(k==='click'||k==='auto');
function sum(t,list,levels,main='bloks'){for(const u of list)for(const k in u.e)if(!other(u,k,main))t[k]=(t[k]||0)+u.e[k]*(levels[u.id]||0);return t}
// extra currencies of one place: 'main', an event id or a quest id
function extras(place){
 const x=STAGES.find(s=>s.id===place),main=x?x.currency:'bloks',list=x?x.upgrades:UPGRADES,levels=x?data(place).up:S.up,out={};
 const at=id=>out[id]||(out[id]={click:0,auto:0});
 for(const m of MONEY)if(m.id!==main&&m.where===place.replace('quest_','')){const o=at(m.id);o.click+=m.click||0;o.auto+=m.auto||0}
 for(const u of list){if(u.pay&&u.pay!==main)at(u.pay);for(const k in u.e)if(other(u,k,main))at(u.makes)[k]+=u.e[k]*(levels[u.id]||0)}
 return out;
}
function give(p,id,n){p.m=p.m||{};p.mt=p.mt||{};p.m[id]=(p.m[id]||0)+n;p.mt[id]=(p.mt[id]||0)+n}
function stats(){
 const t=sum(sum({click:1,auto:0,clickMul:1,autoMul:1,all:1,crit:0,cheap:0,tokenMul:1},UPGRADES,S.up),TREE,S.tree);
 for(const e of EVENTS)if(data(e.id).done)for(const k in e.reward)t[k]+=e.reward[k];
 t.all+=ACH.filter(a=>!a.event&&S.ach[a.id]).length*.02;
 const h={cost:1,click:1,auto:1,need:1};let bonus=1;
 for(const m of MODS)if(S.active[m.id]){bonus+=m.bonus;for(const k in m.hard)h[k]*=m.hard[k]}
 t.perClick=t.click*t.clickMul*t.all*h.click;
 t.perSec=t.auto*t.autoMul*t.all*h.auto;
 t.price=h.cost*Math.max(.3,1-t.cheap);
 t.need=1e4*h.need;
 t.gain=S.run>=t.need?Math.floor(Math.sqrt(S.run/t.need)*bonus*t.tokenMul):0;
 return t;
}
const stageStats=x=>sum({click:1,auto:0},x.upgrades,data(x.id).up,x.currency);
const earn=n=>{S.b+=n;S.run+=n;S.total+=n};
const gain=(d,n)=>{d.c+=n;d.total+=n};

let view='Upgrades',arm='',shown='',current=[];
const stage=()=>STAGES.find(x=>x.id===view&&live(x));
let audio,combo=0,lastClick=0;
function beep(freq,len=.07){
 if(!S.sound)return;
 audio=audio||new AudioContext();
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.type='square';o.frequency.value=freq;v.gain.setValueAtTime(S.volume*.3,t);v.gain.exponentialRampToValueAtTime(.001,t+len);
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len);
}
function toast(text){const d=document.createElement('div');d.className='toast';d.textContent=text;document.body.append(d);setTimeout(()=>d.remove(),2500);beep(880,.25)}
function go(v){view=v;arm=''}
function twice(key,action){if(arm===key){arm='';action()}else arm=key}
function newLife(){for(const id in S.m)if(!money(id).keep)S.m[id]=0;S.b=S.run=0;S.up={};S.started=!S.tree.mods}

function shop(r,list,levels,p,key,mul,main){
 for(const u of list){
  const n=levels[u.id]||0,max=n>=u.max,cur=u.pay||main,own=cur!==main,wallet=own?(p.m=p.m||{}):p,slot=own?cur:key,price=Math.floor(u.cost*Math.pow(u.grow,n)*(own?1:mul));
  r.push({text:`${pic(u.id,'icon')} <b>${u.name}</b> ${n}/${u.max}<br>Gives: ${fx(u.e,u.makes||main)}<br>${max?'Maxed':`Price: ${icon(cur)} ${fmt(price)} ${money(cur).name}`}`,
   off:max||!((wallet[slot]||0)>=price),go:()=>{beep(520);wallet[slot]-=price;levels[u.id]=n+1}});
 }
}
const WORDS={clickMul:'click power',autoMul:'idle power',all:'all income',crit:'crit chance',cheap:'cheaper prices',tokenMul:'tokens'};
const fx=(e,c='bloks')=>Object.entries(e).map(([k,v])=>WORDS[k]?`+${Math.round(v*100)}% ${WORDS[k]}`:`+${v} ${icon(c)} ${money(c).name} per ${k==='click'?'click':'second'}`).join(', ')||'something special';
function rows(){
 const t=stats(),r=[],x=stage();
 if(x){
  const d=data(x.id);
  if(!x.isEvent)r.push({text:'← Back to skins',go:()=>go('Skins')});
  const g=x.goal,label=g.buy?`Buy ${(x.upgrades.find(u=>u.id===g.buy)||{name:g.buy}).name} x${g.times||1}`:g.currency?`Collect ${fmt(g.currency)} ${money(g.of||x.currency).name}`:'Goal';
  r.push({note:`<b>${d.done?'Completed!':label}</b>${g.bar===false?'':d.done?'<progress value="1"></progress>':bar(g,d)}`});
  shop(r,x.upgrades,d.up,d,'c',1,x.currency);
 }
 if(view==='Upgrades')shop(r,UPGRADES,S.up,S,'b',t.price,'bloks');
 if(view==='Rebirth')r.push({text:`<b>Rebirth for ${t.gain} tokens</b><br>Needs ${fmt(t.need)} bloks this life`,off:t.gain<1,go:()=>{
  S.best=Math.max(S.best,MODS.filter(m=>S.active[m.id]).length);S.tok+=t.gain;S.rebirths++;newLife();if(S.tree.mods)go('Modifiers')}});
 if(view==='Modifiers'){
  r.push({note:S.started?'Locked until your next life.':'New life! Choose, then press Start life.'});
  for(const m of MODS)r.push({on:S.active[m.id],off:S.started,text:`<b>${m.name}</b>: ${m.desc}<br>+${m.bonus*100}% tokens`,go:()=>S.active[m.id]=!S.active[m.id]});
  r.push(S.started?{text:arm==='life'?'<b>Press again to restart this life</b>':'Restart this life',go:()=>twice('life',newLife)}:{text:'<b>Start life</b>',go:()=>{S.started=true;go('Upgrades')}});
 }
 if(view==='Achievements')for(const ev of [false,true]){
  r.push({note:`<b>${ev?'Event achievements':'Achievements (+2% each)'}</b>`});
  for(const a of ACH.filter(a=>!!a.event===ev)){const done=S.ach[a.id];
   r.push({cls:'ach'+(done?' got':''),note:`${pic(a.id,'icon')}<div><b>${done?'★ ':''}${a.name}</b><br>${a.desc}${done?'':bar(a.goal)}</div>`})}
 }
 if(view==='Skins')for(const k of SKINS){
  const mine=has(k),type=k.type||'';
  if(type==='secret'&&!mine)continue;
  const q=STAGES.find(s=>s.skin===k.id);if(q&&!live(q)&&!mine)continue;
  if(type==='hidden'){r.push({note:'<b>???</b><br>Not released yet'});continue}
  r.push({cls:'skin '+type,on:S.skin===k.id,off:!mine,text:`${pic(skinImg(k),'small',1)}<span>${type?`<b>${type.toUpperCase()}</b><br>`:''}<b>${k.name}</b><br>${k.desc||''}<br>How to get: ${k.how||'???'}<br>${S.skin===k.id?'Wearing':mine?'Tap to wear':'Locked'}</span>`,go:()=>S.skin=k.id});
  if(q&&live(q))r.push({text:data('quest_'+k.id).done?'See finished quest':'Play quest',go:()=>go('quest_'+k.id)});
 }
 if(view==='Settings'){
  r.push({text:`Sound: ${S.sound?'on':'off'}`,go:()=>{S.sound=!S.sound;beep(660)}});
  r.push({text:`Volume: ${Math.round(S.volume*100)}%`,go:()=>{S.volume=S.volume>=1?.1:Math.min(1,S.volume+.3);beep(660)}});
  r.push({text:`Floating numbers: ${S.pops?'on':'off'}`,go:()=>S.pops=!S.pops});
  r.push({text:arm==='wipe'?'<b>Press again to delete everything</b>':'Delete save',go:()=>twice('wipe',()=>{S=copy();localStorage.removeItem('blokRoblox');if(typeof showSignOut==='function')showSignOut();save()})});
 }
 return r;
}
function drawTree(){
 const box=$('tree');box.hidden=view!=='Rebirth';
 if(box.hidden)return;
 if(!box.firstChild){
  const h=(Math.max(...TREE.map(u=>u.y))+1)*110;
  const lines=TREE.map(u=>{const p=TREE.find(q=>q.id===u.req);return p?`<path d="M${p.x*20+10} ${p.y*110+88}L${u.x*20+10} ${u.y*110}"/>`:''}).join('');
  box.innerHTML=`<div style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${lines}</svg></div>`;
  for(const u of TREE){
   const el=document.createElement('button');el.id='node_'+u.id;el.style.left=u.x*20+.5+'%';el.style.top=u.y*110+'px';
   el.onclick=()=>{S.tok-=u.cost;S.tree[u.id]=(S.tree[u.id]||0)+1;draw();save()};
   box.firstChild.append(el);
  }
 }
 for(const u of TREE){
  const el=$('node_'+u.id),n=S.tree[u.id]||0;
  const lock=u.req&&!S.tree[u.req]?'Locked':S.rebirths<(u.rebirths||0)?u.rebirths+' rebirths':'';
  set(el,`${pic(u.id,'icon')}<b>${u.name}</b><br>${fx(u.e)}<br>${n}/${u.max}<br>${n>=u.max?'Maxed':lock||u.cost+' tokens'}`);
  el.disabled=n>=u.max||!!lock||S.tok<u.cost;el.classList.toggle('on',n>0);
 }
}
function set(el,html){if(el.dataset.h!==html){el.innerHTML=html;el.dataset.h=html}}

function draw(){
 const t=stats();
 for(const x of STAGES)if(live(x)&&!data(x.id).done&&met(x.goal,data(x.id))){data(x.id).done=true;toast(x.name+' complete!')}
 for(const a of ACH)if(!S.ach[a.id]&&met(a.goal)){S.ach[a.id]=true;toast('Achievement: '+a.name)}
 SKINS.forEach(has);
 if(t.gain>0)S.seen=true;
 const x=stage(),skin=SKINS.find(k=>k.id===S.skin&&has(k));
 const place=x?x.id:'main',main=x?x.currency:'bloks',p=x?data(x.id):S;
 document.body.style.background=(x&&x.bg)||'';document.body.style.color=(x&&x.text)||'';
 const days=x&&x.ends?Math.ceil((new Date(x.ends+'T23:59:59')-Date.now())/864e5):0;
 set($('count'),(days?`<small>Ends ${x.ends} (${days} day${days>1?'s':''} left)</small><br>`:'')+`${icon(main)} ${fmt(x?p.c:p.b)} ${money(main).name}`+(x||view==='Upgrades'?Object.keys(extras(place)):[]).map(id=>`<small><br>${icon(id)} ${fmt((p.m||{})[id]||0)} ${money(id).name}</small>`).join(''));
 if(x){const q=stageStats(x);$('info').textContent=`${fmt(q.click)} per click, ${fmt(q.auto)}/s`}
 else $('info').textContent=`${fmt(t.perClick)} per click, ${fmt(t.perSec)}/s`+(view==='Rebirth'?`, ${fmt(S.tok)} tokens, ${S.rebirths} rebirths`:'')+(combo>1?`, combo x${fmt(1+Math.min(combo,50)*.02)}`:'')+(S.seen||S.rebirths?'':`. Rebirth unlocks at ${fmt(t.need)} bloks`);
 $('count').hidden=$('info').hidden=!x&&view!=='Upgrades'&&view!=='Rebirth';
 set($('blok'),pic(x?x.image||x.id:skinImg(skin||SKINS[0]),'big',1));
 const list=x?x.upgrades:UPGRADES,levels=x?data(x.id).up:S.up;
 set($('yard'),list.filter(u=>levels[u.id]).map(u=>`<span>${pic(u.id,'icon')||u.name} x${levels[u.id]}</span>`).join(''));
 for(const b of $('tabs').children){
  b.classList.toggle('on',b.value===view);
  if(b.value==='Rebirth')b.hidden=!(S.seen||S.rebirths);
  if(b.value==='Modifiers')b.hidden=!S.tree.mods;
 }
 $('tabs').hidden=!!(x&&!x.isEvent); // quests are their own game
 drawTree();
 current=rows();
 const box=$('list'),shape=view+current.map(r=>r.go?'b':'p').join('');
 if(shown!==shape){
  shown=shape;box.innerHTML='';
  current.forEach((r,i)=>{const el=document.createElement(r.go?'button':'p');if(r.go)el.onclick=()=>{current[i].go();draw();save()};box.append(el)});
 }
 current.forEach((r,i)=>{const el=box.children[i];el.className=r.cls||'';el.classList.toggle('on',!!r.on);el.disabled=!!r.off;set(el,r.note||r.text)});
}
function save(){try{localStorage.setItem('blok',JSON.stringify(S))}catch(e){}}
function pop(e,text){
 if(!S.pops)return;
 const d=document.createElement('div');d.className='pop';d.textContent=text;
 d.style.left=(e.clientX||innerWidth/2)+'px';d.style.top=(e.clientY||200)+'px';
 document.body.append(d);setTimeout(()=>d.remove(),700);
}
$('blok').onclick=e=>{
 const x=stage();beep(x?440:330,.04);
 combo=Date.now()-lastClick<600?combo+1:0;lastClick=Date.now();
 if(x||S.started){const p=x?data(x.id):S,o=extras(x?x.id:'main');for(const id in o)if(o[id].click)give(p,id,o[id].click)}
 if(x){const n=stageStats(x).click;gain(data(x.id),n);pop(e,'+'+fmt(n))}
 else if(S.started){const t=stats(),n=t.perClick*(1+Math.min(combo,50)*.02)*(Math.random()<t.crit?10:1);S.clicks++;earn(n);pop(e,'+'+fmt(n))}
 draw();
};
function secretPopup(q){
 const d=document.createElement('dialog');
 d.innerHTML=`<h2>${q.title}</h2><input aria-label="Answer" autocomplete="off"><p></p><button>Enter</button> <button>Close</button>`;
 document.body.append(d);
 const [ok,close]=d.querySelectorAll('button'),input=d.querySelector('input'),msg=d.querySelector('p');
 ok.onclick=()=>{
  if(input.value.trim().replaceAll('…','...')!==q.answer){msg.textContent='Nothing happens.';return}
  S.secrets[q.id]=true;draw();save();msg.textContent='Secret solved.';
 };
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok.click()}};
 close.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();
}
for(const q of SECRETS){
 const b=document.createElement('button');b.className='secret';b.tabIndex=-1;
 b.style.left=q.x||'0px';b.style.bottom=q.y||'0px';b.onclick=()=>secretPopup(q);document.body.append(b);
}
for(const [value,name] of [...['Upgrades','Rebirth','Modifiers','Achievements','Skins'].map(n=>[n,n]),...EVENTS.filter(live).map(e=>[e.id,e.name]),['Settings','Settings']]){
 const b=document.createElement('button');b.value=value;b.textContent=name;b.onclick=()=>{go(value);draw()};$('tabs').append(b);
}
let last=Date.now();
setInterval(()=>{
 if(IMG.blok===null)return;
 const now=Date.now(),dt=(now-last)/1000;last=now;
 if(now-lastClick>600)combo=0;
 if(S.started)earn(stats().perSec*dt);
 for(const x of STAGES.filter(live))gain(data(x.id),stageStats(x).auto*dt);
 for(const place of ['main',...STAGES.filter(live).map(x=>x.id)]){if(place==='main'&&!S.started)continue;const o=extras(place);for(const id in o)give(place==='main'?S:data(place),id,o[id].auto*dt)}
 draw();
},100);
setInterval(save,3000);
// golden blok: appears now and then, worth a minute of income (images/golden.png)
function golden(){
 setTimeout(golden,60000+Math.random()*60000);
 if(!IMG.golden||view!=='Upgrades'||!S.started)return; // off until images/golden.png exists
 const b=document.createElement('button');b.className='golden';b.innerHTML=pic('golden','icon')||'★';
 b.style.left=10+Math.random()*75+'vw';b.style.top=15+Math.random()*60+'vh';
 b.onclick=()=>{const t=stats(),n=Math.max(t.perSec*60,t.perClick*25);earn(n);toast('Golden blok! +'+fmt(n));b.remove()};
 document.body.append(b);setTimeout(()=>b.remove(),8000);
}
setTimeout(golden,45000);
// load every picture first, so no placeholders flash
const NAMES=['blok','golden',...[...UPGRADES,...STAGES.flatMap(x=>x.upgrades),...TREE,...ACH,...MONEY].map(x=>x.id),...STAGES.map(x=>x.image||x.id),...SKINS.flatMap(k=>[k.id,'skin_'+k.id,k.skinImage||k.image].filter(Boolean))];
Promise.all([...new Set(NAMES)].map(load)).then(draw);
