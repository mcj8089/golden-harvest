/**
 * ============================================================================
 * farmer.js —— 玩家角色：丰收小农夫（全新原创造型）
 * ----------------------------------------------------------------------------
 * 设计坐标空间 123x213（与原作玩家碰撞盒同比例），由 drawFarmer 按 B 缩放。
 * 造型：宽檐草帽 + 圆脸雀斑笑容 + 绿衬衫 + 背带牛仔裤 + 双手高举藤编竹篮
 * （竹篮几乎撑满碰撞盒宽度，接物判定视觉自然）。
 * 姿态：idle（待机呼吸浮动）/ catch（接住时竹篮下压 + 表情雀跃），
 * lean 随移动速度轻微倾斜，强化手感反馈。
 * 全部为分层实心材质造型：渐变布料、编织纹理、布缝线、面部高光。
 * ============================================================================
 */
import { roundRect } from './util.js';

/** 设计空间常量 */
export const FARMER_W = 123;
export const FARMER_H = 213;

/**
 * 绘制农夫
 * @param {CanvasRenderingContext2D} g
 * @param {number} x 碰撞盒左上 x（世界坐标）
 * @param {number} y 碰撞盒左上 y
 * @param {number} scale 全局缩放（原作 B = 0.56）
 * @param {{t?:number, pose?:'idle'|'catch', lean?:number}} [st] 状态
 */
export function drawFarmer(g, x, y, scale, st = {}) {
  const t = st.t || 0;
  const pose = st.pose || 'idle';
  const lean = st.lean || 0;
  const catchK = pose === 'catch' ? 1 : 0;   // 接住动作进度（引擎给 0-1）

  g.save();
  g.translate(x + FARMER_W * scale / 2, y);   // 锚点：碰撞盒顶边中心（设计稿 y=0 为盒顶，向下延伸 213）
  g.scale(scale, scale);
  g.rotate(lean * 0.06);

  /* 待机呼吸 + 接住下压（整体小幅位移） */
  const breathe = Math.sin(t * 2.4) * 2.2;
  const squash = catchK * 7;
  g.translate(0, breathe + squash);

  drawLegs(g);
  drawBody(g, catchK);
  drawHead(g, t, catchK);
  drawArmsAndBasket(g, catchK, t);

  g.restore();
}

/* ------------------------------- 腿与靴子 ------------------------------- */
function drawLegs(g) {
  /* 牛仔裤腿（两条，微分开站稳） */
  for (const side of [-1, 1]) {
    const lx = side * 17;
    const lg = g.createLinearGradient(lx - 16, 150, lx + 16, 190);
    lg.addColorStop(0, '#5f88c2');
    lg.addColorStop(0.55, '#4a6da3');
    lg.addColorStop(1, '#3c5a8a');
    g.fillStyle = lg;
    roundRect(g, lx - 15, 148, 30, 46, 10);
    g.fill();
    g.strokeStyle = '#33517d'; g.lineWidth = 2.4;
    roundRect(g, lx - 15, 148, 30, 46, 10);
    g.stroke();
    /* 裤脚翻边 */
    g.fillStyle = '#6f96cf';
    roundRect(g, lx - 15, 184, 30, 10, 4);
    g.fill();
    g.strokeStyle = '#33517d'; g.lineWidth = 2;
    roundRect(g, lx - 15, 184, 30, 10, 4);
    g.stroke();
    /* 缝线 */
    g.strokeStyle = 'rgba(240,248,255,0.6)'; g.lineWidth = 1.6;
    g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(lx - 10, 152); g.lineTo(lx - 10, 182); g.stroke();
    g.setLineDash([]);
    /* 棕色小皮靴 */
    const bg = g.createLinearGradient(0, 188, 0, 206);
    bg.addColorStop(0, '#a5713f'); bg.addColorStop(1, '#7c5127');
    g.fillStyle = bg;
    roundRect(g, lx - 17, 188, 34, 20, 8);
    g.fill();
    g.strokeStyle = '#5f3d1c'; g.lineWidth = 2.4;
    roundRect(g, lx - 17, 188, 34, 20, 8);
    g.stroke();
    g.fillStyle = '#4a2f14';
    roundRect(g, lx - 18, 201, 36, 7, 3.5);
    g.fill();
  }
}

