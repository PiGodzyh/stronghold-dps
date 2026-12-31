(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonBosses = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const MODE = { id: "mode_multi_abyss", name: "终极模拟", dataVersion: "V3_1_1" };
  const SOURCES = {
    activity: "https://torappu.prts.wiki/gamedata/latest/excel/activity_table.json",
    enemy: "https://torappu.prts.wiki/gamedata/latest/levels/enemydata/enemy_database.json",
    wiki: "https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/敌方资料"
  };
  const LEADER_DAMAGE_CAP = 300000;

  const bosses = [
    {
      id: "boss_1", name: "假想敌：胄", enemyId: "enemy_9013_acstmk",
      round: 14, hidden: false,
      hp: 6501000, defense: 1000, artsResistance: 25, elementalResistance: 0,
      notes: ["生命低于 20% 时，受到的物理/法术伤害 -50%"]
    },
    {
      id: "boss_2", name: "假想敌：铳", enemyId: "enemy_9017_achunt",
      round: 14, hidden: false,
      hp: 3037500, defense: 1100, artsResistance: 60, elementalResistance: 0,
      notes: []
    },
    {
      id: "boss_3", name: "假想敌：管", enemyId: "enemy_9021_acduml",
      round: 14, hidden: false,
      hp: 6615000, defense: 700, artsResistance: 50, elementalResistance: 0,
      notes: []
    },
    {
      id: "boss_4", name: "盐风主教昆图斯", enemyId: "enemy_1521_dslily",
      round: 14, hidden: false,
      hp: 6555000, defense: 500, artsResistance: 40, elementalResistance: 0,
      notes: ["联合模拟中攻击力 480、法术抗性 40"]
    },
    {
      id: "boss_6", name: "阿利斯泰尔，帝国余晖", enemyId: "enemy_9032_aclionk",
      round: 14, hidden: false,
      hp: 5827500, defense: 1030, artsResistance: 20, elementalResistance: 0,
      notes: ["生命 ≤50% 时防御力与法术抗性提升"]
    },
    {
      id: "boss_7", name: "“萨米的意志”", enemyId: "enemy_9033_acdeer",
      round: 14, hidden: false,
      hp: 6666000, defense: 500, artsResistance: 35, elementalResistance: 0,
      notes: ["生命低于 50% 时，受到的物理/法术伤害 -30%"]
    },
    {
      id: "boss_11", name: "假想敌：械", enemyId: "enemy_9029_acfnc",
      round: 14, hidden: false,
      hp: 3990000, defense: 600, artsResistance: 30, elementalResistance: 0,
      notes: ["生命低于 50% 时召唤冲击之械；受到来自冲击之械方向的伤害降低", "隐秘核心中召唤的量变之械生命 6000、攻击 610"]
    },
    {
      id: "boss_12", name: "假想敌：茧", enemyId: "enemy_9035_acspider",
      round: 14, hidden: false,
      hp: 6225000, defense: 800, artsResistance: 30, elementalResistance: 0,
      notes: ["每损失一定生命进入伪装，获得物理/法术闪避"]
    },
    {
      id: "boss_13", name: "假想敌：鳍", enemyId: "enemy_9037_aceel",
      round: 14, hidden: false,
      hp: 3465000, defense: 600, artsResistance: 30, elementalResistance: 0,
      notes: ["未被阻挡时获得特殊护盾，受到的物理/法术伤害降低；被阻挡时消耗护盾"]
    },
    {
      id: "boss_17", name: "矩兽", enemyId: "enemy_2124_dyjsfg",
      round: 14, hidden: false,
      hp: 2486250, defense: 1000, artsResistance: 10, elementalResistance: 0,
      notes: ["常态/非移动时受到的物理/法术伤害 -50%，被阻挡或停止移动时 -20%", "首次生命低于 50% 时攻击力、阻挡数与移动速度提升"]
    },
    {
      id: "boss_8", name: "假想敌：胄", enemyId: "enemy_9013_acstmk_2",
      round: 15, hidden: true,
      hp: 10773000, defense: 1200, artsResistance: 30, elementalResistance: 0,
      notes: ["生命低于 20% 时，受到的物理/法术伤害 -50%", "隐秘核心：与“斩胄之剑”“破胄之锤”同时登场"]
    },
    {
      id: "boss_9", name: "假想敌：铳", enemyId: "enemy_9017_achunt_2",
      round: 15, hidden: true,
      hp: 8073000, defense: 1100, artsResistance: 60, elementalResistance: 0,
      notes: ["隐秘核心：受到物理/法术伤害大幅降低（需处理“碎铳之簧”）"]
    },
    {
      id: "boss_10", name: "假想敌：管", enemyId: "enemy_9021_acduml_2",
      round: 15, hidden: true,
      hp: 14079000, defense: 700, artsResistance: 50, elementalResistance: 0,
      notes: ["隐秘核心：与假想敌：弦同时登场"]
    },
    {
      id: "boss_14", name: "假想敌：械", enemyId: "enemy_9029_acfnc_2",
      round: 15, hidden: true,
      hp: 8229375, defense: 600, artsResistance: 30, elementalResistance: 0,
      notes: ["攻击命中时召唤量变之械；生命低于 50% 时召唤冲击之械", "受到来自冲击之械方向的伤害降低"]
    },
    {
      id: "boss_15", name: "假想敌：茧", enemyId: "enemy_9035_acspider_2",
      round: 15, hidden: true,
      hp: 10644750, defense: 800, artsResistance: 30, elementalResistance: 0,
      notes: ["每损失一定生命进入伪装，获得物理/法术闪避", "隐秘核心：普攻附加中毒并额外选择每个场地一名我方单位"]
    },
    {
      id: "boss_16", name: "假想敌：鳍", enemyId: "enemy_9037_aceel_2",
      round: 15, hidden: true,
      hp: 8196875, defense: 600, artsResistance: 30, elementalResistance: 0,
      notes: ["未被阻挡时获得特殊护盾减伤", "隐秘核心：攻击在多个我方单位间跳跃"]
    }
  ];

  function list() {
    return bosses;
  }

  function get(id) {
    if (!id || id === "custom") return null;
    return bosses.find((item) => item.id === id) || null;
  }

  function byRound(round) {
    return bosses.filter((item) => item.round === Number(round));
  }

  return {
    MODE,
    SOURCES,
    LEADER_DAMAGE_CAP,
    list,
    get,
    byRound
  };
});
