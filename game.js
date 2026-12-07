import { BEASTS, SUPPORTS } from './cards.js';

export const PLAYER_NAMES = ['朱方', '青方'];
export const MAX_TURNS = 24;
export const MAX_SPIRIT = 5;
export const MAX_SHIELD = 3;

const MAX_HAND = 8;
const INITIAL_HAND = 5;
const TEAM_SIZE = 3;
const ADVANTAGES = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
const beastsById = new Map(BEASTS.map((beast) => [beast.id, beast]));

export function hasAdvantage(attacker, defender) {
  return Object.hasOwn(ADVANTAGES, attacker) && ADVANTAGES[attacker] === defender;
}

function shuffle(cards, random) {
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
  }
  return cards;
}

function draw(player, count) {
  const available = Math.min(count, MAX_HAND - player.hand.length, player.deck.length);
  player.hand.push(...player.deck.splice(0, available));
  return available;
}

function activeBeast(player) {
  return player.beasts[player.active];
}

function createPlayer(ids, random) {
  if (!Array.isArray(ids) || ids.length !== TEAM_SIZE || new Set(ids).size !== TEAM_SIZE ||
      ids.some((id) => !beastsById.has(id))) {
    throw new RangeError('每方請選擇 3 張不同的神獸卡。');
  }

  const player = {
    beasts: ids.map((id) => {
      const beast = beastsById.get(id);
      return { ...beast, maxHp: beast.hp, shield: 0 };
    }),
    active: 0,
    hand: [],
    deck: shuffle([...SUPPORTS, ...SUPPORTS], random),
    spirit: 1,
    boost: 0,
  };
  draw(player, INITIAL_HAND);
  return player;
}

export function createGame(teams, random = Math.random) {
  if (!Array.isArray(teams) || teams.length !== PLAYER_NAMES.length) {
    throw new RangeError('需要兩方才能開始對決。');
  }

  const players = teams.map((ids) => createPlayer(ids, random));
  return {
    players,
    turn: 0,
    turnNumber: 1,
    log: [`${PLAYER_NAMES[0]}先攻。${PLAYER_NAMES[1]}開局多 1 點靈力，雙方各有 5 張手牌。`],
    usedSupport: false,
    usedSwitch: false,
    result: null,
  };
}

function applyEffect(effect, amount, player, opponent) {
  const beast = activeBeast(player);

  switch (effect) {
    case 'heal': {
      const restored = Math.min(amount, beast.maxHp - beast.hp);
      beast.hp += restored;
      return `${beast.name}回復 ${restored} 點生命`;
    }
    case 'shield': {
      const gained = Math.min(amount, MAX_SHIELD - beast.shield);
      beast.shield += gained;
      return `${beast.name}獲得 ${gained} 點護盾`;
    }
    case 'boost':
      player.boost += amount;
      return `本回合攻擊傷害 +${amount}`;
    case 'charge': {
      const gained = Math.min(amount, MAX_SPIRIT - player.spirit);
      player.spirit += gained;
      return `獲得 ${gained} 點靈力`;
    }
    case 'rally':
      return `抽 ${draw(player, amount)} 張牌`;
    case 'drain': {
      const lost = Math.min(amount, opponent.spirit);
      opponent.spirit -= lost;
      return `對手失去 ${lost} 點靈力`;
    }
    default:
      return '';
  }
}

export function useSupport(state, handIndex) {
  const player = state.players[state.turn];
  const card = player.hand[handIndex];
  if (state.result || state.usedSupport || !Number.isInteger(handIndex) || !card) return false;

  player.hand.splice(handIndex, 1);
  const effect = applyEffect(card.effect, card.amount, player, state.players[1 - state.turn]);
  state.usedSupport = true;
  state.log.unshift(`${PLAYER_NAMES[state.turn]}打出「${card.name}」，${effect}。`);
  return true;
}

export function switchBeast(state, index) {
  const player = state.players[state.turn];
  const reserve = player.beasts[index];
  if (state.result || state.usedSwitch || !Number.isInteger(index) ||
      !reserve || index === player.active || reserve.hp === 0) return false;

  player.active = index;
  state.usedSwitch = true;
  state.log.unshift(`${PLAYER_NAMES[state.turn]}換上${reserve.name}。`);
  return true;
}

