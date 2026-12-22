'use strict';

const roles = [
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
];

const names = [
  'Рагнар',
  'Эйра',
  'Мирон',
  'Бран',
  'Сова',
  'Селена'
];

const colors = [
  '#fc735e',
  '#55d5a0',
  '#ac92ff',
  '#fca64c',
  '#82baff',
  '#ff8ac1'
];

function findElement(id) {
  return document.getElementById(id);
}

const choices = roles.slice();
const startButton = findElement('start');
const countField = findElement('count');
const seedField = findElement('seed');
const historyList = findElement('history');
const rateButtons = document.querySelectorAll('[data-rate]');

let players = [];
let views = [];
let messages = [];
let turns = 0;
let battle;
let timer = null;
let speed = 1;
let finished = false;

function createSelector(card, index) {
  const select = card.querySelector('select');
  select.setAttribute('aria-label', 'Класс бойца ' + names[index]);

  roles.forEach((Type) => {
    const label = new Type(0, '').description;
    select.add(new Option(label, Type.name));
  });

  select.value = choices[index].name;
  select.addEventListener('change', () => {
    choices[index] = roles.find((Type) => Type.name === select.value);
    resetBattle();
    views[index].select.focus();
  });

  return select;
}

function createView(player, index) {
  const template = findElement('card');
  const card = template.content.firstElementChild.cloneNode(true);
  const unit = document.createElement('div');
  const label = document.createElement('span');
  const image = new Image();
  const tint = colors[roles.indexOf(choices[index])];

  unit.className = 'unit';
  unit.style.setProperty('--tint', tint);
  image.src = 'web/art/' + choices[index].name + '.png';
  image.alt = '';
  label.textContent = player.name;
  unit.append(image, label);
  findElement('fighters').append(unit);

  card.querySelector('img').src = image.src;
  card.querySelector('strong').textContent = player.name;
  card.style.setProperty('--tint', tint);
  findElement('cards').append(card);

  return {
    unit,
    card,
    select: createSelector(card, index),
    life: player.life,
    lastLife: player.life,
    magic: player.magic
  };
}

function renderBar(card, selector, value, maximum) {
  const bar = card.querySelector(selector);
  bar.querySelector('b').style.width = (100 * value / maximum) + '%';
  bar.querySelector('output').textContent = formatValue(value) + ' / ' + maximum;
}

function renderCard(player, view) {
  const card = view.card;
  const weapon = player.weapon;
  const position = 'Клетка ' + player.position;
  card.querySelector('small').textContent = player.isDead() ? 'Выбыл' : position;

  renderBar(card, '.health', player.life, view.life);
  renderBar(card, '.mana', player.magic, view.magic);
  card.querySelector('.gear span').textContent = weapon.name;
  const condition = formatValue(weapon.durability) + ' / ' + weapon.initDurability;
  card.querySelector('.gear output').textContent = weapon instanceof Arm ? '∞' : condition;
}

// Позиции в движке точные. На экране раздвигаем близких бойцов, чтобы видеть каждого.
function arrangePlayers() {
  const alive = players.filter((player) => !player.isDead());
  alive.sort((first, second) => first.position - second.position);
  const left = Math.min(0, alive[0].position);
  const right = Math.max(10, alive[alive.length - 1].position);
  const gap = Math.min(17, 80 / Math.max(1, alive.length - 1));
  let previous = -100;

  alive.forEach((player, index) => {
    const unit = views[players.indexOf(player)].unit;
    const ideal = 10 + 80 * (player.position - left) / (right - left);
    const maximum = 90 - (alive.length - 1 - index) * gap;
    const center = Math.min(maximum, Math.max(previous + gap, ideal));
    unit.style.left = center + '%';
    unit.style.setProperty('--side', center > 50 ? -1 : 1);
    previous = center;
  });
}

function renderBattle(step = {}) {
  findElement('turn').textContent = 'Ход ' + turns;
  findElement('round').textContent = 'Раунд ' + (step.round || 0);

  players.forEach((player, index) => {
    const view = views[index];
    view.select.disabled = turns > 0;
    view.unit.classList.toggle('hit', player.life < view.lastLife);
    view.lastLife = player.life;

    for (const item of [view.card, view.unit]) {
      item.classList.toggle('active', step.actor === player);
      item.classList.toggle('dead', player.isDead());
    }

    renderCard(player, view);
  });

  arrangePlayers();
  countField.disabled = turns > 0;
  seedField.disabled = turns > 0;
  findElement('shuffle').disabled = turns > 0;
  findElement('download').disabled = turns === 0;
  findElement('hint').hidden = turns > 0;
}

