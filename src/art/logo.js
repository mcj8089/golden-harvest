/**
 * ============================================================================
 * logo.js —— 游戏 LOGO（画布绘制，开屏 / 主菜单 / 分享卡片共用）
 * ----------------------------------------------------------------------------
 * 造型：卡通厚描边标题字 "GOLDEN HARVEST" + 金色草垛底座 + 溢出金光的竹篮
 * 金蛋 + 飞舞小蝴蝶。t 参数驱动待机动画（金蛋浮动 / 蝶翅拍动），
 * 透明底不带白框。
 * ============================================================================
 */
import { toonText } from './util.js';
import { drawItem } from './items.js';

/**
 * 绘制 LOGO
 * @param {CanvasRenderingContext2D} g
 * @param {number} x 左上 x
 * @param {number} y 左上 y
 * @param {number} w 目标宽度
 * @param {number} [t] 动画时钟（秒）
 * @param {{deco?:boolean}} [opts] 是否绘制装饰（分享卡片小尺寸可关）
 */
export function drawLogo(g, x, y, w, t = 0, opts = {}) {
  const scale = w / 660;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  /* ---- 草垛底座（金色干草堆） ---- */
  const baseY = 128;
  const baseGr = g.createLinearGradient(0, baseY - 26, 0, baseY + 26);
  baseGr.addColorStop(0, '#f0cf7e');
  baseGr.addColorStop(0.6, '#dfb45a');
  baseGr.addColorStop(1, '#a5763a');
  g.fillStyle = baseGr;
  g.beginPath();
  g.ellipse(330, baseY + 6, 300, 34, 0, 0, Math.PI * 2);
  g.fill();
  /* 干草纹 */
  g.strokeStyle = 'rgba(150,110,50,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    const cx = 330 + Math.cos(a) * 280, cy = baseY + 6 + Math.sin(a) * 30;
    g.beginPath();
    g.moveTo(330 + Math.cos(a) * 240, baseY + 6 + Math.sin(a) * 24);
    g.lineTo(cx, cy);
    g.stroke();
  }
  /* 草皮点缀 */
  g.fillStyle = '#5d9c36';
  for (const [px, py, r] of [[60, baseY + 8, 10], [170, baseY + 22, 7], [470, baseY + 24, 8], [590, baseY + 10, 10]]) {
    g.beginPath(); g.ellipse(px, py, r, r * 0.55, 0, 0, Math.PI * 2); g.fill();
  }

  /* ---- 主标题（双层描边厚字 + 微浮动） ---- */
  const bob = Math.sin(t * 1.6) * 4;
  toonText(g, 'GOLDEN', 210, 84 + bob, 78, '#ffc93f', '#5a2c0a', 15);
  toonText(g, 'HARVEST', 470, 84 + bob, 78, '#ff8a5a', '#5a2c0a', 15);
  /* 顶部高光 */
  g.save();
  g.font = '900 78px "Comic Sans MS","Comic Sans","Chalkboard SE","Microsoft YaHei",sans-serif';
  g.textAlign = 'center';
  g.globalAlpha = 0.5;
  g.fillStyle = '#fff3b0';
  g.fillText('GOLDEN', 210, 76 + bob);
  g.fillStyle = '#ffd9b0';
  g.fillText('HARVEST', 470, 76 + bob);
  g.restore();

  /* ---- 中景竹篮 + 金蛋（装饰，溢出丰收感） ---- */
  if (opts.deco !== false) {
    g.save();
    g.translate(596, baseY - 34);
    /* 篮身 */
    const basket = g.createLinearGradient(0, -6, 0, 34);
    basket.addColorStop(0, '#dfae62');
    basket.addColorStop(0.55, '#c98f48');
    basket.addColorStop(1, '#a56e34');
    g.fillStyle = basket;
    g.beginPath();
    g.moveTo(-44, 0); g.lineTo(44, 0);
    g.lineTo(34, 30); g.quadraticCurveTo(0, 36, -34, 30);
    g.closePath(); g.fill();
    g.strokeStyle = '#7c5127'; g.lineWidth = 2.6; g.stroke();
    /* 编织纹 */
    g.save();
    g.beginPath();
    g.moveTo(-44, 0); g.lineTo(44, 0); g.lineTo(34, 30);
    g.quadraticCurveTo(0, 36, -34, 30); g.closePath();
    g.clip();
    g.strokeStyle = 'rgba(110,70,30,0.5)'; g.lineWidth = 1.8;
    for (let i = 1; i < 4; i++) {
      const yy = i * 8;
      g.beginPath(); g.moveTo(-44 + yy * 0.3, yy); g.lineTo(44 - yy * 0.3, yy); g.stroke();
    }
    g.restore();
    /* 篮口沿 */
    const rim = g.createLinearGradient(0, -8, 0, 3);
    rim.addColorStop(0, '#f0cf8a'); rim.addColorStop(1, '#c08c42');
    g.fillStyle = rim;
    g.beginPath();
    g.roundRect ? g.roundRect(-48, -8, 96, 11, 5.5) : g.rect(-48, -8, 96, 11);
    g.fill();
    g.strokeStyle = '#7c5127'; g.lineWidth = 2.2; g.stroke();
    /* 篮中金蛋（浮动待机，直接复用道具造型） */
    const float = Math.sin(t * 2.1) * 3;
    drawItem(g, 'egg', -34, -26 + float, 30, t);
    drawItem(g, 'egg', -2, -38 - float, 34, t + 1.3);
    g.restore();

    /* ---- 右上小蝴蝶（待机拍翅） ---- */
    const bx = 622 + Math.sin(t * 1.9) * 6;
    const by = baseY - 88 + Math.cos(t * 2.3) * 5;
    const flap = Math.sin(t * 11);
    g.save();
    g.translate(bx, by);
    for (const dir of [-1, 1]) {
      g.save();
      g.scale(dir * (0.5 + Math.abs(flap) * 0.5), 1);
      g.fillStyle = '#ff8a5a';
      g.beginPath(); g.ellipse(8, -4, 10, 7, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(6, 4, 6.5, 5, -0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffd24e';
      g.beginPath(); g.ellipse(9, -4, 4.5, 3, 0.5, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.fillStyle = '#4a3626';
    g.beginPath(); g.ellipse(0, 0, 2.2, 7, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  g.restore();
}
