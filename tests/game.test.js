'use strict';

const {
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
} = require('../src/game');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

function fixLuck(player, luck) {
  player.getLuck = () => luck;
  return player;
}

function checkWeapon(Type, Parent, name, attack, durability, range) {
  test(name + ' — свойства и наследование', () => {
    const weapon = new Type();
    expect(weapon).toBeInstanceOf(Parent);
    expect(weapon).toMatchObject({
      name,
      attack,
      range,
      durability,
      initDurability: durability
    });
  });
}

checkWeapon(Arm, Weapon, 'Рука', 1, Infinity, 1);
checkWeapon(Knife, Weapon, 'Нож', 5, 300, 1);
checkWeapon(Sword, Weapon, 'Меч', 25, 500, 1);
checkWeapon(Bow, Weapon, 'Лук', 10, 200, 3);
checkWeapon(Staff, Weapon, 'Посох', 8, 300, 2);
checkWeapon(Axe, Sword, 'Секира', 27, 800, 1);
checkWeapon(LongBow, Bow, 'Длинный лук', 15, 200, 4);
checkWeapon(StormStaff, Staff, 'Посох Бури', 10, 300, 3);

test('Ровно 30% прочности дают полный урон, ниже порога — половину', () => {
  const weapon = new Weapon('Старый меч', 20, 10, 1);
  weapon.takeDamage(7);
  expect(weapon.getDamage()).toBe(20);
  weapon.takeDamage(1);
  expect(weapon.getDamage()).toBe(10);

  weapon.takeDamage(50);
  expect(weapon.durability).toBe(0);
  expect(weapon.getDamage()).toBe(0);
  expect(weapon.isBroken()).toBe(true);
});

test('Порог секиры зависит от 800, а не от 500', () => {
  const axe = new Axe();
  axe.takeDamage(561);
  expect(axe.getDamage()).toBe(13.5);
});

test('Рука не теряет прочность', () => {
  const arm = new Arm();
  arm.takeDamage(10000);
  expect(arm.durability).toBe(Infinity);
  expect(arm.getDamage()).toBe(1);
});

function checkPlayer(Type, Parent, description, Gear, life, magic, speed, attack, agility, luck) {
  test(description + ' — начальные характеристики', () => {
    const player = new Type(3, 'Рин');
    expect(player).toBeInstanceOf(Parent);
    expect(player.name).toBe('Рин');
    expect(player.position).toBe(3);
    expect(player.weapon).toBeInstanceOf(Gear);

    expect(player).toMatchObject({
      life,
      magic,
      speed,
      attack,
      agility,
      luck,
      description
    });
  });
}

checkPlayer(Player, Player, 'Игрок', Arm, 100, 20, 1, 10, 5, 10);
checkPlayer(Warrior, Player, 'Воин', Sword, 120, 20, 2, 10, 5, 10);
checkPlayer(Mage, Player, 'Маг', Staff, 70, 100, 1, 5, 8, 10);
checkPlayer(Archer, Player, 'Лучник', Bow, 80, 35, 1, 5, 10, 10);
checkPlayer(Dwarf, Warrior, 'Гном', Axe, 130, 20, 2, 15, 5, 20);
checkPlayer(Demiurge, Mage, 'Демиург', StormStaff, 80, 120, 1, 6, 8, 12);
checkPlayer(Crossbowman, Archer, 'Арбалетчик', LongBow, 85, 35, 1, 8, 20, 15);

test('Удача учитывает случайное число и свойство героя', () => {
  const player = new Player(0, 'Рин');
  jest.spyOn(Math, 'random').mockReturnValue(0.75);
  expect(player.getLuck()).toBeCloseTo(0.85);
});

test('Урон игрока снижается с расстоянием и ограничен дальностью', () => {
  const player = fixLuck(new Player(1, 'Рин'), 0.5);
  player.weapon = new Staff();
  expect(player.getDamage(2)).toBe(4.5);
  expect(player.getDamage(3)).toBe(0);
  expect(player.getDamage(0)).toBe(0);
});

test('Урон лучника растёт до предельной дальности', () => {
  const archer = fixLuck(new Archer(1, 'Стрела'), 1);
  expect(archer.getDamage(1)).toBe(5);
  expect(archer.getDamage(3)).toBe(15);
  expect(archer.getDamage(4)).toBe(0);
});

test('Жизнь не падает ниже нуля, отрицательный урон не лечит', () => {
  const player = new Player(0, 'Рин');
  player.takeDamage(-5);
  expect(player.life).toBe(100);
  player.takeDamage(150);
  expect(player.life).toBe(0);
  expect(player.isDead()).toBe(true);
});

