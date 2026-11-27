/**
 * ============================================================================
 * scene.js —— 金色丰收农场场景（全新原创构图，零几何拼接）
 * ----------------------------------------------------------------------------
 * 分层绘制（远 → 近）：
 *   天空晨光渐变 + 光芒太阳 + 漂移云朵
 *   远山丘陵 + 树林剪影
 *   红谷仓（白饰条/木纹/干草窗）+ 青贮塔
 *   荷兰风车（旋转叶片，动态）
 *   中景草坡 + 木栅栏 + 干草垛 + 南瓜畦 + 向日葵
 *   近景田垄作物 + 草丛野花 + 光斑
 *   前景生命（蝴蝶飞舞，动态）
 * updateScene(dt) 驱动云/风车/蝴蝶/飘叶等动态元素。
 * ============================================================================
 */
import { W, H, rand, randInt, clamp } from './util.js';
import { GAME_CONFIG } from '../../config/game.config.js';

const TH = GAME_CONFIG.theme;

/* ------------------------------- 动态状态 ------------------------------- */
const clouds = [];          // 漂移云
const butterflies = [];     // 蝶舞
const leaves = [];          // 飘落叶
let windAngle = 0;          // 风车叶片角
let time = 0;               // 全局时钟（秒）

/** 初始化氛围元素（一次性） */
function seed() {
  if (clouds.length) return;
  for (let i = 0; i < 5; i++) {
    clouds.push({ x: rand(0, W), y: rand(46, 250), s: rand(0.55, 1.25), v: rand(5, 13) });
  }
  for (let i = 0; i < 4; i++) {
    butterflies.push({
      x: rand(80, W - 80), y: rand(430, 690), s: rand(0.7, 1.05),
      a: rand(0, Math.PI * 2), speed: rand(26, 46), flap: rand(0, 9),
      hue: randInt(0, 2),
    });
  }
  for (let i = 0; i < 6; i++) {
    leaves.push({ x: rand(0, W), y: rand(-H, 0), v: rand(24, 44), rot: rand(0, 6), vr: rand(-1.6, 1.6), s: rand(0.6, 1.1) });
  }
}

/** 场景帧推进 */
export function updateScene(dt) {
  seed();
  time += dt;
  windAngle += dt * 0.9;
  for (const c of clouds) {
    c.x += c.v * dt;
    if (c.x - 220 * c.s > W) { c.x = -220 * c.s; c.y = rand(46, 250); }
  }
  for (const b of butterflies) {
    b.a += rand(-1.6, 1.6) * dt;
    b.x += Math.cos(b.a) * b.speed * dt;
    b.y += Math.sin(b.a) * b.speed * 0.55 * dt;
    b.flap += dt * 11;
    if (b.x < 30) b.a = rand(-0.9, 0.9);
    if (b.x > W - 30) b.a = Math.PI + rand(-0.9, 0.9);
    b.y = clamp(b.y, 380, 720);
  }
  for (const l of leaves) {
    l.y += l.v * dt;
    l.rot += l.vr * dt;
    l.x += Math.sin(time * 1.4 + l.rot) * 12 * dt;
    if (l.y > H + 20) { l.y = -30; l.x = rand(0, W); }
  }
}

/* ============================ 天空与远景 ============================ */

/** 天空 + 太阳 + 云 */
function drawSky(g) {
  const gr = g.createLinearGradient(0, 0, 0, 340);
  gr.addColorStop(0, TH.sky[0]);
  gr.addColorStop(0.62, TH.sky[1]);
  gr.addColorStop(1, TH.sky[2]);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, 345);

  /* 太阳：光晕 + 芒光 + 实心球体 */
  g.save();
  g.translate(148, 108);
  const halo = g.createRadialGradient(0, 0, 10, 0, 0, 130);
  halo.addColorStop(0, 'rgba(255,232,150,0.95)');
  halo.addColorStop(0.55, 'rgba(255,222,120,0.38)');
  halo.addColorStop(1, 'rgba(255,222,120,0)');
  g.fillStyle = halo;
  g.beginPath(); g.arc(0, 0, 130, 0, Math.PI * 2); g.fill();
  /* 旋转芒光 */
  g.save();
  g.rotate(time * 0.08);
  g.fillStyle = 'rgba(255,214,90,0.5)';
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    g.beginPath();
    g.moveTo(0, -46); g.lineTo(9, -66); g.lineTo(-9, -66);
    g.closePath(); g.fill();
  }
  g.restore();
  const sun = g.createRadialGradient(-10, -12, 6, 0, 0, 42);
  sun.addColorStop(0, '#fff7d0');
  sun.addColorStop(0.6, '#ffdf6b');
  sun.addColorStop(1, '#ffb92e');
  g.fillStyle = sun;
  g.beginPath(); g.arc(0, 0, 42, 0, Math.PI * 2); g.fill();
  g.restore();

  /* 云朵（多瓣组合 + 底部阴影，蓬松感） */
  for (const c of clouds) drawCloud(g, c.x, c.y, c.s);
}

