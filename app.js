import { BEASTS, SUPPORTS, SOURCE_URL } from "./cards.js";
import { ARTWORK, COMMONS_FILE } from "./artwork.js";
import {
  PLAYER_NAMES, MAX_TURNS, MAX_SPIRIT, createGame, useSupport, switchBeast,
  attack, adjudicate, hasAdvantage, getAttackDamage
} from "./game.js";

const ELEMENTS = ["金", "木", "水", "火", "土"];
const ORDER = ["金", "木", "土", "水", "火"];
const MATCH_SECONDS = 8 * 60;
const board = document.querySelector("#game");
const reference = document.querySelector("#reference");
const referenceTitle = document.querySelector("#reference-title");
const referenceContent = document.querySelector("#reference-content");
const beastsById = new Map(BEASTS.map(beast => [beast.id, beast]));
const elementGroups = ELEMENTS.map(element => BEASTS.filter(beast => beast.element === element));
const rowCount = Math.max(...elementGroups.map(group => group.length));
const cardPool = Array.from({ length: rowCount }, (_, index) =>
  elementGroups.map(group => group[index])
).flat().filter(Boolean);

let draftingPlayer = 0;
let teams = [[], []];
let filter = "全部";
let game = null;
let ready = false;
let deadline = 0;
let frozenTime = 0;

function elementMark(element) {
  return `<span class="element-mark" data-element="${element}">${element}</span>`;
}

