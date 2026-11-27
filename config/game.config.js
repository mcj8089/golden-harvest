/**
 * ============================================================================
 * GOLDEN HARVEST —— 全局游戏配置
 * ----------------------------------------------------------------------------
 * 集中管理：画布尺寸、核心玩法节奏（严格对齐原作「接金币」的判定与手感
 * 参数，白名单数值禁止改动）、得分规则、音频清单、田园主题色板、调试开关。
 * 修改数值只需改这里，无需触碰游戏逻辑。
 * ============================================================================
 */
export const GAME_CONFIG = {

  /** 游戏标识与站点（分享/OG/域名锁共用） */
  meta: {
    id: 'golden-harvest',
    title: 'Golden Harvest',
    titleZh: '金蛋丰收',
    site: 'pipygames.com',
    siteUrl: 'https://pipygames.com',
    version: '1.0.0',
  },

  /** 画布：1024x768（4:3 横屏）逻辑分辨率，等比缩放居中（禁止竖屏 9:16） */
  canvas: {
    designWidth: 1024,
    designHeight: 768,
    maxPixelRatio: 2,        // DPR 上限（移动端降配防过载）
    fps: 60,
  },

  /**
   * 玩法核心数值 —— 白名单：与原作 1:1 对齐，禁止改动。
   * 原作参数（yxmb/48《接金币》内联脚本）：
   *   B = 0.56                  全局素材缩放系数
   *   玩家盒 = 123*B x 213*B    底部跟随鼠标水平移动（即点即到，无惯性）
   *   道具盒 = 60*B x 60*B      从天而降
   *   单局 15 秒：remainTime = 15 - floor(已过秒数)
   *   节奏：setInterval 100ms 一拍；h=5 → 每 5 拍（500ms）生成 2 个道具
   *   速度 sudu（px/拍）：剩余 >10s → 30；>5s → 50；≤5s → 60
   *   类型：k=round(random*100)：k<90 → 1分；k<97 → 5分；否则 10分
   *   出生 x = round(random*(canvasW-60B))，y = -round(random*300)
   *   成对生成时第 2 个与第 1 个 x 间距 ≥ 30
   *   命中：全精灵 AABB 相交 → 加分，道具 y += 200（坠出屏外）
   */
  gameplay: {
    roundSeconds: 15,          // 单局时长（原作 gameTime = 15）
    tickMs: 100,               // 逻辑拍长（原作 setInterval 100）
    assetScale: 0.56,          // 原作全局缩放 B
    playerW: 123 * 0.56,       // 玩家碰撞盒宽（原作 123*B ≈ 68.9）
    playerH: 213 * 0.56,       // 玩家碰撞盒高（原作 213*B ≈ 119.3）
    itemSize: 60 * 0.56,       // 道具绘制/碰撞盒边长（原作 60*B ≈ 33.6）
    spawnPerEvent: 2,          // 每次生成数量（原作每轮生成 2 个）
    spawnEveryTicks: 5,        // 生成间隔拍数（原作 h = 5）
    spawnYRange: 300,          // 出生负偏移范围（原作 -round(random*300)）
    pairMinGapX: 30,           // 成对道具最小 x 间距（原作 while(|i-j|<30) 重摇）
    catchBounceY: 200,         // 命中后道具下坠偏移（原作 y += 200）
    scores: [1, 5, 10],        // 三档道具分值（原作 +1 / +5 / +10）
    typeRollBase: 100,         // 类型抽样基数（原作 k = round(random*100)）
    speedPhases: [             // 速度阶段（剩余秒数阈值，px/拍，原作 sudukongzhi）
      { above: 10, speed: 30 },   // 剩余 >10s
      { above: 5,  speed: 50 },   // 剩余 >5s
      { above: -1, speed: 60 },   // 其余（≤5s）
    ],
  },

  /** 表现层特效强度（纯表现，不影响判定） */
  fx: {
    shakeCatch: 4,             // 接住大件（蜂蜜/金南瓜）屏幕微震（px）
    sparkleCount: 14,          // 接住金蛋星尘粒子数
    burstCount: 22,            // 接住大件金光粒子数
    popupRise: 46,             // 分数飘字上浮距离（px）
    menuDropGap: 1.15,         // 主菜单氛围道具坠落间隔（秒）
  },

  /** 田园主题色板（明亮马卡龙 + 治愈农场，与站点作品集统一） */
  theme: {
    sky:       ['#8fdcff', '#b8ecff', '#ffedbe'],
    hillFar:   ['#a8d878', '#8cc45e'],
    hillNear:  ['#8cc45e', '#6aa93f'],
    grass:     '#79b84a',
    grassDark: '#5d9c36',
    dirt:      ['#a5713f', '#8a5a2b', '#6b4420'],
    wood:      ['#d09a5c', '#b07a3f', '#8a5a2b'],
    leaf:      '#5aa332',
    barnRed:   '#d84b3a',
    accentRed: '#e85d4a',
    accentYellow: '#ffc93f',
    accentGold:   '#ffb020',
    accentGreen: '#66c04b',
    accentBlue:  '#4fb2e5',
    uiPanel:   'rgba(58,36,12,0.9)',
  },

  /** 音频清单：文件名 => {vol 音量, loop 是否循环, music 是否 BGM}（全部原创合成） */
  audio: {
    ui_click:   { vol: 0.7 },
    ui_hover:   { vol: 0.35 },
    ui_back:    { vol: 0.6 },
    ui_error:   { vol: 0.6 },
    catch_egg:  { vol: 1.0 },    // 接住金蛋（清脆 pop + 叮）
    catch_honey:{ vol: 1.0 },    // 接住蜂蜜罐（温暖双音钟）
    catch_pump: { vol: 1.0 },    // 接住金南瓜（四音小凯旋）
    whiff:      { vol: 0.5 },    // 道具落地错过的闷响
    round_start:{ vol: 0.85 },   // 开局哨音
    tick:       { vol: 0.45 },   // 最后 5 秒滴答
    time_up:    { vol: 1.0 },    // 时间到号角
    result:     { vol: 0.95 },   // 结算小调
    record:     { vol: 1.0 },    // 新纪录欢呼
    score_up:   { vol: 0.8 },    // 双倍奖励叮
    share_pop:  { vol: 0.8 },
    copy:       { vol: 0.7 },
    bgm_menu:   { music: true, vol: 0.42, loop: true },
    bgm_play:   { music: true, vol: 0.45, loop: true },
  },

  /** 调试开关 */
  debug: {
    skipSplash: false,       // 跳过开屏（自动化测试用）
    showFps: false,
  },
};
