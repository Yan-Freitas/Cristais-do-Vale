/* Estado do jogo: jogador, cristais, inimigos, vidas e tempo. */
import { CONFIG, PILLARS } from "./config.js";

export const player = { x: 0, z: 0, yaw: 0, pitch: 0 };

export const game = {
  status: "menu",        // "menu" | "play" | "pause" | "win" | "lose"
  elapsed: 0,            // segundos de jogo
  lives: 0,
  invulnerableFor: 0,    // segundos restantes de invulnerabilidade
  crystals: [],
  enemies: [],
};

// Gerador pseudoaleatório com semente fixa: o mapa é igual em toda partida.
let randomSeed = 7;
function random() {
  randomSeed = (randomSeed * 16807) % 2147483647;
  return randomSeed / 2147483647;
}

function isNearPillar(x, z, distance) {
  return PILLARS.some(([px, pz]) => Math.hypot(px - x, pz - z) < distance);
}

function createCrystal() {
  let x, z;
  do {
    x = (random() - 0.5) * 70;
    z = (random() - 0.5) * 70;
  } while (Math.hypot(x, z) < 6 || isNearPillar(x, z, 2.5));   // longe do início e dos pilares
  return { x, z, phase: random() * Math.PI * 2, collected: false };
}

function createEnemy() {
  const enemy = {
    centerX: (random() - 0.5) * 50,
    centerZ: (random() - 0.5) * 50,
    radius: 4 + random() * 6,
    speed: 0.5 + random() * 0.6,
    angle: random() * Math.PI * 2,
  };
  placeEnemy(enemy);
  return enemy;
}

/** Posiciona o inimigo na sua órbita circular. */
export function placeEnemy(enemy) {
  enemy.x = enemy.centerX + Math.cos(enemy.angle) * enemy.radius;
  enemy.z = enemy.centerZ + Math.sin(enemy.angle) * enemy.radius;
}

export function resetGame() {
  randomSeed = 7;
  Object.assign(player, { x: 0, z: 0, yaw: 0, pitch: 0 });
  game.elapsed = 0;
  game.lives = CONFIG.startingLives;
  game.invulnerableFor = 0;
  game.crystals = Array.from({ length: CONFIG.totalCrystals }, createCrystal);
  game.enemies  = Array.from({ length: CONFIG.totalEnemies }, createEnemy);
}
