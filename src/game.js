'use strict';

class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    if (damage > 0 && this.durability !== Infinity) {
      this.durability = Math.max(0, this.durability - damage);
    }
  }

  getDamage() {
    if (this.isBroken()) {
      return 0;
    }

    return this.durability >= this.initDurability * 0.3 ? this.attack : this.attack / 2;
  }

  isBroken() {
    return this.durability <= 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Sword extends Weapon {
  constructor(name = 'Меч', attack = 25, durability = 500) {
    super(name, attack, durability, 1);
  }
}

class Bow extends Weapon {
  constructor(name = 'Лук', attack = 10, range = 3) {
    super(name, attack, 200, range);
  }
}

class Staff extends Weapon {
  constructor(name = 'Посох', attack = 8, range = 2) {
    super(name, attack, 300, range);
  }
}

class LongBow extends Bow {
  constructor() {
    super('Длинный лук', 15, 4);
  }
}

class Axe extends Sword {
  constructor() {
    super('Секира', 27, 800);
  }
}

class StormStaff extends Staff {
  constructor() {
    super('Посох Бури', 10, 3);
  }
}

// Округление применяется только при выводе журнала.
function formatValue(value) {
  return Number(value.toFixed(2)).toLocaleString('ru-RU');
}

class Player {
  constructor(position, name) {
    this.position = position;
    this.name = name;
    this.description = 'Игрок';
    this.weapon = new Arm();

    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;

    this.random = () => Math.random();
    this.log = (message) => console.log(message);
  }

  getLuck() {
    return (this.random() * 100 + this.luck) / 100;
  }

  getDamage(distance, luck = this.getLuck()) {
    if (distance <= 0 || distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * luck / distance;
  }

  takeDamage(damage) {
    if (damage > 0) {
      this.life = Math.max(0, this.life - damage);
    }
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(this.speed, Math.abs(distance));
  }

  moveRight(distance) {
    this.position += Math.min(this.speed, Math.abs(distance));
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(-distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isDead() || !(damage > 0)) {
      return;
    }

    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.log(this.name + ' блокирует удар. Защита — ' + this.weapon.name + '.');
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      this.log(this.name + ' уклоняется.');
      return;
    }

    const health = this.life;
    const mana = this.magic;
    this.takeDamage(damage);
    this.log(this.name + ' теряет ' + formatValue(health - this.life) + ' здоровья.');

    if (mana > this.magic) {
      this.log(this.name + ' расходует ' + formatValue(mana - this.magic) + ' маны.');
    }

    if (this.isDead()) {
      this.log(this.name + ' выбывает.');
    }
  }

  checkWeapon() {
    if (this.weapon.isBroken()) {
      this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
      this.log(this.name + ' меняет оружие. Теперь в бою — ' + this.weapon.name + '.');
    }
  }

  tryAttack(enemy) {
    if (this.isDead() || enemy === this || enemy.isDead()) {
      return;
    }

    this.checkWeapon();
    const gap = Math.abs(this.position - enemy.position);
    if (gap > this.weapon.range) {
      this.log(this.name + ' пока не достаёт до цели.');
      return;
    }

    // При столкновении рассчитываем один удар с дистанции 1 и удваиваем его.
    this.weapon.takeDamage(10 * this.getLuck());
    const damage = this.getDamage(Math.max(1, gap));
    if (gap === 0) {
      enemy.moveRight(1);
      this.log('Столкновение! Двойной удар. ' + enemy.name + ' отступает вправо.');
    }

    enemy.takeAttack(gap === 0 ? damage * 2 : damage);
    this.checkWeapon();
  }

  chooseEnemy(players) {
    let target = null;

    for (const player of players) {
      if (player !== this && !player.isDead() && (!target || player.life < target.life)) {
        target = player;
      }
    }

    return target;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    if (this.isDead()) {
      return null;
    }

    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return null;
    }

    const start = this.position;
    this.moveToEnemy(enemy);
    this.log(this.name + ' → ' + enemy.name + '. Позиция ' + start + ' → ' + this.position + '.');
    this.tryAttack(enemy);
    return enemy;
  }
}

class Warrior extends Player {
  constructor(position, name, life = 120) {
    super(position, name);
    this.life = life;
    this.maxLife = life;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.isDead() || !(damage > 0)) {
      return;
    }

    if (this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbed = Math.min(this.magic, damage);
      this.magic -= absorbed;
      damage -= absorbed;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance <= 0 || distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name, magic = 100) {
    super(position, name);
    this.life = 70;
    this.magic = magic;
    this.maxMagic = magic;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.isDead() || !(damage > 0)) {
      return;
    }

    if (this.magic > this.maxMagic / 2) {
      this.magic -= 12;
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name, 130);
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hits = 0;
  }

  takeDamage(damage) {
    if (this.isDead() || !(damage > 0)) {
      return;
    }

    this.hits += 1;
    const reduced = this.hits % 6 === 0 && this.getLuck() > 0.5;
    super.takeDamage(reduced ? damage / 2 : damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name, 120);
    this.life = 80;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const luck = this.getLuck();
    const damage = super.getDamage(distance, luck);
    return this.magic > 0 && luck > 0.6 ? damage * 1.5 : damage;
  }
}

// Один вызов next() соответствует ходу одного живого участника.
function* runBattle(players, roundLimit = 10000) {
  let survivors = Array.from(new Set(players)).filter((player) => !player.isDead());
  let round = 0;

  while (survivors.length > 1 && round < roundLimit) {
    round += 1;

    for (const actor of survivors) {
      if (actor.isDead()) {
        continue;
      }

      const target = actor.turn(survivors);
      survivors = survivors.filter((player) => !player.isDead());
      const winner = survivors.length === 1 ? survivors[0] : null;
      yield {
        round,
        actor,
        target,
        winner
      };

      if (winner) {
        return winner;
      }
    }
  }

  return survivors.length === 1 ? survivors[0] : null;
}

function play(players) {
  const battle = runBattle(players);
  let step = battle.next();

  while (!step.done) {
    step = battle.next();
  }

  const winner = step.value;
  if (winner) {
    winner.log('Победитель — ' + winner.name + '.');
  }

  return winner;
}

// Один общий генератор на бой позволяет повторить последовательность бросков.
function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    Weapon,
    Arm,
    Knife,
    Sword,
    Bow,
    Staff,
    LongBow,
    Axe,
    StormStaff,
    Player,
    Warrior,
    Mage,
    Archer,
    Dwarf,
    Demiurge,
    Crossbowman,
    runBattle,
    play,
    createRandom
  };
}
