/**
 * ============================================================================
 * effects.js —— 特效层（星尘迸溅 / 金光爆裂 / 分数飘字 / 震屏 / 引导光环）
 * ----------------------------------------------------------------------------
 * 纯表现层，不影响任何判定：
 *   · sparkle  接住金蛋的星尘迸溅（四芒星粒子）
 *   · burst    接住蜂蜜/金南瓜的金光爆裂（光瓣粒子 + 冲击环）
 *   · popup    加分飘字（卡通描边字上浮）
 *   · ring     冲击环 / 引导跟随光环（guideOwn 标记归引导层管理）
 *   · shake    屏幕微震（衰减正弦）
 * 全部粒子为设计化造型（四芒星/光瓣/柔光圆），无几何占位。
 * ============================================================================
 */
import { rand, clamp, lerp } from './util.js';
import { toonText } from './util.js';

class FXImpl {
  constructor() {
    this.parts = [];      // 粒子
    this.popups = [];     // 飘字
    this.rings = [];      // 环
    this.shakeT = 0;      // 震屏剩余
    this.shakeMag = 0;
    this.t = 0;           // 全局时钟
  }

  /** 清空全部特效（新回合开始） */
  clear() {
    this.parts.length = 0;
    this.popups.length = 0;
    this.rings.length = 0;
    this.shakeT = 0;
  }

  update(dt) {
    this.t += dt;
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.ttl -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.rot += p.vr * dt;
      if (p.ttl <= 0) this.parts.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.ttl -= dt;
      p.y -= p.rise * dt;
      if (p.ttl <= 0) this.popups.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.ttl -= dt;
      if (r.follow) { r.x = r.follow.x; r.y = r.follow.y; }
      if (r.ttl <= 0) this.rings.splice(i, 1);
    }
  }

  /* ------------------------------- 发射器 ------------------------------- */

  /** 屏幕震动 */
  shake(mag) { this.shakeT = 0.28; this.shakeMag = mag; }

  /** 震屏偏移 */
  shakeOffset() {
    if (this.shakeT <= 0) return { x: 0, y: 0 };
    const k = this.shakeT / 0.28;
    return {
      x: Math.sin(this.t * 68) * this.shakeMag * k,
      y: Math.cos(this.t * 53) * this.shakeMag * k * 0.7,
    };
  }

  /** 分数飘字 */
  popup(x, y, text, color, size = 40) {
    this.popups.push({ x, y, text, color, size, ttl: 0.9, life: 0.9, rise: 62 });
  }

  /** 冲击环 / 引导光环（follow 提供实时中心） */
  spawnRing(x, y, opt = {}) {
    this.rings.push({
      x, y,
      r0: opt.r0 != null ? opt.r0 : 10,
      r1: opt.r != null ? opt.r : 52,
      color: opt.color || '#ffd24e',
      ttl: opt.ttl || 0.4, life: opt.ttl || 0.4,
      follow: opt.follow || null, guideOwn: !!opt.guideOwn,
    });
  }

  /** 星尘迸溅（接住金蛋） */
  spawnSparkle(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 210);
      this.parts.push({
        type: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        g: 240, rot: rand(0, 6), vr: rand(-6, 6),
        size: rand(4, 8.5), ttl: rand(0.34, 0.62), life: 0.62,
        color: ['#ffd24e', '#fff3b0', '#ffb020'][i % 3],
      });
    }
  }

  /** 金光爆裂（接住大件：光瓣 + 柔光圆） */
  spawnBurst(x, y, count = 22) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(90, 300);
      const petal = i % 2 === 0;
      this.parts.push({
        type: petal ? 'petal' : 'glow', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
        g: 300, rot: rand(0, 6), vr: rand(-8, 8),
        size: petal ? rand(5, 10) : rand(7, 13), ttl: rand(0.4, 0.75), life: 0.75,
        color: ['#ffcf54', '#ffeb9e', '#ffb020', '#fff6cf'][i % 4],
      });
    }
  }

  /* ------------------------------- 绘制 ------------------------------- */

  draw(g) {
    /* 粒子 */
    for (const p of this.parts) {
      const k = clamp(p.ttl / p.life, 0, 1);
      g.save();
      g.globalAlpha = k;
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.type === 'spark') {
        const r = p.size * (0.5 + k * 0.5);
        g.beginPath();
        g.moveTo(0, -r);
        g.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
        g.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
        g.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
        g.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
        g.fill();
      } else if (p.type === 'petal') {
        g.beginPath();
        g.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.size);
        gr.addColorStop(0, p.color);
        gr.addColorStop(1, 'rgba(255,220,120,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(0, 0, p.size, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    /* 环 */
    for (const r of this.rings) {
      const k = 1 - clamp(r.ttl / r.life, 0, 1);
      const rad = lerp(r.r0, r.r1, k);
      g.save();
      g.globalAlpha = (1 - k) * 0.9;
      g.strokeStyle = r.color;
      g.lineWidth = 4.5 * (1 - k) + 1.5;
      g.beginPath(); g.arc(r.x, r.y, rad, 0, Math.PI * 2); g.stroke();
      g.restore();
    }

    /* 飘字 */
    for (const p of this.popups) {
      const k = clamp(p.ttl / p.life, 0, 1);
      g.save();
      g.globalAlpha = Math.min(1, k * 2);
      const pop = 1 + Math.max(0, k - 0.75) * 1.6;   // 出生弹跳
      g.translate(p.x, p.y);
      g.scale(pop, pop);
      toonText(g, p.text, 0, 0, p.size, p.color, '#5a2c0a', p.size / 6);
      g.restore();
    }
  }
}

export const FX = new FXImpl();
