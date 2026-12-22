'use strict';

const {
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
  createRandom,
  play
} = require('./src/game');

const players = [
  new Warrior(0, 'Рагнар'),
  new Archer(2, 'Эйра'),
  new Mage(4, 'Мирон'),
  new Dwarf(6, 'Бран'),
  new Crossbowman(8, 'Сова'),
  new Demiurge(10, 'Селена')
];

const random = createRandom(42);
players.forEach((player) => {
  player.random = random;
});

play(players);
