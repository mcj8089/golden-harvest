/**
 * ============================================================================
 * GOLDEN HARVEST —— 多语言文案
 * ----------------------------------------------------------------------------
 * 支持英文（默认）/ 中文双语，通过配置参数切换：
 *   · 默认语言由 DEFAULT_LANG 控制（不显示语言切换按钮）；
 *   · URL 参数 ?lang=zh 可临时覆盖（便于本地验证）。
 * 同一页面只渲染一种语言的文案，绝不混排。
 * ============================================================================
 */

/** 默认语言（正式站点固定英文） */
export const DEFAULT_LANG = 'en';

export const LOCALES = {

  /* ================================ 英文 ================================ */
  en: {
    /* --- 开屏 --- */
    splashSiteTip: 'Best free games, every week',
    splashLoading: 'LOADING',
    splashTapToStart: 'TAP TO START',

    /* --- 主菜单 --- */
    menuTagline: 'Catch the falling harvest!',
    menuPlay: 'PLAY',
    menuHow: 'HOW TO PLAY',
    menuBest: 'Best Score',

    /* --- HUD --- */
    hudScore: 'SCORE',
    hudTime: 'TIME',
    hudTimeLow: 'HURRY!',

    /* --- 规则弹框 --- */
    rulesTitle: 'HOW TO PLAY',
    rulesLine0: '1. Round time: 15 seconds',
    rulesLine1: '2. Move the farmer to catch: Egg +1, Honey +5',
    rulesLine2: '3. Golden Pumpkin +10 — grab it if you can!',
    rulesLine3: 'Items fall faster as time runs out. Good luck!',

    /* --- 结算弹框 --- */
    dlgTimeUp: "TIME'S UP!",
    dlgFinalScore: 'Final Score',
    dlgEggs: 'Golden Eggs',
    dlgHoney: 'Honey Jars',
    dlgPumpkins: 'Golden Pumpkins',
    dlgMissed: 'Missed Treats',
    dlgRank: 'Rank',
    dlgAgain: 'PLAY AGAIN',
    dlgMenu: 'MAIN MENU',
    dlgShare: 'SHARE',

    /* --- 设置 --- */
    setTitle: 'SETTINGS',
    setSound: 'Sound FX',
    setMusic: 'Music',
    setTutorial: 'PLAY TUTORIAL',
    setGo: 'GO ▶',
    setClose: 'CLOSE',

    /* --- 暂停 --- */
    dlgPaused: 'PAUSED',
    dlgResume: 'RESUME',
    dlgRestart: 'RESTART',
    dlgQuit: 'QUIT',

    /* --- 新手教学（分步引导） --- */
    tutStep: 'STEP',
    tutSkip: 'SKIP',
    tut1Title: 'CATCH THE EGG!',
    tut1Text: 'Golden eggs fall from the sky — slide the farmer under one to catch it!',
    tut2Title: 'RARE TREATS!',
    tut2Text: 'Honey Jar is worth 5, and the Golden Pumpkin is worth 10!',
    tut3Title: 'BEAT THE CLOCK',
    tut3Text: 'You have 15 seconds and treats fall faster near the end. Go!',
    tutMoveHere: 'MOVE HERE',
    tutTapContinue: 'Tap anywhere to continue',
    tutReplayDone: 'Tutorial finished!',

    /* --- 实时飘字 --- */
    popPlus1: '+1',
    popPlus5: '+5',
    popPlus10: '+10',
    popMiss: 'MISS',

    /* --- 分享 --- */
    shareTitle: 'SHARE THE FUN',
    shareNickname: 'Your nickname (optional)',
    shareText: '@{name} invite you to play Golden Harvest — catch them all!',
    shareTextNoName: 'Come play Golden Harvest — catch the falling golden treats!',
    shareCopy: 'Link copied! Open the app and paste it',
    shareCardTip: 'Card saved! Open {p} app and post it with the link.',
    shareClose: 'CLOSE',
    sharePlatform: 'SHARE',

    /* --- 通用 --- */
    miscLoading: 'Loading',
    miscRotate: 'Please rotate your device',
    miscNewRecord: 'NEW RECORD!',
    miscPaused: 'PAUSED',
    miscAdBtn: 'WATCH AD',
  },

  /* ================================ 中文 ================================ */
  zh: {
    /* --- 开屏 --- */
    splashSiteTip: '每周精品免费小游戏',
    splashLoading: '加载中',
    splashTapToStart: '点击开始',

    /* --- 主菜单 --- */
    menuTagline: '接住天上掉落的丰收好物！',
    menuPlay: '开始游戏',
    menuHow: '玩法说明',
    menuBest: '最高分',

    /* --- HUD --- */
    hudScore: '得分',
    hudTime: '时间',
    hudTimeLow: '抓紧！',

    /* --- 规则弹框 --- */
    rulesTitle: '玩法说明',
    rulesLine0: '1. 单局时间：15 秒',
    rulesLine1: '2. 左右移动农夫接道具：金蛋 +1，蜂蜜 +5',
    rulesLine2: '3. 金南瓜 +10 —— 能接就别放过！',
    rulesLine3: '时间越往后掉落越快，看看你能接住多少！',

    /* --- 结算弹框 --- */
    dlgTimeUp: '时间到！',
    dlgFinalScore: '最终得分',
    dlgEggs: '接住金蛋',
    dlgHoney: '接住蜂蜜',
    dlgPumpkins: '接住金南瓜',
    dlgMissed: '错过道具',
    dlgRank: '评级',
    dlgAgain: '再来一局',
    dlgMenu: '返回主菜单',
    dlgShare: '分享',

    /* --- 设置 --- */
    setTitle: '游戏设置',
    setSound: '游戏音效',
    setMusic: '背景音乐',
    setTutorial: '重看新手教学',
    setGo: '去教学 ▶',
    setClose: '关闭',

    /* --- 暂停 --- */
    dlgPaused: '已暂停',
    dlgResume: '继续游戏',
    dlgRestart: '重新开始',
    dlgQuit: '退出关卡',

    /* --- 新手教学 --- */
    tutStep: '第',
    tutSkip: '跳过',
    tut1Title: '接住金蛋！',
    tut1Text: '金蛋会从天上掉下来——左右滑动农夫，把竹篮移到蛋的正下方！',
    tut2Title: '稀有好物！',
    tut2Text: '蜂蜜罐值 5 分，金南瓜足足 10 分！',
    tut3Title: '与时间赛跑',
    tut3Text: '限时 15 秒，越到最后掉得越快。上吧！',
    tutMoveHere: '移到这里',
    tutTapContinue: '点击任意位置继续',
    tutReplayDone: '教学完成！',

    /* --- 实时飘字 --- */
    popPlus1: '+1',
    popPlus5: '+5',
    popPlus10: '+10',
    popMiss: '错过',

    /* --- 分享 --- */
    shareTitle: '分享快乐',
    shareNickname: '你的昵称（可选）',
    shareText: '@{name} 邀请你来玩金蛋丰收，一起接住好运！',
    shareTextNoName: '快来金蛋丰收，接住天上掉落的金蛋好物！',
    shareCopy: '链接已复制！打开对应 App 粘贴发布',
    shareCardTip: '卡片已保存！打开 {p} 发布并粘贴链接。',
    shareClose: '关闭',
    sharePlatform: '分享到',

    /* --- 通用 --- */
    miscLoading: '加载中',
    miscRotate: '请将设备横过来游玩',
    miscNewRecord: '新纪录！',
    miscPaused: '已暂停',
    miscAdBtn: '看广告',
  },
};

/* -------------------------------------------------------------------------- */
/* 语言状态与查询 API                                                           */
/* -------------------------------------------------------------------------- */
let _lang = DEFAULT_LANG;

/** 初始化语言：URL ?lang= 参数 > 默认配置（仅允许 en/zh） */
export function initLocale(urlParam) {
  const q = (urlParam || '').toLowerCase();
  if (q === 'zh' || q === 'zh-cn' || q === 'zh-hans') _lang = 'zh';
  else if (q === 'en') _lang = 'en';
  else _lang = DEFAULT_LANG;
  return _lang;
}

/** 当前语言代码 */
export function getLang() { return _lang; }

/** 是否中文 */
export function isZh() { return _lang === 'zh'; }

/** 文案查询：t('menuPlay')；支持 t('shareText', { name: 'Tom' }) 占位符替换 */
export function t(key, params) {
  const pack = LOCALES[_lang] || LOCALES.en;
  let s = pack[key] != null ? pack[key] : (LOCALES.en[key] != null ? LOCALES.en[key] : key);
  if (params && typeof s === 'string') {
    for (const k in params) s = s.split('{' + k + '}').join(params[k]);
  }
  return s;
}
