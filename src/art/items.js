/**
 * ============================================================================
 * items.js —— 掉落道具（金蛋 / 蜂蜜罐 / 金南瓜，全新原创造型）
 * ----------------------------------------------------------------------------
 * 设计坐标空间 60x60（与原作道具碰撞盒同尺寸），按 drawItem 传入的 size 缩放。
 *   egg     金蛋 +1     —— 温润金壳蛋 + 高光 + 星芒闪点
 *   honey   蜂蜜罐 +5   —— 玻璃罐 + 木质圆盖 + 蜂巢标签 + 垂滴蜜痕
 *   pumpkin 金南瓜 +10  —— 金色南瓜 + 瓣沟立体阴影 + 翠绿藤叶 + 光环
 * 全部为分层实心材质：多段渐变、投影、边缘光，拒绝几何拼接。
 * ============================================================================
 */

/** 三种道具的绘制函数表 */
const PAINTER = {
  egg: drawEgg,
  honey: drawHoney,
  pumpkin: drawPumpkin,
};

/**
 * 绘制道具
 * @param {CanvasRenderingContext2D} g
 * @param {'egg'|'honey'|'pumpkin'} type 道具类型
 * @param {number} x 碰撞盒左上 x（世界坐标）
 * @param {number} y 碰撞盒左上 y
 * @param {number} size 盒边长（原作 60*B）
 * @param {number} [t] 全局时钟（秒，用于微光呼吸）
 */
export function drawItem(g, type, x, y, size, t = 0) {
  const painter = PAINTER[type];
  if (!painter) return;
  const s = size / 60;
  g.save();
  g.translate(x + size / 2, y + size / 2);
  g.scale(s, s);
  painter(g, t);
  g.restore();
}

