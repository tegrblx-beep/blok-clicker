// QUESTS. Each quest gives a skin. The id names the skin and its pictures.

addQuest({
  id: 'red',
  name: 'Red blok',
  desc: 'Very red. Very proud.',
  how: 'Finish the Red quest',
  money: 'redbit',
  winWith: {buy: 'redcrown'},
  image: 'quest_red',  // clicker picture
  bg: '#5c1010',
  text: '#ffffff',
  eventType: 'live',   // 'deleted' hides it
});
addUpgrade('red', {id:'redhand',   name:'Red hand',   cost:10,   perClick:1});
addUpgrade('red', {id:'redhelper', name:'Red helper', cost:40,   perSecond:1, max:25});
addUpgrade('red', {id:'redforge',  name:'Red forge',  cost:300,  perSecond:6});
addUpgrade('red', {id:'redcrown',  name:'Red crown',  cost:5000, max:1});