function timeString(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function remainingSeconds() {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

function side(player) {
  return player === 0 ? "vermillion" : "jade";
}

function beastPicture(beast) {
  const landscape = '<span class="landscape" aria-hidden="true"><i></i><i></i><i></i></span>';
  const art = ARTWORK[beast.id];
  return art
    ? `${landscape}<span class="beast-picture" style="--picture: url('./assets/beasts/${beast.id}.webp')" aria-hidden="true"></span>`
    : `${landscape}<span class="beast-glyph" aria-hidden="true">${[...beast.name][0]}</span>`;
}

function card(beast, selected = 0) {
  return `<button type="button" class="beast-card" data-element="${beast.element}" data-pick="${beast.id}"
    aria-pressed="${Boolean(selected)}" aria-label="${beast.name}，${beast.element}屬性，生命 ${beast.hp}，攻擊 ${beast.attack}。${beast.skill.name}，靈力 ${beast.skill.cost}，${beast.skill.text}">
    <span class="card-art">
      ${beastPicture(beast)}
      ${elementMark(beast.element)}
      ${selected ? `<span class="card-order">${selected === 1 ? "出戰" : `後備 ${selected - 1}`}</span>` : ""}
    </span>
    <span class="card-body">
      <strong class="card-name">${beast.name}</strong>
      <span class="card-chapter">${beast.chapter}</span>
      <span class="card-stats"><span>生命 <b>${beast.hp}</b></span><span>攻擊 <b>${beast.attack}</b></span></span>
      <span class="card-skill"><strong>${beast.skill.name}</strong><small>靈力 ${beast.skill.cost}</small></span>
      <span class="card-effect">${beast.skill.text}</span>
    </span>
  </button>`;
}

function renderDraft() {
  const picks = teams[draftingPlayer];
  const cards = filter === "全部" ? cardPool : cardPool.filter(beast => beast.element === filter);
  board.innerHTML = `
    <section class="stage-heading">
      <div><p class="eyebrow">編隊 · ${draftingPlayer + 1} / 2</p><h2>點將入陣</h2>
      <p>各選三位神獸，首選出戰，其餘兩位後備。</p></div>
      <div class="stage-steps" aria-label="對局進度">
        <span class="${draftingPlayer === 0 ? "current" : "done"}"><i></i>朱方編隊</span>
        <span class="${draftingPlayer === 1 ? "current" : ""}"><i></i>青方編隊</span>
        <span><i></i>神獸對陣</span>
      </div>
    </section>
    <div class="draft-layout">
      <section class="formation panel" data-side="${side(draftingPlayer)}" aria-labelledby="formation-title">
        <div class="formation-heading"><h3 id="formation-title"><span class="side-dot"></span>${PLAYER_NAMES[draftingPlayer]}陣容</h3>
        <span class="subtle">${picks.length} / 3</span></div>
        <ol class="slots">${["首位出戰", "第一後備", "第二後備"].map((label, slot) => {
          const beast = beastsById.get(picks[slot]);
          return `<li><span class="slot-token">${beast ? elementMark(beast.element) : '<span aria-hidden="true">＋</span>'}</span>
            <div><span>${label}</span><strong>${beast?.name ?? "待選神獸"}</strong></div>
            ${beast ? `<button class="quiet remove" type="button" data-remove="${beast.id}" aria-label="移除${beast.name}">×</button>` : ""}
          </li>`;
        }).join("")}</ol>
        <button class="primary confirm" type="button" data-action="confirm-team" ${picks.length === 3 ? "" : "disabled"}>${draftingPlayer === 0 ? "確認朱方陣容" : "確認青方陣容 · 開戰"}</button>
        <button class="quiet quick-pick" type="button" data-action="quick-pick" ${picks.length === 3 ? "disabled" : ""}>隨機補齊</button>
        <div class="match-facts">
          <p>每局上限 8 分鐘 · 24 回合</p>
          <p>擊敗對手三位神獸即獲勝。</p>
        </div>
      </section>
      <section class="draft-pool" aria-labelledby="pool-title">
        <div class="pool-head"><div><h3 id="pool-title">神獸圖錄</h3><span class="subtle">${cards.length} 位可選</span></div>
        <div class="filters" aria-label="按五行篩選">${["全部", ...ELEMENTS].map(element =>
          `<button type="button" class="filter" data-filter="${element}" ${element !== "全部" ? `data-element="${element}"` : ""} aria-pressed="${filter === element}">${element}</button>`
        ).join("")}</div></div>
        <p class="draft-feedback" role="status"></p>
        <div class="card-grid">${cards.map(beast => card(beast, picks.indexOf(beast.id) + 1)).join("")}</div>
      </section>
    </div>`;
}

function hpMeter(beast) {
  return `<div class="life-meter" role="meter" aria-label="${beast.name}生命" aria-valuemin="0" aria-valuemax="${beast.maxHp}" aria-valuenow="${beast.hp}">
    <span style="width:${100 * beast.hp / beast.maxHp}%"></span></div>`;
}

function combatant(player, activeTurn) {
  const current = game.players[player];
  const beast = current.beasts[current.active];
  return `<section class="combatant" data-element="${beast.element}" data-side="${side(player)}" aria-label="${PLAYER_NAMES[player]}出戰神獸">
    <div class="fighter-top"><span><span class="side-dot"></span>${PLAYER_NAMES[player]}</span>
      <span>${beast.hp === 0 ? "已敗陣" : activeTurn ? "行動中" : "出戰中"}</span></div>
    <div class="fighter-art">${beastPicture(beast)}${elementMark(beast.element)}</div>
    <div class="fighter-info">
      <div class="fighter-name"><h3>${beast.name}</h3><span>${beast.chapter}</span></div>
      <div class="life-label"><span>生命 ${beast.hp} / ${beast.maxHp}</span><span>攻擊 ${beast.attack}${beast.shield ? ` · 護盾 ${beast.shield}` : ""}</span></div>
      ${hpMeter(beast)}
    </div>
  </section>`;
}

function roster(player) {
  const current = game.players[player];
  const canSwitch = ready && !game.result && player === game.turn && !game.usedSwitch;
  return `<section class="team-list" data-side="${side(player)}">
    <div class="roster-heading"><h4><span class="side-dot"></span>${PLAYER_NAMES[player]}</h4><span>靈力 ${current.spirit} / ${MAX_SPIRIT}</span></div>
    <div class="spirit" aria-hidden="true">${Array.from({ length: MAX_SPIRIT }, (_, i) => `<i class="${i < current.spirit ? "filled" : ""}"></i>`).join("")}</div>
    <ul>${current.beasts.map((beast, index) => `<li class="${beast.hp === 0 ? "fallen" : ""}">${elementMark(beast.element)}
      <span class="roster-beast">${beast.name}<small>${beast.hp} / ${beast.maxHp} 生命${beast.shield ? ` · 盾 ${beast.shield}` : ""}</small></span>
      ${index === current.active && beast.hp > 0 ? '<span class="roster-status">出戰</span>' :
        canSwitch && beast.hp > 0 ? `<button class="mini" type="button" data-switch="${index}" aria-label="換上${beast.name}">換上</button>` :
        `<span class="roster-status">${beast.hp === 0 ? "敗陣" : "後備"}</span>`}
    </li>`).join("")}</ul>
  </section>`;
}

function actions(player, beast) {
  const locked = !ready || Boolean(game.result);
  const canSkill = !locked && player.spirit >= beast.skill.cost;
  return `<div class="battle-actions">
    <button class="attack-btn" type="button" data-action="attack" ${locked ? "disabled" : ""}>
      <strong>普通攻擊</strong><span>${locked ? "結束本回合" : `預計造成 ${getAttackDamage(game)} 點傷害`}</span></button>
    <button class="primary skill-btn" type="button" data-action="skill" ${canSkill ? "" : "disabled"}>
      <strong>${beast.skill.name}</strong><span>${beast.skill.cost} 靈力 · ${beast.skill.text}</span></button>
  </div>`;
}

function hand(player) {
  if (game.result) {
    const { winner, reason } = game.result;
    return `<section class="result panel" data-result=""><p class="eyebrow">對局結束</p>
      <h3>${winner === null ? "平手" : `${PLAYER_NAMES[winner]}獲勝`}</h3><p>${reason}</p>
      <button class="primary" type="button" data-action="restart">再開一局</button></section>`;
  }
  if (!ready) {
    return `<section class="combat-handoff panel" data-side="${side(game.turn)}">
      <div><p class="eyebrow">交接回合</p><h3>請將裝置交給${PLAYER_NAMES[game.turn]}</h3><p>準備好後再查看手牌。</p></div>
      <button class="primary" type="button" data-action="handoff">查看手牌，開始行動</button></section>`;
  }
  return `<section class="hand panel" aria-labelledby="hand-title">
    <div class="hand-head"><h3 id="hand-title">${PLAYER_NAMES[game.turn]}手牌 <span>${player.hand.length} 張</span></h3>
      <span>${game.usedSupport ? "本回合已打出輔助牌" : "每回合最多打出一張"} · 牌庫 ${player.deck.length} 張</span></div>
    <div class="hand-grid">${player.hand.length ? player.hand.map((support, index) =>
      `<button type="button" class="support-card" data-type="${support.type}" data-support="${index}" ${game.usedSupport ? "disabled" : ""}>
        <span>${support.type}</span><strong>${support.name}</strong><small>${support.text}</small></button>`
    ).join("") : '<p class="subtle">手牌已用盡。</p>'}</div>
  </section>`;
}

function matchup(red, jade) {
  if (game.result) return "對局結束";
  if (hasAdvantage(red.element, jade.element)) return `${red.element}剋${jade.element}`;
  if (hasAdvantage(jade.element, red.element)) return `${jade.element}剋${red.element}`;
  return "無剋制";
}

function renderBattle() {
  const player = game.players[game.turn];
  const beast = player.beasts[player.active];
  const [red, jade] = game.players.map(entry => entry.beasts[entry.active]);
  const turnHint = game.turnNumber === 1 ? "朱方首擊算完剋制與增傷後若達 3 傷，會減 1 傷。" :
    "可先輪替或打出輔助牌，再選擇普通攻擊或技能。";
  board.innerHTML = `<section class="stage-heading battle-heading">
    <div><p class="eyebrow">${game.result ? "終局" : "神獸對陣"}</p><h2>${game.result ? "戰局落幕" : `${PLAYER_NAMES[game.turn]}回合`}</h2>
    <p>${game.result ? "可查看戰報，或重新點將。" : turnHint}</p></div>
    <div class="battle-clock" aria-label="對局進度"><div><span data-turn-number="${game.turnNumber}">${game.turnNumber} / ${MAX_TURNS}</span><small>回合</small></div>
      <div><span class="match-clock">${timeString(game.result ? frozenTime : remainingSeconds())}</span><small>剩餘時間</small></div></div>
  </section>
  <div class="battle-layout">
    <div class="battle-main">
      <div class="arena panel">
        ${combatant(0, !game.result && game.turn === 0)}
        <div class="versus"><span>對</span><small>${matchup(red, jade)}</small></div>
        ${combatant(1, !game.result && game.turn === 1)}
      </div>
      ${game.result ? "" : actions(player, beast)}
      ${hand(player)}
    </div>
    <aside class="battle-side">
      <section class="panel teams"><h3>對陣陣容</h3>${roster(0)}${roster(1)}</section>
      <section class="panel battle-log"><h3>交鋒紀錄</h3><ol aria-live="polite">${game.log.map(message => `<li>${message}</li>`).join("")}</ol></section>
    </aside>
  </div>`;
}

function render(focusSelector) {
  if (game) renderBattle();
  else renderDraft();
  if (focusSelector) board.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function openRules() {
  referenceTitle.textContent = "遊戲規則";
  referenceContent.innerHTML = `
    <ol class="rules">
      <li><strong>編隊</strong><p>每人各選三位不同神獸。第一位出戰，後兩位依序後備。朱方先手，雙方各有五張起始手牌。</p></li>
      <li><strong>準備</strong><p>每回合抽一張牌、獲得 1 靈力，靈力上限 5。首回合先手沿用五張起始手牌。青方開局額外帶 1 點靈力，首次行動時照常獲得回合靈力。可打出一張道具或事件，也可免費換上一位存活神獸，各限一次。</p></li>
      <li><strong>交鋒</strong><p>普通攻擊用神獸的攻擊力，技能按牌面消耗靈力。五行剋制使傷害加 1。朱方首擊算完剋制與增傷後若達 3 傷，減 1 傷，再結算護盾。護盾最多 3 點，可抵銷下一次非穿透攻擊的傷害。攻擊結算後交棒。</p>
      <div class="element-cycle" aria-label="金剋木、木剋土、土剋水、水剋火、火剋金">${[...ORDER, ORDER[0]].map(elementMark).join("<span>剋</span>")}</div></li>
      <li><strong>勝負</strong><p>神獸敗陣後由第一位存活的後備補位，擊敗對手三位神獸即獲勝。8 分鐘或 24 回合到時，比存活數，再比剩餘總生命，兩者皆同則平手。</p></li>
    </ol>`;
  reference.showModal();
}

function openCodex() {
  referenceTitle.textContent = "卡牌圖鑑";
  referenceContent.innerHTML = `<p class="reference-intro">${BEASTS.length} 張神獸牌 · ${SUPPORTS.length} 張輔助牌。數值、五行與技能為本遊戲設定。</p>
    <h3>神獸</h3><div class="lore-list">${cardPool.map(beast => {
      const art = ARTWORK[beast.id];
      const artSource = art && COMMONS_FILE + encodeURIComponent(art.commonsFile.replaceAll(" ", "_"));
      return `<article>
        ${elementMark(beast.element)}<div><h4>${beast.name}</h4><p>${beast.lore}</p>
        <a href="${SOURCE_URL}/${encodeURIComponent(beast.chapter)}" target="_blank" rel="noopener noreferrer">《${beast.chapter}》</a>
        <p>${beast.skill.name} · 靈力 ${beast.skill.cost} · ${beast.skill.text}</p>
        ${art ? `<p class="art-credit">${art.credit} · <a href="${artSource}" target="_blank" rel="noopener noreferrer">圖源（公有領域）</a></p>` : ""}</div>
      </article>`;
    }).join("")}</div><h3>道具與事件</h3>
    <div class="lore-list">${SUPPORTS.map(entry => `<article><div><h4>${entry.name} <small>${entry.type}</small></h4><p>${entry.text}</p></div></article>`).join("")}</div>`;
  reference.showModal();
}

function changeStage(focusSelector) {
  render(focusSelector);
  window.scrollTo(0, 0);
}

function expireMatch() {
  ready = false;
  frozenTime = 0;
  adjudicate(game);
  render(reference.open ? undefined : '[data-action="restart"]');
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { action, pick, remove, filter: nextFilter, support, switch: swap } = button.dataset;
  if (action === "rules") return openRules();
  if (action === "codex") return openCodex();

  if (!game) {
    const picks = teams[draftingPlayer];
    if (nextFilter) {
      filter = nextFilter;
      return render(`[data-filter="${filter}"]`);
    }
    if (pick || remove) {
      const id = pick ?? remove;
      if (picks.includes(id)) picks.splice(picks.indexOf(id), 1);
      else if (picks.length < 3) picks.push(id);
      else {
        board.querySelector(".draft-feedback").textContent = "陣容已滿，請先移除一位神獸。";
        return;
      }
      return render(`[data-pick="${id}"]`);
    }
    if (action === "quick-pick") {
      const options = BEASTS.filter(beast => !picks.includes(beast.id));
      while (picks.length < 3) {
        const [beast] = options.splice(Math.floor(Math.random() * options.length), 1);
        picks.push(beast.id);
      }
      return render('[data-action="confirm-team"]');
    }
    if (action === "confirm-team" && picks.length === 3) {
      if (draftingPlayer === 0) {
        draftingPlayer = 1;
        filter = "全部";
        return changeStage('[data-filter="全部"]');
      }
      game = createGame(teams);
      deadline = Date.now() + MATCH_SECONDS * 1000;
      return changeStage('[data-action="handoff"]');
    }
    return;
  }

  if (game.result) {
    if (action === "restart") {
      game = null;
      teams = [[], []];
      draftingPlayer = 0;
      filter = "全部";
      return changeStage('[data-filter="全部"]');
    }
    return;
  }
  if (remainingSeconds() === 0) return expireMatch();
  if (action === "handoff") {
    ready = true;
    return render('[data-action="attack"]');
  }
  if (!ready) return;
  if (support !== undefined && useSupport(game, Number(support))) {
    return render('[data-action="attack"]');
  }
  if (swap !== undefined && switchBeast(game, Number(swap))) {
    return render('[data-action="attack"]');
  }
  if ((action === "attack" || action === "skill") && attack(game, action === "skill")) {
    ready = false;
    frozenTime = remainingSeconds();
    return render(game.result ? '[data-action="restart"]' : '[data-action="handoff"]');
  }
});

window.setInterval(() => {
  if (!game || game.result) return;
  const remaining = remainingSeconds();
  if (remaining === 0) {
    expireMatch();
  } else {
    board.querySelector(".match-clock").textContent = timeString(remaining);
  }
}, 250);

render();
