// 全局常量：逻辑画布 640x360；固定步长 60Hz（DT_MS = 1000/60）。
export const WIDTH = 640;
export const HEIGHT = 360;
export const FPS = 60;
export const DT_MS = 1000 / FPS;

// 玩家接星篮：x 为篮心，y 为篮口。
export const PLAYER = { y: 314, w: 76, h: 16, speed: 420 };

export const LIVES_START = 3;

// 三关：spawnMs 掉落间隔、fallSpeed 下落速度(px/s)、goal 过关需接住数、bombEvery 每 N 个掉落出炸弹。
export const LEVELS = [
  { id: 1, name: '晨星', spawnMs: 1100, fallSpeed: 65, goal: 8, bombEvery: 7 },
  { id: 2, name: '流萤', spawnMs: 950, fallSpeed: 85, goal: 10, bombEvery: 6 },
  { id: 3, name: '星河', spawnMs: 800, fallSpeed: 110, goal: 12, bombEvery: 5 },
];

export const SCORE = { star: 10, moon: 25 };

export const ITEM = {
  star: { r: 11, vyScale: 1.0 },
  moon: { r: 13, vyScale: 1.15 },
  bomb: { r: 12, vyScale: 1.0 },
};

export const MOON_PROB = 0.1;