/** 单朵蓬松云 */
function drawCloud(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = 'rgba(120,170,210,0.18)';
  g.beginPath(); g.ellipse(0, 16, 96, 26, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  const lobes = [[-58, 6, 30], [-20, -10, 40], [30, 2, 34], [66, 12, 24], [0, 14, 44]];
  for (const [lx, ly, lr] of lobes) {
    g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(190,222,244,0.85)';
  g.beginPath(); g.ellipse(4, 26, 78, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(-2, 18, 66, 15, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** 远山 + 树林 */
function drawHills(g) {
  /* 后层山 */
  let gr = g.createLinearGradient(0, 232, 0, 352);
  gr.addColorStop(0, TH.hillFar[0]);
  gr.addColorStop(1, TH.hillFar[1]);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 320);
  g.quadraticCurveTo(160, 236, 330, 300);
  g.quadraticCurveTo(470, 352, 610, 296);
  g.quadraticCurveTo(760, 240, 900, 302);
  g.quadraticCurveTo(980, 336, W, 318);
  g.lineTo(W, 400); g.lineTo(0, 400);
  g.closePath(); g.fill();

  /* 林带（圆冠树簇） */
  const trees = [[46, 306, 26], [96, 312, 20], [400, 318, 22], [448, 312, 17], [700, 308, 24], [752, 316, 18], [952, 306, 25]];
  for (const [tx, ty, tr] of trees) {
    g.fillStyle = '#4f8f30';
    g.beginPath(); g.arc(tx, ty, tr, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#63a83e';
    g.beginPath(); g.arc(tx - tr * 0.28, ty - tr * 0.3, tr * 0.62, 0, Math.PI * 2); g.fill();
  }
}

/* ============================ 谷仓与风车 ============================ */

/** 红谷仓 + 青贮塔（左侧，饱满木纹与光影） */
function drawBarn(g) {
  g.save();
  g.translate(60, 148);

  /* 主体 */
  const gr = g.createLinearGradient(0, 80, 0, 236);
  gr.addColorStop(0, '#e2574a');
  gr.addColorStop(0.6, TH.barnRed);
  gr.addColorStop(1, '#a83226');
  g.fillStyle = gr;
  g.fillRect(24, 120, 218, 116);
  /* 谷仓弧顶门楣 */
  g.beginPath();
  g.moveTo(14, 124);
  g.quadraticCurveTo(133, 34, 252, 124);
  g.lineTo(242, 140); g.lineTo(24, 140);
  g.closePath(); g.fill();
  /* 屋檐描边 */
  g.strokeStyle = '#7c2018'; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(10, 126);
  g.quadraticCurveTo(133, 30, 256, 126);
  g.stroke();
  /* 白色饰边 */
  g.strokeStyle = '#fdf3e0'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(30, 140); g.lineTo(236, 140); g.stroke();
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(24, 122); g.lineTo(24, 232); g.moveTo(242, 122); g.lineTo(242, 232); g.stroke();

  /* 大门（白框 + 对开木门 + X 撑） */
  g.fillStyle = '#fdf3e0';
  g.fillRect(94, 152, 80, 84);
  const door = g.createLinearGradient(94, 0, 174, 0);
  door.addColorStop(0, '#b3773f'); door.addColorStop(0.5, '#9a6234'); door.addColorStop(1, '#b3773f');
  g.fillStyle = door;
  g.fillRect(100, 158, 68, 78);
  g.strokeStyle = '#fdf3e0'; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(102, 160); g.lineTo(166, 234); g.moveTo(166, 160); g.lineTo(102, 234);
  g.stroke();
  /* 门楣五角星饰 */
  g.fillStyle = '#ffd24e';
  g.save();
  g.translate(134, 106); g.scale(0.9, 0.9);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? 13 : 5.5;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const sx = Math.cos(a) * rr, sy = Math.sin(a) * rr;
    i === 0 ? g.moveTo(sx, sy) : g.lineTo(sx, sy);
  }
  g.closePath(); g.fill();
  g.strokeStyle = '#c98a12'; g.lineWidth = 2; g.stroke();
  g.restore();

  /* 干草阁楼窗 */
  g.fillStyle = '#7c2018';
  g.fillRect(196, 92, 34, 30);
  g.fillStyle = '#ffd884';
  g.fillRect(200, 96, 26, 22);
  g.strokeStyle = '#7c2018'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(213, 96); g.lineTo(213, 118); g.moveTo(200, 107); g.lineTo(226, 107); g.stroke();

  /* 木纹肌理 */
  g.strokeStyle = 'rgba(90,30,20,0.22)'; g.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const wy = 152 + i * 14;
    g.beginPath(); g.moveTo(28, wy); g.lineTo(238, wy); g.stroke();
  }
  /* 侧影 */
  g.fillStyle = 'rgba(60,20,10,0.18)';
  g.fillRect(226, 120, 16, 116);

  /* 青贮塔（右后方） */
  const silo = g.createLinearGradient(262, 0, 306, 0);
  silo.addColorStop(0, '#cfd8de'); silo.addColorStop(0.45, '#f0f4f7'); silo.addColorStop(1, '#aeb9c2');
  g.fillStyle = silo;
  g.fillRect(262, 96, 44, 140);
  g.strokeStyle = 'rgba(120,135,145,0.5)'; g.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    g.beginPath(); g.moveTo(262, 108 + i * 16); g.lineTo(306, 108 + i * 16); g.stroke();
  }
  /* 塔顶半球 */
  g.fillStyle = '#8d99a4';
  g.beginPath(); g.ellipse(284, 94, 24, 16, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#b6c1ca';
  g.beginPath(); g.ellipse(276, 88, 13, 8, 0, Math.PI, 0); g.fill();

  g.restore();
}

/** 荷兰风车（右侧，叶片持续旋转） */
function drawWindmill(g) {
  g.save();
  g.translate(918, 168);

  /* 塔身（锥形石塔） */
  const body = g.createLinearGradient(-34, 0, 40, 0);
  body.addColorStop(0, '#d9b98a'); body.addColorStop(0.45, '#efdcbb'); body.addColorStop(1, '#c09a68');
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-40, 216);
  g.lineTo(-24, 30);
  g.lineTo(24, 30);
  g.lineTo(40, 216);
  g.closePath(); g.fill();
  g.strokeStyle = '#8a6a42'; g.lineWidth = 3.4;
  g.stroke();
  /* 砖纹 */
  g.strokeStyle = 'rgba(140,105,60,0.35)'; g.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const wy = 60 + i * 26;
    const inset = 40 - (wy - 30) * 0.088;
    g.beginPath(); g.moveTo(-inset + 16, wy); g.lineTo(inset - 16, wy); g.stroke();
  }
  /* 门与窗 */
  g.fillStyle = '#6b4420';
  g.beginPath();
  g.moveTo(-11, 216); g.lineTo(-11, 168);
  g.quadraticCurveTo(0, 154, 11, 168); g.lineTo(11, 216);
  g.closePath(); g.fill();
  g.fillStyle = '#5a3a6e';
  g.beginPath(); g.ellipse(0, 78, 8, 11, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a6a42'; g.lineWidth = 2; g.stroke();

  /* 顶帽 */
  g.fillStyle = '#7c4a28';
  g.beginPath();
  g.moveTo(-30, 32);
  g.quadraticCurveTo(0, -26, 30, 32);
  g.closePath(); g.fill();
  g.fillStyle = '#96603a';
  g.beginPath();
  g.moveTo(-22, 20);
  g.quadraticCurveTo(0, -16, 22, 20);
  g.closePath(); g.fill();

  /* 四叶风车翼（旋转） */
  g.save();
  g.translate(0, 16);
  g.rotate(windAngle);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    /* 支臂 */
    g.fillStyle = '#6b4420';
    g.beginPath();
    g.moveTo(-3.5, 0); g.lineTo(-1.8, -88); g.lineTo(1.8, -88); g.lineTo(3.5, 0);
    g.closePath(); g.fill();
    /* 帆布格（梯形百叶，暖白） */
    const sail = g.createLinearGradient(0, -88, 26, -20);
    sail.addColorStop(0, '#fdf6e4'); sail.addColorStop(1, '#e8d9b8');
    g.fillStyle = sail;
    g.beginPath();
    g.moveTo(2, -84);
    g.lineTo(27, -70);
    g.lineTo(20, -12);
    g.lineTo(2, -22);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,110,70,0.65)'; g.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) {
      const yy = -76 + k * 16;
      g.beginPath(); g.moveTo(2.5, yy); g.lineTo(26 - k * 1.8, yy + 3); g.stroke();
    }
  }
  /* 轴心帽 */
  g.fillStyle = '#ffd24e';
  g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a5a12'; g.lineWidth = 2.4; g.stroke();
  g.restore();

  g.restore();
}

