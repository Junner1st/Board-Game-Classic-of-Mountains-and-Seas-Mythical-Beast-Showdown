// 典故按篇目改寫。五行、數值與牌面效果為遊戲設計。
export const SOURCE_URL = 'https://zh.wikisource.org/wiki/山海經';

export const BEASTS = [
  {
    id: 'qiongqi', name: '窮奇', element: '金', chapter: '海內北經',
    lore: '居於蜪犬所居之地以北，形如生翼的虎。', hp: 8, attack: 3,
    skill: { name: '振翼撲擊', cost: 3, effect: 'strike', amount: 5, text: '造成 5 點傷害。' },
  },
  {
    id: 'luwu', name: '陸吾', element: '金', chapter: '西山經',
    lore: '人面、虎身、九尾，掌管崑崙與天之九部。', hp: 9, attack: 2,
    skill: { name: '九部守門', cost: 2, effect: 'shield', amount: 2, text: '攻擊並獲得 2 點護盾。' },
  },
  {
    id: 'zheng', name: '猙', element: '金', chapter: '西山經',
    lore: '章莪之山的赤豹生有獨角與五尾，鳴叫如敲擊石頭。', hp: 7, attack: 3,
    skill: { name: '碎石獨角', cost: 3, effect: 'pierce', amount: 4, text: '造成 4 點無視護盾的傷害。' },
  },
  {
    id: 'rushou', name: '蓐收', element: '金', chapter: '西山經',
    lore: '蓐收居於泑山，山陽產瑾瑜美玉，向西可望見日落。', hp: 8, attack: 3,
    skill: { name: '泑山斂光', cost: 2, effect: 'drain', amount: 1, text: '攻擊並使對手失去 1 點靈力。' },
  },
  {
    id: 'xiwangmu', name: '西王母', element: '金', chapter: '西山經',
    lore: '玉山之神長著豹尾與虎齒，蓬髮戴勝，善於長嘯。', hp: 9, attack: 2,
    skill: { name: '玉山長嘯', cost: 3, effect: 'drain', amount: 2, text: '攻擊並使對手失去 2 點靈力。' },
  },

  {
    id: 'jingwei', name: '精衛', element: '木', chapter: '北山經',
    lore: '炎帝之女女娃溺於東海，化為精衛，銜西山木石填海。', hp: 7, attack: 3,
    skill: { name: '銜石填海', cost: 2, effect: 'rally', amount: 2, text: '攻擊並抽 2 張牌。' },
  },
  {
    id: 'yingzhao', name: '英招', element: '木', chapter: '西山經',
    lore: '這位掌管天帝園圃的神有馬身、人面、虎紋與鳥翼。', hp: 8, attack: 3,
    skill: { name: '帝圃巡遊', cost: 2, effect: 'heal', amount: 1, text: '攻擊並回復自身 1 點生命。' },
  },
  {
    id: 'lushu', name: '鹿蜀', element: '木', chapter: '南山經',
    lore: '杻陽之山的異獸有白首、虎紋、赤尾，叫聲如同歌謠。', hp: 9, attack: 2,
    skill: { name: '赤尾山謠', cost: 2, effect: 'heal', amount: 2, text: '攻擊並回復自身 2 點生命。' },
  },
  {
    id: 'jiuweihu', name: '九尾狐', element: '木', chapter: '南山經',
    lore: '青丘有狐生著九尾，啼鳴像嬰孩。', hp: 8, attack: 3,
    skill: { name: '青丘迷聲', cost: 3, effect: 'drain', amount: 2, text: '攻擊並使對手失去 2 點靈力。' },
  },
  {
    id: 'kuafu', name: '夸父', element: '木', chapter: '海外北經',
    lore: '夸父追日，飲了河、渭仍渴，未及大澤便倒下，棄杖化為鄧林。', hp: 10, attack: 2,
    skill: { name: '遺杖成林', cost: 3, effect: 'shield', amount: 3, text: '攻擊並獲得 3 點護盾。' },
  },

  {
    id: 'wenyao', name: '文鰩', element: '水', chapter: '西山經',
    lore: '觀水中的文鰩有魚身與鳥翼，在夜裡飛行，往來東西兩海。', hp: 7, attack: 3,
    skill: { name: '乘夜飛海', cost: 3, effect: 'pierce', amount: 4, text: '造成 4 點無視護盾的傷害。' },
  },
  {
    id: 'yinglong', name: '應龍', element: '水', chapter: '大荒東經',
    lore: '應龍擊敗蚩尤與夸父後無法回天，久旱時仿其形便能求雨。', hp: 8, attack: 3,
    skill: { name: '凶犁驟雨', cost: 4, effect: 'strike', amount: 6, text: '造成 6 點傷害。' },
  },
  {
    id: 'xiangliu', name: '相柳', element: '水', chapter: '海外北經',
    lore: '共工之臣有九個頭，所到之地化為澤溪，後被禹殺死。', hp: 9, attack: 2,
    skill: { name: '九首蝕澤', cost: 2, effect: 'drain', amount: 2, text: '攻擊並使對手失去 2 點靈力。' },
  },
  {
    id: 'fuzhu', name: '夫諸', element: '水', chapter: '中山經',
    lore: '敖岸山上的白鹿生著四角，牠的出現預示水患。', hp: 8, attack: 3,
    skill: { name: '四角引潮', cost: 2, effect: 'strike', amount: 4, text: '造成 4 點傷害。' },
  },
  {
    id: 'heluo', name: '何羅魚', element: '水', chapter: '北山經',
    lore: '譙水有一頭十身的魚，發出的聲音像狗吠。', hp: 9, attack: 2,
    skill: { name: '十身洄游', cost: 3, effect: 'heal', amount: 3, text: '攻擊並回復自身 3 點生命。' },
  },

  {
    id: 'bifang', name: '畢方', element: '火', chapter: '西山經',
    lore: '章莪山的獨足鳥像鶴，青身有紅紋，現身預示異火。', hp: 7, attack: 3,
    skill: { name: '獨足引火', cost: 2, effect: 'strike', amount: 5, text: '造成 5 點傷害。' },
  },
  {
    id: 'dijiang', name: '帝江', element: '火', chapter: '西山經',
    lore: '天山之神形如赤色布囊，六足四翼，面目渾敦，懂得歌舞。', hp: 9, attack: 2,
    skill: { name: '渾敦之舞', cost: 2, effect: 'rally', amount: 2, text: '攻擊並抽 2 張牌。' },
  },
  {
    id: 'xihe', name: '羲和', element: '火', chapter: '大荒南經',
    lore: '羲和生了十個太陽，在甘淵為它們沐浴。', hp: 8, attack: 3,
    skill: {
      name: '甘淵浴日', cost: 2, effect: 'charge', amount: 3, damageModifier: -1,
      text: '攻擊傷害減 1，並獲得 3 點靈力。',
    },
  },
  {
    id: 'fenghuang', name: '鳳皇', element: '火', chapter: '南山經',
    lore: '丹穴山的五彩神鳥自行歌舞，出現時天下安寧。', hp: 8, attack: 3,
    skill: { name: '五采歌舞', cost: 3, effect: 'heal', amount: 2, text: '攻擊並回復自身 2 點生命。' },
  },
  {
    id: 'zhurong', name: '祝融', element: '火', chapter: '海外南經',
    lore: '南方的祝融有獸身人面，乘著兩條龍。', hp: 8, attack: 3,
    skill: { name: '雙龍乘焰', cost: 4, effect: 'pierce', amount: 5, text: '造成 5 點無視護盾的傷害。' },
  },

  {
    id: 'xuangui', name: '旋龜', element: '土', chapter: '南山經',
    lore: '怪水中的玄龜有鳥首與蛇尾，叫聲如劈木。', hp: 10, attack: 2,
    skill: { name: '玄甲伏流', cost: 2, effect: 'shield', amount: 2, text: '攻擊並獲得 2 點護盾。' },
  },
  {
    id: 'kaiming', name: '開明獸', element: '土', chapter: '海內西經',
    lore: '虎身生九個人面之首，坐鎮崑崙的九道門。', hp: 9, attack: 2,
    skill: { name: '崑崙鎮關', cost: 3, effect: 'shield', amount: 3, text: '攻擊並獲得 3 點護盾。' },
  },
  {
    id: 'tulou', name: '土螻', element: '土', chapter: '西山經',
    lore: '崑崙之丘有形如羊、長著四角的食人獸。', hp: 8, attack: 3,
    skill: { name: '四角突山', cost: 3, effect: 'strike', amount: 5, text: '造成 5 點傷害。' },
  },
  {
    id: 'paoxiao', name: '狍鴞', element: '土', chapter: '北山經',
    lore: '鈎吾山的異獸有羊身、人面與虎牙，雙眼長在腋下。', hp: 8, attack: 3,
    skill: { name: '虎齒攫擊', cost: 3, effect: 'heal', amount: 2, text: '攻擊並回復自身 2 點生命。' },
  },
  {
    id: 'kui', name: '夔', element: '土', chapter: '大荒東經',
    lore: '流波山的獨足異獸出入水中便起風雨，吼聲如雷。', hp: 9, attack: 2,
    skill: { name: '流波雷鳴', cost: 3, effect: 'pierce', amount: 4, text: '造成 4 點無視護盾的傷害。' },
  },
];