function pause() {
  clearInterval(timer);
  timer = null;
  startButton.textContent = turns === 0 ? 'Начать бой' : 'Продолжить';
  startButton.classList.remove('playing');
}

function resetBattle() {
  turns = 0;
  finished = false;
  pause();
  findElement('next').disabled = false;
  findElement('victory').hidden = true;
  historyList.replaceChildren();
  findElement('fighters').replaceChildren();
  findElement('cards').replaceChildren();

  const count = Number(countField.value);
  const random = createRandom(Number(seedField.value));
  findElement('cards').classList.toggle('even', count === 2 || count === 4);

  players = choices.slice(0, count).map((Type, index) => {
    const position = Math.round(index * 10 / (count - 1));
    const player = new Type(position, names[index]);
    player.random = random;
    player.log = (message) => messages.push(message);
    return player;
  });

  views = players.map(createView);
  battle = runBattle(players);
  renderBattle();
}

function addEntry() {
  const item = document.createElement('li');
  const heading = document.createElement('b');
  const body = document.createElement('span');
  heading.textContent = 'Ход ' + turns;
  body.textContent = messages.join(' ');
  item.append(heading, body);
  historyList.prepend(item);
  historyList.scrollTop = 0;
}

function finishBattle(winner) {
  pause();
  finished = true;
  const title = winner ? 'Победитель — ' + winner.name : 'Ничья';
  findElement('victory').textContent = title;
  findElement('victory').hidden = false;
  findElement('next').disabled = true;
  startButton.textContent = 'Повторить';
  messages.push(title + '.');
}

function advance() {
  messages = [];
  const result = battle.next();

  if (result.done) {
    finishBattle(result.value);
    historyList.firstChild.lastChild.textContent += ' ' + messages.join(' ');
    return;
  }

  turns += 1;
  renderBattle(result.value);
  if (result.value.winner) {
    finishBattle(result.value.winner);
  }

  addEntry();
}

function playAuto() {
  startButton.textContent = 'Пауза';
  startButton.classList.add('playing');
  timer = setInterval(advance, 1200 / speed);
}

function togglePlayback() {
  if (timer !== null) {
    pause();
    return;
  }

  if (finished) {
    resetBattle();
  }

  playAuto();
  advance();
}

function takeStep() {
  if (!finished) {
    pause();
    advance();
    if (!finished) {
      startButton.textContent = 'Продолжить';
    }
  }
}

function setSpeed(button) {
  speed = Number(button.dataset.rate);
  rateButtons.forEach((item) => {
    item.setAttribute('aria-pressed', String(item === button));
  });

  if (timer !== null) {
    pause();
    playAuto();
  }
}

function downloadLog() {
  const title = 'Арена заката. Бой № ' + seedField.value;
  const cast = players.map((player) => player.name + ' — ' + player.description);
  const entries = Array.from(historyList.children).reverse().map((row) => {
    return row.firstChild.textContent + '. ' + row.lastChild.textContent;
  });

  const text = [
    title,
    ...cast,
    '',
    ...entries
  ].join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  link.download = 'battle-' + seedField.value + '.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

startButton.addEventListener('click', togglePlayback);
findElement('next').addEventListener('click', takeStep);
findElement('reset').addEventListener('click', resetBattle);
findElement('download').addEventListener('click', downloadLog);
countField.addEventListener('change', resetBattle);
rateButtons.forEach((button) => button.addEventListener('click', () => setSpeed(button)));

seedField.addEventListener('change', () => {
  seedField.value = Math.min(999999, Math.max(0, Math.trunc(Number(seedField.value))));
  resetBattle();
});

findElement('shuffle').addEventListener('click', () => {
  const offset = 1 + Math.floor(Math.random() * 999999);
  seedField.value = (Number(seedField.value) + offset) % 1000000;
  resetBattle();
});

findElement('rules').addEventListener('click', () => {
  if (timer !== null) {
    pause();
  }

  findElement('help').showModal();
});

document.addEventListener('keydown', (event) => {
  if (findElement('help').open || event.target.matches('select, input')) {
    return;
  }

  if (event.code === 'Space' && event.target.matches('button')) {
    return;
  }

  if (event.code === 'Space' || event.code === 'ArrowRight') {
    event.preventDefault();
    if (event.code === 'Space') {
      togglePlayback();
    } else {
      takeStep();
    }
  }
});

resetBattle();