/* ============================ 中景草地 ============================ */

/** 草地基准面 + 远近层次 */
function drawField(g) {
  /* 中景草坡 */
  let gr = g.createLinearGradient(0, 330, 0, 560);
  gr.addColorStop(0, TH.hillNear[0]);
  gr.addColorStop(1, TH.hillNear[1]);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 368);
  g.quadraticCurveTo(260, 330, 520, 362);
  g.quadraticCurveTo(780, 392, W, 350);
  g.lineTo(W, 600); g.lineTo(0, 600);
  g.closePath(); g.fill();

  /* 近景田野 */
  gr = g.createLinearGradient(0, 540, 0, H);
  gr.addColorStop(0, TH.grass);
  gr.addColorStop(1, TH.grassDark);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 566);
  g.quadraticCurveTo(300, 540, 640, 566);
  g.quadraticCurveTo(860, 584, W, 560);
  g.lineTo(W, H); g.lineTo(0, H);
  g.closePath(); g.fill();

  /* 田垄弧线（透视感） */
  g.strokeStyle = 'rgba(70,130,40,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const yy = 612 + i * 44;
    g.beginPath();
    g.moveTo(-10, yy + 14);
    g.quadraticCurveTo(W / 2, yy - 22, W + 10, yy + 6);
    g.stroke();
  }
  /* 垄上作物簇（白菜/生菜） */
  const crops = [
    [70, 640, 1], [190, 668, 1.15], [330, 646, 0.95], [470, 690, 1.2],
    [620, 652, 1], [770, 682, 1.15], [910, 650, 0.95], [1000, 700, 1.1],
    [130, 726, 1.2], [420, 742, 1.25], [690, 730, 1.2], [950, 738, 1.25],
  ];
  for (const [cx, cy, cs] of crops) drawCabbage(g, cx, cy, cs);
}