export const SUPPORTS = [
  { id: 'zhuyu', name: '祝餘青華', type: '道具', effect: 'heal', amount: 2, text: '出戰神獸回復 2 點生命。' },
  { id: 'yugao', name: '峚山玉膏', type: '道具', effect: 'heal', amount: 3, text: '出戰神獸回復 3 點生命。' },
  { id: 'jinyu', name: '瑾瑜護符', type: '道具', effect: 'shield', amount: 2, text: '出戰神獸獲得 2 點護盾。' },
  { id: 'migu', name: '迷穀木枝', type: '道具', effect: 'rally', amount: 2, text: '抽 2 張牌。' },
  { id: 'kuigu', name: '夔皮雷鼓', type: '道具', effect: 'boost', amount: 2, text: '本回合下次攻擊傷害加 2。' },
  { id: 'danmu', name: '丹木之實', type: '道具', effect: 'charge', amount: 2, text: '獲得 2 點靈力。' },

  { id: 'nightflight', name: '文鰩夜渡', type: '事件', effect: 'rally', amount: 3, text: '抽 3 張牌。' },
  { id: 'ninegates', name: '九門閉鎖', type: '事件', effect: 'shield', amount: 3, text: '出戰神獸獲得 3 點護盾。' },
  { id: 'sunbath', name: '甘淵初照', type: '事件', effect: 'charge', amount: 2, text: '獲得 2 點靈力。' },
  { id: 'flood', name: '敖岸水患', type: '事件', effect: 'drain', amount: 2, text: '對手失去 2 點靈力。' },
  { id: 'sunrace', name: '夸父逐日', type: '事件', effect: 'boost', amount: 2, text: '本回合下次攻擊傷害加 2。' },
  { id: 'feast', name: '玉山豐穰', type: '事件', effect: 'heal', amount: 2, text: '出戰神獸回復 2 點生命。' },
];
