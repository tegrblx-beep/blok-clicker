// Helpers that make the other files short. No need to edit.
const MONEY=[];
const addMoney=m=>MONEY.push(m);
function addEvent(o){EVENTS.push({...o,name:o.name,currency:o.money,goal:o.winWith,reward:o.prize||{},upgrades:[]})}
function addQuest(o){SKINS.push({id:o.id,name:o.name,desc:o.desc,how:o.how,skinImage:o.skinImage,quest:{image:o.image,bg:o.bg,text:o.text,eventType:o.eventType,ends:o.ends,currency:o.money,goal:o.winWith,upgrades:[]}})}
// where: 'main', an event id, or a quest id
function addUpgrade(where,u){
 const e={...u.e};if(u.perClick)e.click=u.perClick;if(u.perSecond)e.auto=u.perSecond;
 const skin=SKINS.find(k=>k.id===where&&k.quest),event=EVENTS.find(x=>x.id===where);
 const list=where==='main'?UPGRADES:event?event.upgrades:skin&&skin.quest.upgrades;
 if(list)list.push({...u,e});else console.error('No place called '+where);
}