/** 卷心菜（层叠叶球） */
function drawCabbage(g, x, y, s) {
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(40,80,30,0.35)';
  g.beginPath(); g.ellipse(0, 10, 22, 7, 0, 0, Math.PI * 2); g.fill();
  const body = g.createRadialGradient(-6, -6, 4, 0, 0, 22);
  body.addColorStop(0, '#a8dd7c');
  body.addColorStop(0.7, '#7cbf52');
  body.addColorStop(1, '#5a9c3a');
  g.fillStyle = body;
  g.beginPath(); g.arc(0, -2, 18, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(60,110,40,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, -2, 18, 0, Math.PI * 2); g.stroke();
  /* 外翻叶脉 */
  g.strokeStyle = 'rgba(230,255,200,0.65)'; g.lineWidth = 2;
  for (const a of [-2.4, -1.9, -1.2, -0.6, -0.1]) {
    g.beginPath();
    g.moveTo(Math.cos(a) * 4, Math.sin(a) * 4 - 2);
    g.quadraticCurveTo(Math.cos(a) * 12, Math.sin(a) * 12 - 4, Math.cos(a) * 17, Math.sin(a) * 17 - 2);
    g.stroke();
  }
  g.restore();
}

/** 木栅栏（一段段横板 + 立柱） */
function drawFence(g) {
  g.save();
  g.translate(0, 498);
  const plank = (px, py, pw, ph) => {
    const pg = g.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, TH.wood[0]); pg.addColorStop(1, TH.wood[2]);
    g.fillStyle = pg;
    g.fillRect(px, py, pw, ph);
    g.strokeStyle = '#6b4420'; g.lineWidth = 2;
    g.strokeRect(px, py, pw, ph);
  };
  /* 横板两道（轻微起伏） */
  plank(-10, 6, 480, 16);
  plank(486, 2, 548, 16);
  /* 立柱 */
  for (const [px, py] of [[30, -14], [210, -10], [390, -6], [560, -4], [730, 0], [910, 2]]) {
    plank(px, py, 20, 44);
    g.fillStyle = '#5a3a18';
    g.beginPath(); g.moveTo(px - 2, py); g.lineTo(px + 10, py - 7); g.lineTo(px + 22, py); g.closePath(); g.fill();
  }
  g.restore();
}

