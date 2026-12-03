/* Configurações do jogo: ajuste aqui a dificuldade e o visual. */

export const CONFIG = {
  totalCrystals: 10,
  totalEnemies: 6,
  startingLives: 3,
  timeLimit: 150,            // segundos
  arenaHalfSize: 38,         // o jogador fica dentro de [-38, 38] em x e z

  eyeHeight: 1.7,
  walkSpeed: 6,              // unidades por segundo
  runSpeed: 10,
  keyboardTurnSpeed: 1.8,    // rad/s (setas esquerda/direita)
  mouseSensitivity: 0.0022,  // rad por pixel

  pickupRadius: 1.5,         // distância para coletar um cristal
  enemyHitRadius: 1.5,       // distância para ser atingido
  invulnerableTime: 2,       // segundos após ser atingido
  pillarCollisionHalf: 1.6,  // meia largura da caixa de colisão do pilar

  fieldOfView: 1.2,          // radianos (~69°)
  fogDistance: 75,
  skyColor: [0.05, 0.07, 0.15],
};

// Posição (x, z) dos pilares de tijolo espalhados pelo cenário.
export const PILLARS = [
  [-12, -10], [10, -14], [16, 8],   [-18, 12],
  [0, -24],   [22, -4],  [-26, -8], [6, 18],
  [-6, 26],   [28, 22],  [-30, 24], [12, 30],
];
export const PILLAR_SIZE = [2.4, 6, 2.4];

// Modos de desenho entendidos pelo fragment shader (uniform uMode).
export const MODE = { SOLID: 0, TEXTURED: 1, EMISSIVE: 2 };
