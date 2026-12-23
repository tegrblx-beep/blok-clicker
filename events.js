// EVENTS. Each event = one addEvent + some addUpgrade lines.

addEvent({
  id: 'christmas',
  name: 'Christmas',
  money: 'candy',
  winWith: {currency: 5000},
  prize: {all: 1, tokenMul: 0.25},
  ends: '2027-01-05',      // last day (year-month-day). Remove for no end
  eventType: 'live',       // 'deleted' hides it but keeps saves
  image: 'christmas',      // images/christmas.png
  bg: '#14532d',           // background color
  text: '#ffffff',         // text color
});
addUpgrade('christmas', {id:'cane',   name:'Candy cane',   cost:10,   perClick:1});
addUpgrade('christmas', {id:'elf',    name:'Elf blok',     cost:30,   perSecond:1, max:25});
addUpgrade('christmas', {id:'deer',   name:'Reindeer',     cost:300,  perSecond:8});
addUpgrade('christmas', {id:'sleigh', name:'Santa sleigh', cost:1500, perClick:25, max:1});

// NEW EVENT: copy the lines below, paste under them, remove the // marks
// addEvent({
//   id: 'halloween',
//   name: 'Halloween',
//   money: 'pumpkins',
//   winWith: {currency: 500},
//   prize: {all: 0.5},
// });
// addUpgrade('halloween', {id:'bag', name:'Candy bag', cost:10, perClick:1});