/** 干草垛（圆柱捆 + 缠绳） */
function drawHay(g, x, y, s) {
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(70,50,20,0.3)';
  g.beginPath(); g.ellipse(0, 22, 40, 10, 0, 0, Math.PI * 2); g.fill();
  const hg = g.createLinearGradient(0, -26, 0, 26);
  hg.addColorStop(0, '#f0cf7e'); hg.addColorStop(0.55, '#dfb45a'); hg.addColorStop(1, '#bd8f3e');
  g.fillStyle = hg;
  g.beginPath(); g.arc(0, 0, 28, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(150,110,50,0.8)'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, 28, 0, Math.PI * 2); g.stroke();
  /* 干草纹 + 缠绳十字 */
  g.strokeStyle = 'rgba(170,130,60,0.85)'; g.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const a = -2.6 + i * 0.55;
    g.beginPath();
    g.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    g.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
    g.stroke();
  }
  g.strokeStyle = '#a5763a'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -28); g.lineTo(0, 28); g.stroke();
  g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.stroke();
  g.restore();
}

/** 向日葵（花盘 + 花瓣 + 茎叶） */
function drawSunflower(g, x, y, s, sway) {
  g.save();
  g.translate(x, y);
  g.rotate(sway * 0.05);
  g.scale(s, s);
  /* 茎与叶 */
  g.strokeStyle = '#4d8f2e'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -40, 0, -74); g.stroke();
  g.fillStyle = '#5aa332';
  g.beginPath(); g.ellipse(-14, -38, 15, 7, -0.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(13, -54, 13, 6, 0.45, 0, Math.PI * 2); g.fill();
  /* 花瓣双层 */
  g.save();
  g.translate(0, -84);
  for (let ring = 0; ring < 2; ring++) {
    const pr = ring === 0 ? 15 : 10.5;
    const off = ring * 0.28;
    g.fillStyle = ring === 0 ? '#ffc93f' : '#ffd96a';
    for (let i = 0; i < 12; i++) {
      const a = off + i * Math.PI / 6;
      g.save();
      g.rotate(a);
      g.beginPath();
      g.ellipse(pr + 5, 0, 9.5, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  /* 花盘 */
  const disc = g.createRadialGradient(-3, -3, 2, 0, 0, 11);
  disc.addColorStop(0, '#a5713f'); disc.addColorStop(1, '#6b4420');
  g.fillStyle = disc;
  g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(60,36,10,0.8)';
  for (let i = 0; i < 7; i++) {
    const a = i * 2.3, rr = 3 + (i % 3) * 2.6;
    g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.4, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.restore();
}

/** 南瓜（畦中点缀） */
function drawPatchPumpkin(g, x, y, s) {
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(60,40,10,0.3)';
  g.beginPath(); g.ellipse(0, 12, 24, 7, 0, 0, Math.PI * 2); g.fill();
  const pg = g.createRadialGradient(-6, -8, 3, 0, 0, 22);
  pg.addColorStop(0, '#ffb45a'); pg.addColorStop(0.65, '#ef8430'); pg.addColorStop(1, '#c85f1c');
  g.fillStyle = pg;
  g.beginPath(); g.ellipse(0, 0, 22, 17, 0, 0, Math.PI * 2); g.fill();
  /* 瓣沟 */
  g.strokeStyle = 'rgba(160,80,20,0.7)'; g.lineWidth = 2.4;
  g.beginPath(); g.ellipse(-8, 0, 8, 16.4, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(8, 0, 8, 16.4, 0, 0, Math.PI * 2); g.stroke();
  /* 瓜蒂 */
  g.strokeStyle = '#4d8f2e'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -15); g.quadraticCurveTo(3, -24, 9, -26); g.stroke();
  g.restore();
}

/* ============================ 草丛野花与光斑 ============================ */

/** 草丛 + 小花（前景点缀） */
function drawTufts(g) {
  const spots = [
    [40, 700, 1.1], [150, 752, 1.3], [260, 706, 0.9], [380, 762, 1.2],
    [540, 710, 1], [700, 756, 1.25], [830, 708, 0.95], [960, 752, 1.2],
    [90, 590, 0.8], [500, 592, 0.85], [880, 596, 0.8],
  ];
  for (const [x, y, s] of spots) {
    g.save();
    g.translate(x, y); g.scale(s, s);
    g.strokeStyle = '#4d9c2e'; g.lineWidth = 3; g.lineCap = 'round';
    for (const [bx, bh, lean] of [[-9, 18, -0.25], [-3, 24, -0.08], [4, 21, 0.12], [10, 16, 0.3]]) {
      g.beginPath();
      g.moveTo(bx, 0);
      g.quadraticCurveTo(bx + lean * 14, -bh * 0.6, bx + lean * 26, -bh);
      g.stroke();
    }
    /* 小花 */
    g.fillStyle = ['#ff9fb2', '#ffd24e', '#ffffff', '#c9a2ff'][Math.abs(x | 0) % 4];
    for (const [fx, fy] of [[-9, -18], [4, -21]]) {
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        g.beginPath(); g.arc(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 2.4, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#ffb020';
      g.beginPath(); g.arc(fx, fy, 1.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = ['#ff9fb2', '#ffd24e', '#ffffff', '#c9a2ff'][Math.abs(x | 0) % 4];
    }
    g.restore();
  }
  /* 晨光光斑 */
  g.save();
  g.globalAlpha = 0.16;
  g.fillStyle = '#fff3b0';
  for (const [sx, sy, sr] of [[180, 620, 46], [620, 660, 60], [920, 610, 40]]) {
    g.beginPath(); g.ellipse(sx, sy, sr, sr * 0.34, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

/* ============================ 前景生命 ============================ */

/** 蝴蝶（拍翅动画） */
function drawButterfly(g, b) {
  const flap = Math.sin(b.flap);
  const colors = [['#ff8a5a', '#ffd24e'], ['#7fc7ff', '#e6f4ff'], ['#c99df5', '#f0e2ff']][b.hue];
  g.save();
  g.translate(b.x, b.y);
  g.rotate(Math.sin(b.a) * 0.15);
  g.scale(b.s, b.s);
  /* 双翅 */
  for (const dir of [-1, 1]) {
    g.save();
    g.scale(dir * (0.55 + Math.abs(flap) * 0.45), 1);
    g.fillStyle = colors[0];
    g.beginPath();
    g.ellipse(10, -6, 12, 8.5, 0.5, 0, Math.PI * 2); g.fill();
    g.beginPath();
    g.ellipse(7, 5, 8, 6, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = colors[1];
    g.beginPath(); g.ellipse(11, -6, 5.5, 3.6, 0.5, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  /* 身体 */
  g.fillStyle = '#4a3626';
  g.beginPath(); g.ellipse(0, 0, 2.6, 8, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#4a3626'; g.lineWidth = 1.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-1, -7); g.lineTo(-4, -12); g.moveTo(1, -7); g.lineTo(4, -12); g.stroke();
  g.restore();
}

/** 飘落叶 */
function drawLeaf(g, l) {
  g.save();
  g.translate(l.x, l.y);
  g.rotate(l.rot);
  g.scale(l.s, l.s);
  g.fillStyle = 'rgba(226,168,68,0.9)';
  g.beginPath();
  g.moveTo(0, -8);
  g.quadraticCurveTo(9, -2, 0, 9);
  g.quadraticCurveTo(-9, -2, 0, -8);
  g.fill();
  g.strokeStyle = 'rgba(160,110,40,0.8)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 7); g.stroke();
  g.restore();
}

/* ============================ 总绘制入口 ============================ */

/** 绘制整幅场景（不含角色/道具/特效，引擎负责分层调用） */
export function drawScene(g) {
  drawSky(g);
  drawHills(g);
  drawBarn(g);
  drawWindmill(g);
  drawField(g);
  /* 中景摆件 */
  drawFence(g);
  drawHay(g, 120, 548, 1.05);
  drawHay(g, 176, 556, 0.78);
  drawPatchPumpkin(g, 936, 552, 1.1);
  drawPatchPumpkin(g, 988, 562, 0.8);
  drawSunflower(g, 300, 560, 1.05, Math.sin(time * 1.3));
  drawSunflower(g, 342, 566, 0.85, Math.sin(time * 1.3 + 1.2));
  drawSunflower(g, 812, 558, 1.15, Math.sin(time * 1.1 + 0.5));
  drawTufts(g);
}

/** 前景生命层（引擎在角色之后调用，保证蝶舞在最前） */
export function drawCritters(g) {
  for (const b of butterflies) drawButterfly(g, b);
  for (const l of leaves) drawLeaf(g, l);
}