/** 通用：道具落地投影（下落时投在正下方的小暖影，随高度减小） */
export function drawItemShadow(g, x, yBottom, size, strength) {
  const r = size * 0.42;
  g.save();
  g.globalAlpha = strength * 0.28;
  g.fillStyle = '#3a5a20';
  g.beginPath();
  g.ellipse(x, yBottom, r, r * 0.32, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* ------------------------------- 金蛋 ------------------------------- */
function drawEgg(g, t) {
  /* 底影 */
  g.fillStyle = 'rgba(120,80,10,0.25)';
  g.beginPath(); g.ellipse(0, 24, 17, 5, 0, 0, Math.PI * 2); g.fill();

  /* 金色蛋体（上窄下宽卵形） */
  const shell = g.createRadialGradient(-8, -10, 4, 0, 2, 30);
  shell.addColorStop(0, '#fff3b8');
  shell.addColorStop(0.45, '#ffd24e');
  shell.addColorStop(0.82, '#f0a81e');
  shell.addColorStop(1, '#c87f10');
  g.fillStyle = shell;
  g.beginPath();
  g.moveTo(0, -25);
  g.bezierCurveTo(15, -25, 21, -4, 20, 8);
  g.bezierCurveTo(19, 20, 11, 26, 0, 26);
  g.bezierCurveTo(-11, 26, -19, 20, -20, 8);
  g.bezierCurveTo(-21, -4, -15, -25, 0, -25);
  g.closePath();
  g.fill();
  g.strokeStyle = '#a5640e'; g.lineWidth = 2.2;
  g.stroke();

  /* 高光斑 + 反光 */
  g.fillStyle = 'rgba(255,252,225,0.95)';
  g.beginPath(); g.ellipse(-8, -10, 6, 9, -0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,250,215,0.55)';
  g.beginPath(); g.ellipse(-3, 2, 2.6, 5, -0.3, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(140,90,10,0.35)'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(6, 10, 12, Math.PI * 0.15, Math.PI * 0.75); g.stroke();

  /* 星芒闪点（呼吸） */
  const tw = 0.6 + Math.sin(t * 5) * 0.4;
  g.save();
  g.globalAlpha = Math.max(0.15, tw);
  g.fillStyle = '#fffef0';
  drawSparkle(g, 10, -14, 4.6);
  g.restore();
}

/* ------------------------------- 蜂蜜罐 ------------------------------- */
function drawHoney(g, t) {
  /* 底影 */
  g.fillStyle = 'rgba(120,80,10,0.25)';
  g.beginPath(); g.ellipse(0, 25, 18, 5, 0, 0, Math.PI * 2); g.fill();

  /* 玻璃罐身（圆角方罐，琥珀蜜色渐变） */
  const jar = g.createLinearGradient(-16, 0, 18, 0);
  jar.addColorStop(0, '#e8963c');
  jar.addColorStop(0.35, '#ffc25e');
  jar.addColorStop(0.65, '#f5a83e');
  jar.addColorStop(1, '#c8741e');
  g.fillStyle = jar;
  roundRectPath(g, -17, -12, 34, 37, 8);
  g.fill();
  g.strokeStyle = '#96560f'; g.lineWidth = 2.2;
  roundRectPath(g, -17, -12, 34, 37, 8);
  g.stroke();

  /* 罐内蜜面（顶部液面亮带） */
  g.fillStyle = 'rgba(255,220,130,0.75)';
  roundRectPath(g, -14, -9, 28, 6, 3);
  g.fill();

  /* 木盖（圆顶 + 木纹） */
  const lid = g.createLinearGradient(0, -26, 0, -10);
  lid.addColorStop(0, '#dfae62');
  lid.addColorStop(0.6, '#c08c42');
  lid.addColorStop(1, '#9a6a30');
  g.fillStyle = lid;
  g.beginPath();
  g.ellipse(0, -12, 20, 7, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-20, -12);
  g.quadraticCurveTo(-19, -26, 0, -26);
  g.quadraticCurveTo(19, -26, 20, -12);
  g.closePath();
  g.fill();
  g.strokeStyle = '#7c5127'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(0, -12, 20, 7, 0, 0, Math.PI * 2); g.stroke();
  /* 盖布（奶油色罩布边） */
  g.strokeStyle = 'rgba(255,244,215,0.9)'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-19, -14);
  g.quadraticCurveTo(0, -8, 19, -14);
  g.stroke();

  /* 蜂巢六角标签 */
  g.save();
  g.translate(0, 8);
  g.fillStyle = '#fff3cf';
  g.strokeStyle = '#c98a12'; g.lineWidth = 2;
  hexPath(g, 0, 0, 10.5);
  g.fill(); g.stroke();
  g.fillStyle = 'rgba(230,160,40,0.9)';
  hexPath(g, 0, 0, 6);
  g.fill();
  g.fillStyle = '#8a5a10';
  g.beginPath(); g.arc(0, 0, 2, 0, Math.PI * 2); g.fill();
  g.restore();

  /* 玻璃高光 + 垂滴蜜痕 */
  g.fillStyle = 'rgba(255,255,240,0.5)';
  roundRectPath(g, -13, -6, 5, 22, 2.5);
  g.fill();
  g.fillStyle = 'rgba(255,228,150,0.85)';
  g.beginPath();
  g.moveTo(10, -6);
  g.quadraticCurveTo(12.5, 2, 11, 8);
  g.quadraticCurveTo(9.5, 11, 8.4, 8);
  g.quadraticCurveTo(8, 0, 10, -6);
  g.closePath();
  g.fill();

  /* 微光闪点 */
  const tw = 0.55 + Math.sin(t * 4.4 + 1.6) * 0.45;
  g.save();
  g.globalAlpha = Math.max(0.12, tw);
  g.fillStyle = '#fffef0';
  drawSparkle(g, 14, -18, 4);
  g.restore();
}

/* ------------------------------- 金南瓜 ------------------------------- */
function drawPumpkin(g, t) {
  /* 传奇光环（缓慢呼吸的金色光晕） */
  const glow = g.createRadialGradient(0, 0, 6, 0, 0, 32);
  const gp = 0.3 + Math.sin(t * 3.2) * 0.14;
  glow.addColorStop(0, `rgba(255,214,90,${gp})`);
  glow.addColorStop(1, 'rgba(255,214,90,0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, 32, 0, Math.PI * 2); g.fill();

  /* 底影 */
  g.fillStyle = 'rgba(120,80,10,0.25)';
  g.beginPath(); g.ellipse(0, 25, 19, 5.5, 0, 0, Math.PI * 2); g.fill();

  /* 瓣沟底层（深金侧瓣，先画最外层营造立体） */
  const drawLobe = (cx, rx, c0, c1) => {
    const lg = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
    lg.addColorStop(0, c1);
    lg.addColorStop(0.5, c0);
    lg.addColorStop(1, c1);
    g.fillStyle = lg;
    g.beginPath(); g.ellipse(cx, 2, rx, 21, 0, 0, Math.PI * 2); g.fill();
  };
  drawLobe(-13, 9, '#f5b93a', '#c07a10');
  drawLobe(13, 9, '#f5b93a', '#c07a10');
  drawLobe(-7, 10, '#ffd45e', '#cf8a14');
  drawLobe(7, 10, '#ffd45e', '#cf8a14');

  /* 中瓣（主体，最亮） */
  const mid = g.createLinearGradient(-9, -18, 9, 20);
  mid.addColorStop(0, '#ffeb9e');
  mid.addColorStop(0.45, '#ffcf54');
  mid.addColorStop(1, '#e09a1e');
  g.fillStyle = mid;
  g.beginPath(); g.ellipse(0, 2, 10.5, 21.5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a5640e'; g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(0, 2, 10.5, 21.5, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(150,90,10,0.55)'; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(-13, 2, 9, 21, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(13, 2, 9, 21, 0, 0, Math.PI * 2); g.stroke();

  /* 瓣间外轮廓描边（整合所有瓣） */
  g.strokeStyle = '#a5640e'; g.lineWidth = 2.2;
  g.beginPath(); g.ellipse(0, 2, 22.5, 21.5, 0, 0, Math.PI * 2); g.stroke();

  /* 藤蔓卷须 + 叶片瓜蒂 */
  g.strokeStyle = '#4d8f2e'; g.lineWidth = 3.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -19); g.quadraticCurveTo(2, -27, 8, -28); g.stroke();
  g.strokeStyle = '#4d8f2e'; g.lineWidth = 2;
  g.beginPath(); g.arc(11, -25, 3.4, Math.PI * 0.9, Math.PI * 2.2); g.stroke();
  /* 叶 */
  const leaf = g.createLinearGradient(-12, -32, -2, -22);
  leaf.addColorStop(0, '#7fcf5e');
  leaf.addColorStop(1, '#4d9434');
  g.fillStyle = leaf;
  g.beginPath();
  g.moveTo(-2, -24);
  g.quadraticCurveTo(-14, -34, -17, -25);
  g.quadraticCurveTo(-12, -19, -2, -24);
  g.closePath();
  g.fill();
  g.strokeStyle = '#3d7d28'; g.lineWidth = 1.4;
  g.stroke();

  /* 高光与闪点 */
  g.fillStyle = 'rgba(255,252,225,0.9)';
  g.beginPath(); g.ellipse(-5, -8, 3.4, 6.5, -0.4, 0, Math.PI * 2); g.fill();
  const tw = 0.55 + Math.sin(t * 5.4) * 0.45;
  g.save();
  g.globalAlpha = Math.max(0.15, tw);
  g.fillStyle = '#fffef0';
  drawSparkle(g, 15, -12, 5);
  drawSparkle(g, -16, 8, 3.4);
  g.restore();
}

/* ------------------------------- 通用小件 ------------------------------- */

/** 四芒星闪点 */
function drawSparkle(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  g.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  g.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  g.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  g.fill();
}

/** 正六边形路径 */
function hexPath(g, cx, cy, r) {
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 3;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.closePath();
}

/** 圆角矩形路径（本地兜底，避免循环依赖 util） */
function roundRectPath(g, x, y, w, h, r) {
  if (r > w / 2) r = w / 2;
  if (r > h / 2) r = h / 2;
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