/* ------------------------------- 身体 ------------------------------- */
function drawBody(g, catchK) {
  /* 衬衫（绿） */
  const shirt = g.createLinearGradient(0, 92, 0, 158);
  shirt.addColorStop(0, '#7fcf5e');
  shirt.addColorStop(0.6, '#5fae42');
  shirt.addColorStop(1, '#4d9434');
  g.fillStyle = shirt;
  roundRect(g, -27, 96, 54, 62, 16);
  g.fill();
  g.strokeStyle = '#3d7d28'; g.lineWidth = 2.6;
  roundRect(g, -27, 96, 54, 62, 16);
  g.stroke();

  /* 背带牛仔裤（上身部分） */
  const denim = g.createLinearGradient(0, 130, 0, 182);
  denim.addColorStop(0, '#5f88c2');
  denim.addColorStop(1, '#46689e');
  g.fillStyle = denim;
  roundRect(g, -25, 138, 50, 44, 10);
  g.fill();
  g.strokeStyle = '#33517d'; g.lineWidth = 2.4;
  roundRect(g, -25, 138, 50, 44, 10);
  g.stroke();
  /* 口袋与纽扣 */
  g.strokeStyle = 'rgba(235,244,255,0.75)'; g.lineWidth = 1.8;
  g.setLineDash([3.5, 3]);
  roundRect(g, -16, 150, 13, 11, 3); g.stroke();
  roundRect(g, 3, 150, 13, 11, 3); g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ffd24e';
  for (const bx of [-15, 15]) {
    g.beginPath(); g.arc(bx, 130, 3.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c98a12'; g.lineWidth = 1.4; g.stroke();
  }
  /* 背带（向上） */
  g.strokeStyle = '#46689e'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-16, 132); g.quadraticCurveTo(-22, 112, -20, 100);
  g.moveTo(16, 132); g.quadraticCurveTo(22, 112, 20, 100);
  g.stroke();
  /* 小围裙兜（装蛋用，暗示玩法） */
  g.fillStyle = '#c98a4b';
  roundRect(g, -12, 158, 24, 18, 5);
  g.fill();
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 2;
  roundRect(g, -12, 158, 24, 18, 5);
  g.stroke();
  /* 编织纹 */
  g.strokeStyle = 'rgba(110,70,30,0.55)'; g.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(-10, 162 + i * 5); g.lineTo(10, 162 + i * 5); g.stroke();
  }
}

