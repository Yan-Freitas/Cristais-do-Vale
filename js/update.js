/* Lógica do jogo: movimento, colisões, coleta, inimigos e fim de partida. */
import { CONFIG, PILLARS } from "./config.js";
import { player, game, placeEnemy } from "./state.js";
import { keys } from "./input.js";
import { setStatus, updateHud } from "./ui.js";

/** Retorna +1, -1 ou 0 conforme as teclas pressionadas. */
function axis(positiveKeys, negativeKeys) {
  const pressed = list => list.some(code => keys[code]);
  return (pressed(positiveKeys) ? 1 : 0) - (pressed(negativeKeys) ? 1 : 0);
}

function movePlayer(dt) {
  const forward = axis(["KeyW", "ArrowUp"], ["KeyS", "ArrowDown"]);
  const strafe  = axis(["KeyD"], ["KeyA"]);
  player.yaw += axis(["ArrowLeft"], ["ArrowRight"]) * CONFIG.keyboardTurnSpeed * dt;

  const speed = (keys.ShiftLeft ? CONFIG.runSpeed : CONFIG.walkSpeed) * dt;
  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  // frente = (-sin, -cos); direita = (cos, -sin)
  player.x += (-sin * forward + cos * strafe) * speed;
  player.z += (-cos * forward - sin * strafe) * speed;

  const limit = CONFIG.arenaHalfSize;
  player.x = Math.max(-limit, Math.min(limit, player.x));
  player.z = Math.max(-limit, Math.min(limit, player.z));
}

/** Colisão simples: empurra o jogador para fora da caixa do pilar. */
function pushPlayerOutOfPillars() {
  const half = CONFIG.pillarCollisionHalf;
  for (const [pillarX, pillarZ] of PILLARS) {
    const dx = player.x - pillarX, dz = player.z - pillarZ;
    if (Math.abs(dx) >= half || Math.abs(dz) >= half) continue;

    const penetrationX = half - Math.abs(dx), penetrationZ = half - Math.abs(dz);
    if (penetrationX < penetrationZ) player.x = pillarX + Math.sign(dx || 1) * half;
    else                             player.z = pillarZ + Math.sign(dz || 1) * half;
  }
}

function collectCrystals() {
  for (const crystal of game.crystals) {
    if (!crystal.collected && Math.hypot(crystal.x - player.x, crystal.z - player.z) < CONFIG.pickupRadius) {
      crystal.collected = true;
    }
  }
}

function updateEnemies(dt) {
  game.invulnerableFor -= dt;
  for (const enemy of game.enemies) {
    enemy.angle += enemy.speed * dt;
    placeEnemy(enemy);

    const touching = Math.hypot(enemy.x - player.x, enemy.z - player.z) < CONFIG.enemyHitRadius;
    if (touching && game.invulnerableFor <= 0) {
      game.lives--;
      game.invulnerableFor = CONFIG.invulnerableTime;
      player.x = 0; player.z = 0;      // volta ao ponto inicial
    }
  }
}

/** Avança a simulação em dt segundos. */
export function update(dt) {
  game.elapsed += dt;
  movePlayer(dt);
  pushPlayerOutOfPillars();
  collectCrystals();
  updateEnemies(dt);

  const crystalsLeft = game.crystals.filter(c => !c.collected).length;
  updateHud(crystalsLeft);

  const won  = crystalsLeft === 0;
  const lost = game.lives <= 0 || game.elapsed > CONFIG.timeLimit;
  if (won || lost) {
    document.exitPointerLock();
    setStatus(won ? "win" : "lose");
  }
}