function attackPower(player, opponent, skill) {
  const attacker = activeBeast(player);
  const defender = activeBeast(opponent);
  const advantage = Number(hasAdvantage(attacker.element, defender.element));
  const base = skill?.effect === 'strike' || skill?.effect === 'pierce'
    ? skill.amount
    : attacker.attack;
  return base + (skill?.damageModifier ?? 0) + advantage + player.boost;
}

export function getAttackDamage(state, useSkill = false) {
  if (state.result) return 0;
  const player = state.players[state.turn];
  const opponent = state.players[1 - state.turn];
  const skill = useSkill ? activeBeast(player).skill : null;
  const shield = skill?.effect === 'pierce' ? 0 : activeBeast(opponent).shield;
  const power = attackPower(player, opponent, skill);
  const openingPenalty = Number(state.turnNumber === 1 && power >= 3);
  return Math.max(0, power - openingPenalty - shield);
}

function finish(state, winner, reason) {
  state.result = { winner, reason };
  const outcome = winner === null ? '平手' : `${PLAYER_NAMES[winner]}獲勝`;
  state.log.unshift(`${reason}，${outcome}。`);
  return true;
}

export function adjudicate(state, reason = '時間到') {
  if (state.result) return false;

  const standing = state.players.map((player) => player.beasts.filter((beast) => beast.hp > 0));
  const survivors = standing[0].length - standing[1].length;
  if (survivors !== 0) {
    return finish(state, survivors > 0 ? 0 : 1, `${reason}・存活數較多`);
  }

  const hp = standing.map((beasts) => beasts.reduce((total, beast) => total + beast.hp, 0));
  if (hp[0] !== hp[1]) {
    return finish(state, hp[0] > hp[1] ? 0 : 1, `${reason}・剩餘生命較多`);
  }
  return finish(state, null, `${reason}・存活數與剩餘生命相同`);
}

function nextTurn(state) {
  state.turn = 1 - state.turn;
  state.turnNumber += 1;
  state.usedSupport = false;
  state.usedSwitch = false;

  const player = state.players[state.turn];
  player.spirit = Math.min(MAX_SPIRIT, player.spirit + 1);
  draw(player, 1);
}

export function attack(state, useSkill = false) {
  if (state.result) return false;

  const player = state.players[state.turn];
  const opponent = state.players[1 - state.turn];
  const attacker = activeBeast(player);
  const defender = activeBeast(opponent);
  const skill = useSkill ? attacker.skill : null;
  if (skill && player.spirit < skill.cost) return false;

  const damage = Math.min(defender.hp, getAttackDamage(state, useSkill));
  const advantage = hasAdvantage(attacker.element, defender.element) ? '（五行剋制）' : '';
  const skillLabel = skill ? `使出「${skill.name}」` : '發動普通攻擊';
  if (skill) player.spirit -= skill.cost;
  player.boost = 0;
  defender.hp -= damage;

  const blocked = skill?.effect === 'pierce' ? 0 : defender.shield;
  if (blocked > 0) defender.shield = 0;
  const defense = blocked > 0 ? '，護盾已消耗' : '';
  const effect = skill ? applyEffect(skill.effect, skill.amount, player, opponent) : '';
  const followUp = effect ? `，${effect}` : '';
  state.log.unshift(`${attacker.name}${skillLabel}，對${defender.name}造成 ${damage} 點傷害${advantage}${defense}${followUp}。`);

  if (defender.hp === 0) {
    defender.shield = 0;
    state.log.unshift(`${defender.name}被擊倒。`);
    const next = opponent.beasts.findIndex((beast) => beast.hp > 0);
    if (next < 0) return finish(state, state.turn, '對手三隻神獸全數被擊倒');

    opponent.active = next;
    state.log.unshift(`${PLAYER_NAMES[1 - state.turn]}的${activeBeast(opponent).name}接替出戰。`);
  }

  if (state.turnNumber === MAX_TURNS) return adjudicate(state, '回合上限');

  nextTurn(state);
  return true;
}
