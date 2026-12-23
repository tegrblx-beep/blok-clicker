/* YOUR CONTENT. Pictures go in images/ and are named after the id.
   GOALS (same everywhere): {currency:500}  {buy:'id',times:5}  {clicks:100}
   {rebirths:3}  {event:'christmas'}  {secret:'noface'}
   Add bar:false to a goal to hide its bar. */

// max = buy limit (default 10), grow = price growth (default 1.5)
const UPGRADES=[
 {id:'finger',name:'Stronger finger',cost:15,e:{click:1}},
 {id:'mini',name:'Mini blok helper',cost:50,grow:1.15,max:100,e:{auto:1}},
 {id:'glove',name:'Blok glove',cost:500,grow:1.8,e:{click:8}},
 {id:'factory',name:'Blok factory',cost:700,grow:1.17,max:100,e:{auto:12}},
 {id:'lucky',name:'Lucky face',cost:1500,grow:2,e:{crit:.03}},
 {id:'mine',name:'Blok mine',cost:8000,grow:1.18,max:100,e:{auto:100}},
 {id:'smile',name:'Bigger smile',cost:20000,max:1,e:{clickMul:1}},
 {id:'city',name:'Blok city',cost:100000,grow:1.2,max:100,e:{auto:900}},
 {id:'gold',name:'Golden outline',cost:500000,grow:4,max:5,e:{all:.25}},
 {id:'planet',name:'Blok planet',cost:2000000,grow:1.22,max:100,e:{auto:8000}},
];
// x = column 0-4, y = row, req = parent id
const TREE=[
 {id:'root',x:2,y:0,name:'Reborn blok',cost:1,e:{all:.5}},
 {id:'tap',x:0,y:1,name:'Heavy taps',cost:2,max:10,req:'root',e:{clickMul:.3}},
 {id:'idle',x:1.5,y:1,name:'Busy helpers',cost:2,max:10,req:'root',e:{autoMul:.3}},
 {id:'crit',x:0,y:2,name:'Sharp eyes',cost:5,max:5,req:'tap',e:{crit:.04}},
 {id:'sale',x:1,y:2,name:'Blok discount',cost:6,max:5,req:'idle',e:{cheap:.05}},
 {id:'hands',x:2,y:2,name:'Ghost hands',cost:8,max:5,req:'idle',e:{auto:50}},
 {id:'hunter',x:4,y:1,name:'Token hunter',cost:10,max:10,req:'root',e:{tokenMul:.2}},
 {id:'titan',x:0,y:3,name:'Titan fist',cost:25,req:'crit',e:{clickMul:3}},
 {id:'empire',x:1,y:3,name:'Blok empire',cost:30,req:'sale',e:{autoMul:2}},
 {id:'crown',x:4,y:2,name:'Blok crown',cost:100,req:'hunter',e:{all:2,tokenMul:.5}},
 {id:'mods',x:3,y:1,name:'Modifiers',cost:3,req:'root',rebirths:3,e:{}},
];
const MODS=[
 {id:'pricey',name:'Inflation',desc:'Prices x2',bonus:.5,hard:{cost:2}},
 {id:'weak',name:'Sore finger',desc:'Clicks x0.25',bonus:.4,hard:{click:.25}},
 {id:'lazy',name:'Sleepy helpers',desc:'Idle income x0.4',bonus:.6,hard:{auto:.4}},
 {id:'wall',name:'Tall wall',desc:'Rebirth goal x10',bonus:1,hard:{need:10}},
 {id:'nightmare',name:'Nightmare blok',desc:'Prices x5, income halved',bonus:2,hard:{cost:5,click:.5,auto:.5}},
];
// Events are in events.js, quests in quests.js, currencies in money.js
const EVENTS=[];
// type: 'secret' 'hidden' 'exclusive' 'unobtainable' (or none)
// unlock: a goal.   quest: a mini game that gives the skin
const SKINS=[
 {id:'normal',name:'Regular Blok',desc:'Just a happy little blok.',how:'Yours from the start'},
 {id:'rocketlauncher',name:'Rocket Launcher Blok',desc:'Kabam!',how:'Complete "The Edge" Badge from Doomspire Brickbattles in Roblox',unlock:{secret:'rb_2124450213'}},
];
// x = from left, y = from bottom
const SECRETS=[
 {id:'noface',title:'NO FACE',answer:'...'},
];
const ACH=[
 {id:'a1',name:'First blok',desc:'Click once',goal:{clicks:1}},
 {id:'a2',name:'Clicky',desc:'Click 500 times',goal:{clicks:500}},
 {id:'a3',name:'Stack',desc:'Earn 10,000 bloks',goal:{currency:10000}},
 {id:'a4',name:'Millionaire',desc:'Earn 1M bloks',goal:{currency:1000000}},
 {id:'a5',name:'Again!',desc:'Rebirth once',goal:{rebirths:1}},
 {id:'a6',name:'Loop master',desc:'Rebirth 10 times',goal:{rebirths:10}},
 {id:'a7',name:'Daredevil',desc:'Rebirth with 3 modifiers',goal:{mods:3}},
 {id:'a8',name:'...',desc:'Solve a secret',goal:{secret:'noface'}},
 {id:'x2',event:true,name:'Elf squad',desc:'Own 10 elf bloks',goal:{buy:'elf',times:10}},
 {id:'x3',event:true,name:'Saved Christmas',desc:'Complete the event',goal:{event:'christmas'}},
];
