/**
 * ============================================================================
 * guide.js —— 玩法引导动画（分步新手教学 + 实时交互提示）
 * ----------------------------------------------------------------------------
 * 首局开始时分步教学（进度式披露，完成动作后自动进入下一步）：
 *   第 1 步 接金蛋：慢速演示金蛋从天而降，卡通手指向落点提示"移到这里"，
 *           玩家真实滑动农夫接住后进入下一步（教学即实战手感）
 *   第 2 步 稀有好物：蜂蜜罐(+5) 与金南瓜(+10) 实物展示卡（信息步）
 *   第 3 步 规则卡：15 秒限时 / 越后越快（信息步）
 * 教学期间冻结倒计时与自动出生，道具动画与接取判定真实运行。
 * 支持跳过；设置中可重看。所有引导元素（手套/光环/气泡/徽章）均为
 * 设计化完整造型，复用游戏内道具绘制，无几何占位。
 * ============================================================================
 */
import { W, H, clamp, lerp, ease } from '../art/util.js';
import { toonText, roundRect } from '../art/util.js';
import { t } from '../../config/locales.js';
import { drawItem } from '../art/items.js';

export class Guide {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.step = 0;
    this.t = 0;                  // 步骤内时钟
    this.demoItem = null;        // 当前演示道具
    this.spawnDelay = 0;         // 演示道具出场倒计时
    this._tapped = false;
    this._onFinish = null;
    this.hand = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, press: 0 };
    /* 全局点按监听：跳过区优先，信息步推进 */
    game.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      const r = game.canvas.getBoundingClientRect();
      const px = (e.clientX - r.left) * (W / r.width);
      const py = (e.clientY - r.top) * (H / r.height);
      if (Math.abs(px - (W - 108)) < 66 && Math.abs(py - (H - 52)) < 24) {
        this._finishSkip();
        return;
      }
      this._tapped = true;
    }, { passive: true });
  }

  /** 引擎事件通知 */
  notify(event, data) {
    if (!this.active) return;
    if (event === 'catch' && this.step === 0 && data.item === this.demoItem
        && data.item.type === 'egg') {
      /* 教学第 1 步完成：真实接住演示金蛋 */
      setTimeout(() => this._next(), 700);
      this.demoItem = null;
    }
  }

  /** 开始教学（首局自动 / 设置重看） */
  start(onFinish = null) {
    const g = this.game;
    this.active = true;
    this.step = 0;
    this.t = 0;
    this.demoItem = null;
    this.spawnDelay = 0.7;
    this._onFinish = onFinish;
    /* 冻结倒计时与自动出生（教学即实战：动画/判定照常跑） */
    g.startRound();
    g.tutorialFreeze = true;
    g.items = [];
  }

  stop() {
    this.active = false;
    this.game.tutorialFreeze = false;
    this.game.clearGuideRings();
  }

  _next() {
    this.step++;
    this.t = 0;
    this._tapped = false;
    this.spawnDelay = this.step === 0 ? 0.5 : 0;
    if (this.step >= 3) this._finish();
  }

  _finish() {
    const cb = this._onFinish;
    this._onFinish = null;
    this.stop();
    cb && cb();
  }

  _finishSkip() {
    const cb = this._onFinish;
    this._onFinish = null;
    this.stop();
    cb && cb();
  }

  update(dt) {
    if (!this.active) return;
    this.t += dt;
    const g = this.game;

    /* 演示道具丢失（落地/被接）后按步骤需要重新出场 */
    if (this.step === 0) {
      if (!this.demoItem || !g.items.includes(this.demoItem)) {
        this.spawnDelay -= dt;
        if (this.spawnDelay <= 0) {
          this.spawnDelay = 999;   // 出一次就停，等它退场后再补
          this.demoItem = this._spawnDemo('egg', this._demoX());
        }
      }
    }

    switch (this.step) {
      case 0: { /* 接金蛋：手指移向落点 */
        if (this.demoItem) {
          this.hand.tx = this.demoItem.x + this.demoItem.size / 2;
          this.hand.ty = g.playerY - 66;
        }
        this.hand.x = lerp(this.hand.x, this.hand.tx, 1 - Math.pow(0.02, dt));
        this.hand.y = lerp(this.hand.y, this.hand.ty, 1 - Math.pow(0.02, dt));
        if (this.demoItem && !g.fxHasGuideRing()) {
          g.spawnGuideRing(this.demoItem);
        }
        break;
      }
      case 1: { /* 稀有好物：信息步 */
        if (this.t > 5.2 || (this.t > 1 && this._tapped)) { this._tapped = false; this._next(); }
        break;
      }
      case 2: { /* 规则卡：信息步 */
        if (this.t > 6 || (this.t > 0.8 && this._tapped)) { this._tapped = false; this._next(); }
        break;
      }
    }
  }

  /** 演示落点：主菜单中心偏右（玩家必须真实移动一段距离） */
  _demoX() {
    return clamp(W / 2 + 170, 80, W - 80);
  }

  /** 生成演示道具（慢速下落，便于追上） */
  _spawnDemo(type, x) {
    const g = this.game;
    const it = g.spawnDemoItem(type, x);
    g.spawnGuideRing(it);
    return it;
  }

  /** 绘制引导覆盖层 */
  draw(g) {
    if (!this.active) return;
    const steps = this._stepTexts();
    const s = steps[this.step];

    /* --- 气泡文案（木牌底 + 尾巴，弹出动画） --- */
    if (s) {
      const bw = 740, bh = 120;
      const bx = W / 2 - bw / 2, by = H - bh - 88;
      const pop = ease.outBack(clamp(this.t / 0.35, 0, 1));
      g.save();
      g.translate(W / 2, by + bh / 2);
      g.scale(pop, pop);
      g.translate(-W / 2, -(by + bh / 2));
      g.fillStyle = 'rgba(40,22,6,0.5)';
      roundRect(g, bx + 4, by + 6, bw, bh, 20); g.fill();
      const grad = g.createLinearGradient(0, by, 0, by + bh);
      grad.addColorStop(0, '#fff3d9');
      grad.addColorStop(1, '#f3ddb2');
      g.fillStyle = grad;
      roundRect(g, bx, by, bw, bh, 20); g.fill();
      g.strokeStyle = '#a5642f'; g.lineWidth = 4;
      roundRect(g, bx, by, bw, bh, 20); g.stroke();
      /* 尾巴 */
      g.fillStyle = '#fff3d9';
      g.beginPath();
      g.moveTo(W / 2 - 22, by + bh - 2);
      g.lineTo(W / 2 + 22, by + bh - 2);
      g.lineTo(W / 2, by + bh + 26);
      g.closePath(); g.fill();
      g.strokeStyle = '#a5642f';
      g.beginPath();
      g.moveTo(W / 2 - 22, by + bh - 3); g.lineTo(W / 2, by + bh + 26); g.lineTo(W / 2 + 22, by + bh - 3);
      g.stroke();
      g.fillStyle = '#fff3d9';
      g.fillRect(W / 2 - 20, by + bh - 6, 40, 6);
      /* 步骤徽章 */
      g.fillStyle = '#e85d4a';
      roundRect(g, bx + 18, by + 16, 74, 30, 15); g.fill();
      toonText(g, `${t('tutStep')} ${this.step + 1}/3`, bx + 55, by + 37, 16, '#ffffff', '#8a1f14', 3);
      /* 标题 + 正文 */
      toonText(g, s.title, W / 2 + 30, by + 44, 27, '#c03828', '#5a2c0a', 4.5);
      g.font = '600 21px "Comic Sans MS","Comic Sans","Microsoft YaHei",sans-serif';
      g.fillStyle = '#5a3a18';
      g.textAlign = 'center';
      g.fillText(s.text, W / 2 + 24, by + 88);
      g.textAlign = 'left';
      g.restore();
    }

    /* --- 第 1 步：手指光标 + "移到这里" 提示 --- */
    if (this.step === 0) {
      this._drawHand(g, this.hand.x, this.hand.y, 1, Math.max(0, Math.sin(this.t * 3)) * 0.5);
      const pulse = 0.6 + Math.sin(this.t * 4) * 0.4;
      g.save();
      g.globalAlpha = pulse;
      toonText(g, t('tutMoveHere'), this.hand.tx, this.hand.ty + 66, 22, '#ffd24e', '#5a2c0a', 4);
      g.restore();
    }

    /* --- 第 2 步：稀有好物展示（复用游戏内道具造型） --- */
    if (this.step === 1) {
      const cy = H - 300;
      const bob = Math.sin(this.t * 2.2) * 5;
      g.save();
      g.translate(W / 2 - 110, cy + bob);
      drawItem(g, 'honey', -34, -34, 68, this.t);
      g.restore();
      g.save();
      g.translate(W / 2 + 110, cy - bob);
      drawItem(g, 'pumpkin', -38, -38, 76, this.t);
      g.restore();
      toonText(g, '+5', W / 2 - 110, cy + 74, 34, '#ffb057', '#5a2c0a', 5);
      toonText(g, '+10', W / 2 + 110, cy + 78, 38, '#ffe27a', '#5a2c0a', 5);
    }

    /* --- 跳过按钮（右下角木牌） --- */
    const skx = W - 108, sky = H - 52;
    g.fillStyle = '#a5642f';
    roundRect(g, skx - 62, sky - 20, 124, 40, 20); g.fill();
    g.strokeStyle = '#5a2c0a'; g.lineWidth = 3;
    roundRect(g, skx - 62, sky - 20, 124, 40, 20); g.stroke();
    toonText(g, t('tutSkip'), skx, sky + 8, 21, '#fff3d9', '#5a2c0a', 3.4);
  }

  /** 卡通手套光标（掌心 + 指缝 + 袖口，按压下压） */
  _drawHand(g, x, y, s, press) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.rotate(press * 0.06);
    /* 光环脉冲 */
    g.strokeStyle = `rgba(255,201,63,${0.55 + press * 0.35})`;
    g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, 34 + press * 8, 0, Math.PI * 2); g.stroke();
    /* 袖口 */
    g.fillStyle = '#4fb2e5';
    g.strokeStyle = '#1f6f9c'; g.lineWidth = 3;
    roundRect(g, -20, 26, 40, 22, 9); g.fill(); g.stroke();
    /* 掌 + 手指 */
    g.fillStyle = '#ffd9b3';
    g.strokeStyle = '#c98a5a'; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-16, 30);
    g.quadraticCurveTo(-24, 8, -16, -4);
    g.quadraticCurveTo(-20, -18, -10, -19);
    g.quadraticCurveTo(-11, -30, -2, -28);
    g.quadraticCurveTo(0, -36, 8, -30);
    g.quadraticCurveTo(14, -34, 16, -24);
    g.quadraticCurveTo(24, -22, 22, -8);
    g.quadraticCurveTo(26, 12, 16, 28);
    g.quadraticCurveTo(0, 40, -16, 30);
    g.closePath();
    g.fill(); g.stroke();
    /* 指缝 */
    g.strokeStyle = 'rgba(180,120,70,0.6)'; g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-9, -18); g.quadraticCurveTo(-7, -6, -8, 4);
    g.moveTo(0, -26); g.quadraticCurveTo(1, -12, 0, 0);
    g.moveTo(9, -26); g.quadraticCurveTo(10, -12, 9, 0);
    g.stroke();
    g.restore();
  }

  _stepTexts() {
    return [
      { title: t('tut1Title'), text: t('tut1Text') },
      { title: t('tut2Title'), text: t('tut2Text') },
      { title: t('tut3Title'), text: t('tut3Text') },
    ];
  }
}