/* ------------------------------- 头部 ------------------------------- */
function drawHead(g, t, catchK) {
  /* 后发 */
  g.fillStyle = '#6b4423';
  g.beginPath(); g.ellipse(0, 62, 27, 25, 0, 0, Math.PI * 2); g.fill();

  /* 脸（暖肤色，圆润） */
  const face = g.createRadialGradient(-8, 56, 6, 0, 66, 30);
  face.addColorStop(0, '#ffe3c2');
  face.addColorStop(0.7, '#ffd0a6');
  face.addColorStop(1, '#f2b884');
  g.fillStyle = face;
  g.beginPath(); g.ellipse(0, 66, 23, 24, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d99a63'; g.lineWidth = 2.2;
  g.beginPath(); g.ellipse(0, 66, 23, 24, 0, 0, Math.PI * 2); g.stroke();

  /* 耳朵 */
  g.fillStyle = '#ffd0a6';
  for (const side of [-1, 1]) {
    g.beginPath(); g.ellipse(side * 23, 68, 5, 7, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d99a63'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#ffd0a6';
  }

  /* 眼睛（接住时眯成开心缝） */
  g.fillStyle = '#3a2818';
  if (catchK > 0.5) {
    g.strokeStyle = '#3a2818'; g.lineWidth = 3; g.lineCap = 'round';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.arc(side * 9, 62, 4.6, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
    }
  } else {
    const blink = Math.sin(t * 1.7) > 0.96 ? 0.15 : 1;
    for (const side of [-1, 1]) {
      g.beginPath(); g.ellipse(side * 9, 62, 3.4, 4.6 * blink, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(side * 9 + 1.3, 60.6, 1.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a2818';
    }
  }

  /* 腮红 + 雀斑 */
  g.fillStyle = 'rgba(255,130,110,0.55)';
  for (const side of [-1, 1]) {
    g.beginPath(); g.ellipse(side * 15, 72, 4.6, 3.2, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(190,120,70,0.7)';
  for (const [fx, fy] of [[-13, 69], [13, 69], [-10, 74], [10, 74]]) {
    g.beginPath(); g.arc(fx, fy, 0.9, 0, Math.PI * 2); g.fill();
  }

  /* 笑口（接住时张嘴欢呼） */
  g.strokeStyle = '#a05a2c'; g.lineWidth = 2.4; g.lineCap = 'round';
  if (catchK > 0.5) {
    g.fillStyle = '#8a4a2a';
    g.beginPath();
    g.ellipse(0, 78, 7.5, catchK * 5 + 2, 0, 0, Math.PI);
    g.closePath(); g.fill();
    g.fillStyle = '#ff9f86';
    g.beginPath(); g.ellipse(0, 82.4, 4, 1.8, 0, 0, Math.PI * 2); g.fill();
  } else {
    g.beginPath(); g.arc(0, 74, 7, Math.PI * 0.16, Math.PI * 0.84); g.stroke();
  }

  /* 宽檐草帽（帽冠 + 帽檐 + 饰带） */
  const hat = g.createLinearGradient(0, 24, 0, 52);
  hat.addColorStop(0, '#f4d488');
  hat.addColorStop(0.6, '#e0b45f');
  hat.addColorStop(1, '#c39443');
  g.fillStyle = hat;
  /* 帽檐（前微翘的宽椭圆） */
  g.beginPath();
  g.ellipse(0, 50, 34, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#a5763a'; g.lineWidth = 2.2;
  g.stroke();
  /* 帽冠（圆顶） */
  g.beginPath();
  g.moveTo(-20, 50);
  g.quadraticCurveTo(-22, 24, 0, 22);
  g.quadraticCurveTo(22, 24, 20, 50);
  g.closePath(); g.fill();
  g.strokeStyle = '#a5763a'; g.lineWidth = 2.2;
  g.stroke();
  /* 帽饰带 + 小花 */
  g.fillStyle = '#d84b3a';
  roundRect(g, -21, 42, 42, 7, 3);
  g.fill();
  g.fillStyle = '#ffd24e';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    g.beginPath(); g.arc(16 + Math.cos(a) * 3.4, 45.5 + Math.sin(a) * 3.4, 2, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#c98a12';
  g.beginPath(); g.arc(16, 45.5, 1.6, 0, Math.PI * 2); g.fill();
  /* 帽顶高光 */
  g.strokeStyle = 'rgba(255,244,200,0.8)'; g.lineWidth = 2;
  g.beginPath(); g.arc(-2, 34, 12, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
}

/* ------------------------------- 手臂与竹篮 ------------------------------- */
function drawArmsAndBasket(g, catchK, t) {
  const press = catchK * 8;   // 接住时整体下压量

  /* 双臂高举（从肩到篮沿） */
  const arm = g.createLinearGradient(0, 90, 0, 40);
  arm.addColorStop(0, '#5fae42');
  arm.addColorStop(1, '#7fcf5e');
  g.strokeStyle = arm; g.lineWidth = 15; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-22, 104);
  g.quadraticCurveTo(-44, 78, -46, 14 - press);
  g.moveTo(22, 104);
  g.quadraticCurveTo(44, 78, 46, 14 - press);
  g.stroke();
  /* 袖口 */
  g.fillStyle = '#ffd9b3';
  g.strokeStyle = '#c98a5a'; g.lineWidth = 2;
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(side * 46, 12 - press, 8, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  /* 握篮的手 */
  g.fillStyle = '#ffd9b3';
  for (const side of [-1, 1]) {
    g.beginPath();
    g.ellipse(side * 48, -2 - press, 6.5, 8, side * 0.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#c98a5a'; g.lineWidth = 1.8; g.stroke();
  }

  /* ---- 藤编竹篮（宽大篮口撑满接物区，整体高举不压草帽） ---- */
  const by = -20 - press;
  g.save();
  g.translate(0, by);

  /* 篮身阴影（投在脸上方，浅淡） */
  g.fillStyle = 'rgba(90,60,20,0.12)';
  g.beginPath(); g.ellipse(0, 26, 44, 8, 0, 0, Math.PI * 2); g.fill();

  /* 篮身（倒梯形，外扩篮口） */
  const basket = g.createLinearGradient(0, -2, 0, 34);
  basket.addColorStop(0, '#dfae62');
  basket.addColorStop(0.55, '#c98f48');
  basket.addColorStop(1, '#a56e34');
  g.fillStyle = basket;
  g.beginPath();
  g.moveTo(-52, 0);
  g.lineTo(52, 0);
  g.lineTo(42, 30);
  g.quadraticCurveTo(0, 37, -42, 30);
  g.closePath(); g.fill();
  g.strokeStyle = '#7c5127'; g.lineWidth = 2.6;
  g.stroke();

  /* 编织纹（横篾 + 交叉斜纹） */
  g.save();
  g.beginPath();
  g.moveTo(-52, 0); g.lineTo(52, 0); g.lineTo(42, 30);
  g.quadraticCurveTo(0, 37, -42, 30);
  g.closePath();
  g.clip();
  g.strokeStyle = 'rgba(110,70,30,0.5)'; g.lineWidth = 1.8;
  for (let i = 1; i < 4; i++) {
    const yy = i * 8;
    g.beginPath(); g.moveTo(-52 + yy * 0.35, yy); g.lineTo(52 - yy * 0.35, yy); g.stroke();
  }
  g.strokeStyle = 'rgba(240,210,150,0.4)'; g.lineWidth = 1.2;
  for (let i = -6; i <= 6; i++) {
    g.beginPath();
    g.moveTo(i * 9 - 3, 0);
    g.lineTo(i * 9 + 5, 34);
    g.stroke();
  }
  g.restore();

  /* 篮口沿（加厚卷边） */
  const rim = g.createLinearGradient(0, -8, 0, 4);
  rim.addColorStop(0, '#f0cf8a');
  rim.addColorStop(1, '#c08c42');
  g.fillStyle = rim;
  roundRect(g, -56, -8, 112, 12, 6);
  g.fill();
  g.strokeStyle = '#7c5127'; g.lineWidth = 2.4;
  roundRect(g, -56, -8, 112, 12, 6);
  g.stroke();
  /* 卷边高光 */
  g.strokeStyle = 'rgba(255,240,200,0.75)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-50, -5.5); g.lineTo(50, -5.5); g.stroke();

  /* 篮底加固边 */
  g.strokeStyle = '#7c5127'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-42, 29);
  g.quadraticCurveTo(0, 36, 42, 29);
  g.stroke();

  g.restore();
}
