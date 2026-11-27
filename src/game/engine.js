/**
 * ============================================================================
 * engine.js —— 游戏引擎（核心循环严格对齐原作「接金币」yxmb/48）
 * ----------------------------------------------------------------------------
 * 白名单机制（1:1 复刻原作内联脚本的节奏与判定，禁止改动）：
 *   ① 逻辑拍制：100ms 一拍（原作 setInterval 100），渲染层帧内插值平滑。
 *   ② 生成循环：h=5 → 每 5 拍（500ms）生成 2 个道具（原作 chansheng）；
 *      x = round(random*(canvasW-60B))，y = -round(random*300)；
 *      成对生成时第 2 个与第 1 个 x 间距 ≥ 30（原作 while 重摇）。
 *   ③ 类型抽样：k=round(random*100)：k<90 → 金蛋+1；k<97 → 蜂蜜+5；
 *      否则 → 金南瓜+10（原作三档 q=1/2/3）。
 *   ④ 速度阶段（原作 sudukongzhi）：剩余 >10s → 30 px/拍；>5s → 50；
 *      ≤5s → 60（首拍 remainTime 未定义时走 else 分支，行为一致）。
 *   ⑤ 命中判定：玩家盒(123B x 213B) 与道具盒(60B) 全精灵 AABB 相交 →
 *      加分并令道具 y += 200 坠出屏外（原作 jianche + y+=200）。
 *   ⑥ 操作手感：鼠标/手指即点即到（无惯性），左右钳位规则与原作一致
 *      （x+playerW>=W → 贴右；x<=playerW/2 → 归 0）。
 *   ⑦ 单局 15 秒：remainTime = 15 - floor(已过秒数)，为 0 即结束。
 * 体验增强（不改变核心玩法）：接住星尘/金光特效、飘字、道具落地闷响、
 *   最后 5 秒滴答、时间到号角与结算。
 * ============================================================================
 */
import { GAME_CONFIG } from '../../config/game.config.js';
import { LEVELS } from '../../config/levels.js';
import { W, H, clamp, lerp } from '../art/util.js';
import { drawScene, updateScene, drawCritters } from '../art/scene.js';
import { drawFarmer, FARMER_W, FARMER_H } from '../art/farmer.js';
import { drawItem } from '../art/items.js';
import { FX } from '../art/effects.js';
import { HUD } from '../art/hud.js';
import { Audio2 } from '../core/audio.js';
import { t } from '../../config/locales.js';

const GP = GAME_CONFIG.gameplay;
const FXC = GAME_CONFIG.fx;

