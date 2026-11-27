/**
 * ============================================================================
 * GOLDEN HARVEST —— 难度曲线与节奏配置（config/levels.js）
 * ----------------------------------------------------------------------------
 * 原作《接金币》为单模式限时计分玩法：15 秒内速度随剩余时间分三段递增。
 * 本文件将原作 sudukongzhi() 的分段节奏集中为数据表（数值与原作逐项一致，
 * 禁止改动），并定义道具图鉴（分值/出场权重/绘制尺寸）供引擎与引导共用。
 * ============================================================================
 */
import { GAME_CONFIG } from './game.config.js';

const GP = GAME_CONFIG.gameplay;

export const LEVELS = {

  /** 单局模式：15 秒限时计分（与原作规则一致） */
  mode: 'time-attack',

  /**
   * 速度阶段表（原作 sudukongzhi）：
   *   剩余时间 > above 秒时采用该 speed（px/逻辑拍，拍长 tickMs）。
   *   引擎自上而下匹配第一条满足项。
   */
  speedPhases: GP.speedPhases,

  /**
   * 道具图鉴：key => 分值与绘制配置
   *   score   得分（原作 +1 / +5 / +10）
   *   weight  抽样权重边界（原作 k<90 → 蛋；k<97 → 蜂蜜；否则 → 金南瓜）
   *   rollMax 抽样基数（原作 zl = 100）
   *   size    绘制/碰撞盒边长（原作 60*B）
   */
  items: {
    egg:     { score: GP.scores[0], rollMax: 100, upper: 90, size: GP.itemSize },
    honey:   { score: GP.scores[1], rollMax: 100, upper: 97, size: GP.itemSize },
    pumpkin: { score: GP.scores[2], rollMax: 100, upper: 101, size: GP.itemSize },
  },

  /**
   * 道具类型抽样（原作 chansheng）：
   *   k = Math.round(Math.random() * 100)
   *   k < 90 → egg；k < 97 → honey；否则 → pumpkin
   */
  rollItem(k) {
    if (k < 90) return 'egg';
    if (k < 97) return 'honey';
    return 'pumpkin';
  },
};