test('Воин расходует ману только ниже половины здоровья при удаче выше 0,8', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 1);
  hero.takeDamage(60);
  hero.takeDamage(5);
  expect(hero.life).toBe(55);
  fixLuck(hero, 0.8);
  hero.takeDamage(5);
  expect(hero.life).toBe(50);

  fixLuck(hero, 0.81);
  hero.takeDamage(23);
  expect(hero.magic).toBe(0);
  expect(hero.life).toBe(47);
  hero.takeDamage(100);
  hero.takeDamage(5);
  expect(hero.life).toBe(0);
});

test('Маг доходит до 40 маны и пропускает последний удар из примера', () => {
  const mage = new Mage(10, 'Искра');
  const attacks = [
    50,
    20,
    10,
    20,
    20
  ];

  for (const damage of attacks) {
    mage.takeDamage(damage);
  }

  expect(mage.life).toBe(10);
  expect(mage.magic).toBe(40);
  mage.takeDamage(10);
  mage.takeDamage(5);
  expect(mage.isDead()).toBe(true);
  expect(mage.magic).toBe(40);
});

test('Демиург использует порог 60 маны и строгое условие удачи', () => {
  const mage = fixLuck(new Demiurge(0, 'Соль'), 0.6);
  mage.magic = 60;
  mage.takeDamage(20);
  expect(mage.life).toBe(60);
  expect(mage.getDamage(1)).toBeCloseTo(9.6);

  fixLuck(mage, 0.75);
  expect(mage.getDamage(1)).toBe(18);
  mage.magic = 0;
  expect(mage.getDamage(1)).toBe(12);
});

test('Гном учитывает шестое и двенадцатое попадания и порог удачи', () => {
  const dwarf = fixLuck(new Dwarf(0, 'Рун'), 0.51);

  for (let i = 0; i < 12; i += 1) {
    dwarf.takeDamage(2);
  }

  expect(dwarf.life).toBe(108);
  fixLuck(dwarf, 0.5);
  for (let i = 0; i < 6; i += 1) {
    dwarf.takeDamage(2);
  }

  dwarf.takeDamage(0);
  expect(dwarf.life).toBe(96);
  expect(dwarf.hits).toBe(18);
});

test('Гном защищается маной ниже 65 здоровья', () => {
  const dwarf = fixLuck(new Dwarf(0, 'Рун'), 1);
  dwarf.takeDamage(67);
  dwarf.takeDamage(8);
  expect(dwarf.life).toBe(63);
  expect(dwarf.magic).toBe(12);
});

test('Движение в обе стороны ограничено скоростью', () => {
  const hero = new Warrior(6, 'Рин');
  hero.moveLeft(5);
  expect(hero.position).toBe(4);
  hero.moveRight(2);
  hero.move(1);
  expect(hero.position).toBe(7);
  hero.move(-10);
  expect(hero.position).toBe(5);
});

test('Точное равенство порогам не даёт блок и уклонение', () => {
  const player = fixLuck(new Player(0, 'Рин'), 0.9);
  expect(player.isAttackBlocked()).toBe(false);
  fixLuck(player, 0.92);
  expect(player.dodged()).toBe(false);
});

test('Блок обрабатывается раньше уклонения и повреждает оружие', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 1);
  hero.dodged = jest.fn();
  hero.takeAttack(10);
  expect(hero.weapon.durability).toBe(490);
  expect(hero.life).toBe(120);
  expect(hero.dodged).not.toHaveBeenCalled();
});

test('Уклонение сохраняет и жизнь, и прочность', () => {
  const hero = fixLuck(new Crossbowman(0, 'Рин'), 0.8);
  hero.takeAttack(10);
  expect(hero.weapon.durability).toBe(200);
  expect(hero.life).toBe(85);
});

test('После поломки защита меняет основное оружие на нож, потом на руку', () => {
  const hero = fixLuck(new Mage(0, 'Лис'), 1);
  hero.takeAttack(300);
  expect(hero.weapon).toBeInstanceOf(Knife);
  hero.takeAttack(300);
  expect(hero.weapon).toBeInstanceOf(Arm);
  hero.takeAttack(50);
  expect(hero.weapon.durability).toBe(Infinity);
});

test('Недоступная цель не вызывает износа и не получает урон', () => {
  const hero = new Warrior(0, 'Рин');
  const enemy = new Archer(2, 'Лис');
  hero.tryAttack(enemy);
  expect(hero.weapon.durability).toBe(500);
  expect(enemy.life).toBe(80);
});