/** 单个下落道具（与原作 tu[i] 对应） */
class FallItem {
  constructor(type, x, y) {
    this.type = type;
    this.size = LEVELS.items[type].size;
    this.score = LEVELS.items[type].score;
    this.x = x;
    this.y = y;
    this.prevY = y;          // 渲染插值用（上一拍 y）
    this.caught = false;     // 已被接住（坠场途中）
    this.demo = false;       // 教学演示道具（慢速下落）
    this.dead = false;
  }
}

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{onGameOver?:function, onEvent?:function}} cbs
   */
  constructor(canvas, cbs = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cbs = cbs;
    this.guide = null;         // 由 main 注入

    /* ---- 状态 ---- */
    this.phase = 'menu';       // menu | play | ending | over
    this.paused = false;
    this.items = [];           // 场上道具（原作 tu 数组）
    this.score = 0;
    this.remainTime = null;    // 原作首拍为未定义 → 复刻为 null
    this.stats = { eggs: 0, honey: 0, pumpkins: 0, missed: 0 };

    /* ---- 玩家（原作 sprite） ---- */
    this.playerW = GP.playerW;
    this.playerH = GP.playerH;
    this.playerX = (W - this.playerW) / 2;
    this.playerY = H - this.playerH;
    this.catchFx = 0;          // 接住动作时钟（0-1）
    this.lean = 0;             // 移动倾斜量

    /* ---- 逻辑拍（原作 interval 100ms） ---- */
    this.tickMs = GP.tickMs;
    this.acc = 0;              // 拍内累计（渲染插值）
    this.shi = 0;              // 拍计数（原作 shi）
    this.chi = 0;              // 生成轮次（原作 chi）
    this.h = 20;               // 生成间隔拍数（原作 h，首拍被 sudukongzhi 置 5）
    this.sudu = 10;            // 当前下落速度（原作 sudu，初值 10）
    this.elapsedMs = 0;        // 回合计时
    this.lastWholeSec = null;  // 滴答音判定
    this.menuAcc = 0;          // 菜单氛围生成计时
    this.endingT = 0;

    this.hud = new HUD();
    this.tutorialFreeze = false;   // 引导教学期间冻结倒计时与自动出生

    /* ---- 输入：pointermove 即点即到（桌面鼠标 + 移动触控统一） ---- */
    this._activePointer = null;
    canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    canvas.addEventListener('pointerdown', (e) => {
      /* 触屏：手指按下即定位（补齐部分机型拖动前不触发 move 的行为） */
      if (e.pointerType !== 'mouse') { this._activePointer = e.pointerId; this.onPointerMove(e); }
    });

    /* ---- 主循环：RAF 渲染 + 固定 100ms 逻辑拍 ---- */
    this._last = performance.now();
    this._raf = null;
    this._loop = (now) => {
      this._raf = requestAnimationFrame(this._loop);   // 先排下一帧：单帧异常不断链
      let dt = (now - this._last) / 1000;
      this._last = now;
      if (dt > 0.25) dt = 0.25;   // 后台切回保护
      try {
        this.update(dt);
        this.draw();
      } catch (e) { console.error('[loop]', e); }
    };
  }

  /** 启动主循环（main.js 在开屏结束后调用） */
  start() {
    if (!this._raf) this._raf = requestAnimationFrame(this._loop);
  }

  stop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _track(ev, data) { this.cbs.onEvent && this.cbs.onEvent(ev, data); }

  /* ============================ 回合控制 ============================ */

  /** 开始新回合 */
  startRound() {
    this.phase = 'play';
    this.paused = false;
    this.items = [];
    this.score = 0;
    this.remainTime = null;          // 对齐原作首拍未定义行为
    this.elapsedMs = 0;
    this.lastWholeSec = null;
    this.stats = { eggs: 0, honey: 0, pumpkins: 0, missed: 0 };
    this.shi = 0;
    this.chi = 0;
    this.h = 20;                     // 原作初值，首拍逻辑内置为 5
    this.sudu = 10;                  // 原作初值
    this.acc = 0;
    this.playerX = (W - this.playerW) / 2;
    this.catchFx = 0;
    FX.clear();
    this.hud.setScore(0);
    this.hud.setTime(1);
    Audio2.play('round_start');
    Audio2.music('bgm_play');
    this._track('round_start', {});
  }

  /** 回到主菜单（背景保持园景 + 氛围掉落） */
  toMenu() {
    this.phase = 'menu';
    this.paused = false;
    this.items = [];
    this.menuAcc = 0;
    FX.clear();
    Audio2.music('bgm_menu');
  }

  pause() { if (this.phase === 'play') this.paused = true; }
  resume() { this.paused = false; this._last = performance.now(); }

  /** 时间到 → 短暂收尾 → 结算 */
  _endTimeUp() {
    this.phase = 'ending';
    this.endingT = 0;
    Audio2.play('time_up');
    this._track('round_end', { score: this.score, ...this.stats });
  }

  /* ============================ 输入 ============================ */

  /** 指针移动 → 玩家水平即点即到（原作 m() 函数的钳位规则） */
  onPointerMove(e) {
    if (this._activePointer != null && e.pointerId !== this._activePointer && e.pointerType !== 'mouse') return;
    const r = this.canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) * (W / r.width);
    this._setPlayerX(px - this.playerW / 2);
  }

  /** 原作钳位：贴右优先，其次左侧归 0 */
  _setPlayerX(x) {
    if (x + this.playerW >= W) x = W - this.playerW;
    else if (x <= this.playerW / 2) x = 0;
    this.lean = clamp((x - this.playerX) * 0.06, -1, 1);
    this.playerX = x;
  }

  /* ============================ 生成（原作 chansheng） ============================ */

  /** 每轮生成 2 个道具：随机 x/y + 类型抽样 + 成对最小间距 */
  _spawnPair() {
    const range = W - GP.itemSize;                    // 原作 range = canvasW - 60*B
    for (let j = 0; j < GP.spawnPerEvent; j++) {
      let i = Math.round(Math.random() * range);
      /* 成对时第 2 个与第 1 个保持 ≥30 间距（原作 while 重摇） */
      if (j === 1 && this.items.length > 0) {
        const first = this.items[this.items.length - 1];
        let guard = 0;
        while (Math.abs(i - first.x) < GP.pairMinGapX && guard++ < 200) {
          i = Math.round(Math.random() * range);
        }
      }
      const type = LEVELS.rollItem(Math.round(Math.random() * GP.typeRollBase));
      const y = -Math.round(Math.random() * GP.spawnYRange);
      this.items.push(new FallItem(type, i, y));
    }
  }

  /** 教学演示道具（指定类型与 x，慢速下落） */
  spawnDemoItem(type, x) {
    const it = new FallItem(type, Math.round(x - GP.itemSize / 2), -Math.round(GP.itemSize));
    it.demo = true;
    this.items.push(it);
    return it;
  }

  /* ============================ 逻辑拍（原作 interval 回调） ============================ */

  /** 单个 100ms 逻辑拍：速度控制 → 生成 → 移动/命中 → 计时 */
  _tick() {
    /* 原作 sudukongzhi：先于生成执行 */
    this._speedControl();
    /* 原作 chansheng */
    if (!this.tutorialFreeze && this.shi % this.h === 0) {
      this._spawnPair();
      this.chi++;
      if (this.chi === 10) this.chi = 0;
    }
    this.shi++;

    /* 道具移动与命中（原作 draw 循环体：先判定后移动） */
    const px0 = this.playerX, px1 = this.playerX + this.playerW;
    const py0 = this.playerY, py1 = this.playerY + this.playerH;
    for (const it of this.items) {
      it.prevY = it.y;
      if (it.dead) continue;
      const ix1 = it.x + it.size, iy1 = it.y + it.size;
      /* 原作 jianche：全精灵 AABB 相交 */
      const hit = !it.caught && ix1 > px0 && it.x < px1 && iy1 > py0 && it.y < py1;
      if (hit) {
        this._onCatch(it);
      } else if (!it.caught || true) {
        /* 原作：未命中 y += sudu（已接住的道具同样继续下坠） */
        const sp = it.demo ? 22 : this.sudu;
        it.y += sp;
      }
      /* 落出屏底：错过（未接住时统计 + 闷响） */
      if (!it.dead && it.y > H + 80) {
        if (!it.caught) {
          this.stats.missed++;
          if (!it.demo) Audio2.play('whiff');
          this.guide && this.guide.notify('item_missed', { item: it });
        }
        it.dead = true;
      }
    }
    this.items = this.items.filter((it) => !it.dead);

    /* 倒计时（教学冻结期间不走） */
    if (!this.tutorialFreeze) {
      this.elapsedMs += this.tickMs;
      const prev = this.remainTime;
      this.remainTime = GP.roundSeconds - Math.floor(this.elapsedMs / 1000);
      /* 最后 5 秒每秒滴答 */
      if (prev != null && this.remainTime !== prev && this.remainTime <= 5 && this.remainTime > 0) {
        Audio2.play('tick');
      }
      if (this.remainTime === 0) {
        this._endTimeUp();
        return;
      }
    }
  }

  /** 原作 sudukongzhi：剩余时间决定 h 与 sudu（含首拍未定义分支） */
  _speedControl() {
    const rt = this.remainTime;
    if (rt != null && rt > GP.speedPhases[0].above) {
      this.h = GP.spawnEveryTicks;
      this.sudu = GP.speedPhases[0].speed;
    } else if (rt != null && rt > GP.speedPhases[1].above) {
      this.h = GP.spawnEveryTicks;
      this.sudu = GP.speedPhases[1].speed;
    } else {
      this.h = GP.spawnEveryTicks;
      this.sudu = GP.speedPhases[2].speed;
    }
  }

  /** 命中处理：加分 + 特效 + 音效（原作 fs += q; y += 200） */
  _onCatch(it) {
    it.caught = true;
    it.y += GP.catchBounceY;                     // 原作 y += 200 坠出屏外
    this.score += it.score;
    if (it.type === 'egg') this.stats.eggs++;
    else if (it.type === 'honey') this.stats.honey++;
    else this.stats.pumpkins++;

    const cx = it.x + it.size / 2;
    const cy = this.playerY - 6;
    this.catchFx = 1;
    if (it.type === 'egg') {
      Audio2.playVar('catch_egg');
      FX.spawnSparkle(cx, cy, FXC.sparkleCount);
      FX.popup(cx, cy - 26, t('popPlus1'), '#ffd24e', 40);
    } else if (it.type === 'honey') {
      Audio2.playVar('catch_honey');
      FX.spawnBurst(cx, cy, FXC.burstCount);
      FX.popup(cx, cy - 26, t('popPlus5'), '#ffb057', 46);
      FX.shake(FXC.shakeCatch);
    } else {
      Audio2.playVar('catch_pump');
      Audio2.play('score_up');
      FX.spawnBurst(cx, cy, FXC.burstCount + 8);
      FX.spawnRing(cx, cy, { r: 64, color: '#ffcf54', ttl: 0.4 });
      FX.popup(cx, cy - 26, t('popPlus10'), '#ffe27a', 52);
      FX.shake(FXC.shakeCatch + 2);
    }
    this.hud.setScore(this.score);
    this.guide && this.guide.notify('catch', { item: it });
    this._track('catch', { type: it.type, score: this.score });
  }

  /* ============================ 帧更新 ============================ */

  update(dt) {
    updateScene(dt);
    FX.update(dt);
    this.hud.update(dt);
    if (this.catchFx > 0) this.catchFx = Math.max(0, this.catchFx - dt * 3.2);
    /* 倾斜自然回正：停止移动后农夫缓缓站直（纯表现，不影响判定） */
    if (Math.abs(this.lean) > 0.001) this.lean *= Math.max(0, 1 - dt * 8);
    /* 引导层计时 / 演示道具调度（教学冻结期间也必须运行） */
    if (this.guide) this.guide.update(dt);

    if (this.paused) return;

    if (this.phase === 'menu') {
      /* 菜单氛围：金蛋偶尔飘落（纯装饰，不判定） */
      this.menuAcc += dt;
      if (this.menuAcc > FXC.menuDropGap) {
        this.menuAcc = 0;
        const type = Math.random() < 0.7 ? 'egg' : (Math.random() < 0.6 ? 'honey' : 'pumpkin');
        this.items.push(new FallItem(type, rand(40, W - 80), -40));
      }
      this._advanceItems(dt, 26);
      return;
    }

    if (this.phase === 'play') {
      /* 固定 100ms 逻辑拍（渲染插值在 draw 中进行） */
      this.acc += dt * 1000;
      let guard = 0;
      while (this.acc >= this.tickMs && this.phase === 'play' && guard++ < 6) {
        this.acc -= this.tickMs;
        this._tick();
      }
      return;
    }

    if (this.phase === 'ending') {
      this.endingT += dt;
      this._advanceItems(dt, 40);
      if (this.endingT > 0.9) {
        this.phase = 'over';
        this.cbs.onGameOver && this.cbs.onGameOver({ score: this.score, ...this.stats });
      }
    }
  }

  /** 菜单/收尾阶段道具自由坠落（不做判定，纯氛围） */
  _advanceItems(dt, speed) {
    for (const it of this.items) {
      it.prevY = it.y;
      it.y += speed * dt * 10;   // 换算为 px/拍节奏的观感
    }
    this.items = this.items.filter((it) => it.y < H + 80);
  }

  /* ----------------------- 引导代理 API（guide.js 使用） ----------------------- */

  /** 是否存在引导光环 */
  fxHasGuideRing() {
    return FX.rings.some((r) => r.guideOwn);
  }

  /** 生成跟随道具的引导光环 */
  spawnGuideRing(item) {
    FX.spawnRing(0, 0, {
      r: 46, color: '#ffc93f', ttl: 2.2, guideOwn: true,
      follow: {
        get x() { return item.x + item.size / 2; },
        get y() { return item.y + item.size / 2; },
      },
    });
  }

  /** 清理引导光环 */
  clearGuideRings() {
    FX.rings = FX.rings.filter((r) => !r.guideOwn);
  }

  /* ============================ 绘制 ============================ */

  draw() {
    const g = this.ctx;
    g.clearRect(0, 0, W, H);
    g.save();
    const so = FX.shakeOffset();
    g.translate(so.x, so.y);

    /* 场景（天空/谷仓/风车/田垄） */
    drawScene(g);

    /* 玩家（原作先画玩家后画道具：道具在最前） */
    const t = performance.now() / 1000;
    drawFarmer(g, this.playerX, this.playerY, GP.assetScale, {
      t,
      pose: this.catchFx > 0.55 ? 'catch' : 'idle',
      lean: this.lean,
    });

    /* 道具（帧内插值：prevY → y，平滑 60fps 观感；判定仍按整拍） */
    const k = this.phase === 'play' ? clamp(this.acc / this.tickMs, 0, 1) : 1;
    for (const it of this.items) {
      const ry = lerp(it.prevY, it.y, k);
      drawItem(g, it.type, it.x, ry, it.size, t);
    }

    /* 前景生命（蝴蝶/落叶） */
    drawCritters(g);

    /* 特效层 */
    FX.draw(g);

    /* HUD（仅游戏中） */
    if (this.phase === 'play' || this.phase === 'ending') {
      this.hud.setTime(this.remainTime == null ? 1 : this.remainTime / GP.roundSeconds);
      this.hud.draw(g);
    }

    g.restore();

    /* 引导覆盖层（不随震动偏移） */
    if (this.guide && this.guide.active) this.guide.draw(g);
  }
}

/** 局部随机（避免外部 import 遗漏） */
function rand(a, b) { return a + Math.random() * (b - a); }
