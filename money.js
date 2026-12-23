// CURRENCIES. Picture: images/<id>.png. If there is none, the symbol shows.
addMoney({id:'bloks',  name:'bloks',       symbol:'■'});
addMoney({id:'candy',  name:'candy canes', symbol:'🍬'});
addMoney({id:'redbit', name:'red bits',    symbol:'🔴'});

// An extra currency on the main screen: +0.1 per click
addMoney({id:'gems', name:'gems', symbol:'💎', where:'main', click:0.1});

// Spend gems, or make more of them
addUpgrade('main',{id:'gemdrill', name:'Gem drill',  cost:5,  pay:'gems', makes:'gems', perSecond:0.1});
addUpgrade('main',{id:'gemglove', name:'Gem glove',  cost:20, pay:'gems', perClick:25});