test('Износ рассчитывается до урона, затем сломанное оружие заменяется', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 1);
  const enemy = fixLuck(new Archer(1, 'Лис'), 0.2);
  hero.weapon.durability = 10;
  hero.tryAttack(enemy);
  expect(enemy.life).toBe(70);
  expect(hero.weapon).toBeInstanceOf(Knife);
});

test('Столкновение даёт один двойной удар и отбрасывание вправо', () => {
  const hero = fixLuck(new Warrior(1, 'Рин'), 1);
  const enemy = fixLuck(new Archer(1, 'Лис'), 0.2);
  const hit = jest.spyOn(enemy, 'takeAttack');
  hero.tryAttack(enemy);
  expect(hit).toHaveBeenCalledTimes(1);
  expect(hit).toHaveBeenCalledWith(70);
  expect(enemy.position).toBe(2);
  expect(enemy.life).toBe(10);
  expect(hero.weapon.durability).toBe(490);
});

test('Ход выбирает живого слабейшего соперника, движется и бьёт', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 1);
  const rival = fixLuck(new Archer(3, 'Лис'), 0.1);
  const dead = new Mage(2, 'Ива');
  dead.life = 0;
  hero.life = 1;

  const target = hero.turn([
    hero,
    dead,
    new Dwarf(1, 'Рун'),
    rival
  ]);
  expect(target).toBe(rival);
  expect(hero.position).toBe(2);
  expect(rival.life).toBe(45);
});

test('Без цели, против себя или после поражения удар невозможен', () => {
  const hero = new Warrior(0, 'Рин');
  const enemy = new Player(1, 'Ива');
  enemy.life = 0;
  expect(hero.turn([hero, enemy])).toBeNull();
  expect(enemy.turn([hero])).toBeNull();
  hero.tryAttack(hero);
  hero.tryAttack(enemy);
  enemy.takeAttack(100);
  expect(hero.weapon.durability).toBe(500);
});

test('Выбывший в середине раунда не получает ход', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 1);
  const enemy = fixLuck(new Archer(1, 'Лис'), 0);
  const mage = fixLuck(new Mage(3, 'Ива'), 0.1);
  enemy.life = 1;
  const turns = runBattle([
    hero,
    enemy,
    mage
  ]);

  expect(turns.next().value.actor).toBe(hero);
  expect(turns.next().value.actor).toBe(mage);
  expect(mage.magic).toBe(100);
});

test('Битва определяет победителя, не меняя состав исходного массива', () => {
  const hero = fixLuck(new Warrior(0, 'Рин'), 0.7);
  const mage = fixLuck(new Mage(1, 'Ива'), 0.2);
  const party = [hero, mage];
  expect(play(party)).toBe(hero);
  expect(mage.isDead()).toBe(true);
  expect(party).toHaveLength(2);
  expect(play(party)).toBe(hero);
  expect(play([])).toBeNull();
});

test('Непрерывные блоки завершаются ничьей по лимиту', () => {
  const first = fixLuck(new Player(0, 'Ива'), 1);
  const second = fixLuck(new Player(1, 'Рин'), 1);
  const turns = runBattle([first, second], 1);
  expect(turns.next().value.round).toBe(1);
  expect(turns.next().value.round).toBe(1);
  expect(turns.next().value).toBeNull();
});

test('Один и тот же номер боя воспроизводит весь журнал', () => {
  function collectLog(seed) {
    const random = createRandom(seed);
    const lines = [];
    const players = [
      new Dwarf(0, 'Рун'),
      new Demiurge(4, 'Ива'),
      new Crossbowman(8, 'Сова')
    ];

    for (const player of players) {
      player.random = random;
      player.log = (line) => lines.push(line);
    }

    expect(play(players)).toBeInstanceOf(Player);
    return lines;
  }

  expect(collectLog(42)).toEqual(collectLog(42));
  expect(collectLog(42)).not.toEqual(collectLog(43));
});

test('Во всех 36 парах классов остаётся ровно один победитель', () => {
  const classes = [
    Warrior,
    Archer,
    Mage,
    Dwarf,
    Crossbowman,
    Demiurge
  ];

  for (const First of classes) {
    for (const Second of classes) {
      const random = createRandom(42);
      const first = new First(0, 'Лис');
      const second = new Second(10, 'Ива');
      first.random = random;
      second.random = random;

      const party = [first, second];
      const winner = play(party);
      expect(winner).toBeInstanceOf(Player);
      expect(party.filter((player) => !player.isDead())).toEqual([winner]);
    }
  }
});
