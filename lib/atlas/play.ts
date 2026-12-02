import type { AtlasScene } from "./types";
export const play = {
  bowling: {
    name:"霓虹保龄球馆", group:"游乐运动", setting:"stage",
    theme:"这一球瞄准最前面那只瓶", action:"把球送向球瓶", hint:"点保龄球，把球送向球瓶。",
    note:"霓虹保龄球馆的留言", words:"室内 体育 运动", motion:[30,-14,100],
    still:[
      ["wood", "M7 72l63 -45 29 3 -56 49Z"],
      ["cream", "M68 41q-4 -5 0 -11q2 -4 0 -8q2 -4 5 -1l-1 8q6 7 3 11Z M79 40q-3 -6 1 -11q1 -4 -1 -7q2 -5 5 -2l-1 7q6 8 3 11Z"],
    ],
    moving:[
      ["plum", "M23 63a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"],
      ["line", "M30 59l1 1m4 -1l1 1m-5 3l1 1"],
    ],
  },
  hoops: {
    name:"街头篮球场", group:"游乐运动", setting:"brick",
    theme:"落日下再投一个篮", action:"把篮球投向篮筐", hint:"点篮球，把篮球投向篮筐。",
    note:"街头篮球场的留言", words:"球场 篮球 运动", motion:[26,-18,45],
    still:[
      ["metal", "M78 71V23l4 -1v50Z"],
      ["cream", "M60 22l30 -5 2 20 -31 6Z"],
      ["coral", "M56 38q10 -5 22 -2l-2 3 -16 3Z"],
      ["line", "M58 41l5 10 7 -1 6 -12m-15 3l8 9"],
    ],
    moving:[
      ["gold", "M26 59a10 10 0 1 0 20 0a10 10 0 1 0 -20 0"],
      ["line", "M28 60l16 -3m-10 -7q8 7 4 17"],
    ],
  },
  billiards: {
    name:"绿毡台球室", group:"游乐运动", setting:"stage",
    theme:"让白球轻轻碰到那颗蓝球", action:"把白球送上桌面", hint:"点白球，把白球送上桌面。",
    note:"绿毡台球室的留言", words:"桌球 运动 室内", motion:[26,-8,0],
    still:[
      ["wood", "M9 56l66 -18 32 17 -65 25Z"],
      ["leaf", "M16 55l57 -14 25 13 -54 19Z"],
      ["blue", "M69 52a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
      ["line", "M11 72l26 -11"],
    ],
    moving:[
      ["cream", "M36 61a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
    ],
  },
  arcade: {
    name:"街机游戏厅", group:"游乐运动", setting:"stage",
    theme:"抓一只兔子回家", action:"放下抓娃娃的夹爪", hint:"点夹爪，放下抓娃娃的夹爪。",
    note:"街机游戏厅的留言", words:"抓娃娃 游戏机 游乐厅", motion:[0,20,0],
    still:[
      ["rose", "M22 22l54 -6 7 59 -58 8Z"],
      ["blue", "M28 29l42 -5 3 36 -42 6Z"],
      ["cream", "M43 55q-4 -12 0 -13q4 -1 6 9q2 -12 6 -11q4 1 1 12q8 8 -3 12q-12 3 -10 -9Z"],
      ["line", "M37 72l24 -4"],
    ],
    moving:[
      ["metal", "M47 27l8 -1v6l6 4 -2 3 -7 -5 -6 6 -3 -2 5 -7Z"],
    ],
  },
  minigolf: {
    name:"迷你高尔夫花园", group:"游乐运动", setting:"meadow",
    theme:"草坡上的最后一杆", action:"把球推进小旗边", hint:"点高尔夫球，把球推进小旗边。",
    note:"迷你高尔夫花园的留言", words:"推杆 球场 草坪", motion:[34,-10,0],
    still:[
      ["leaf", "M9 68q21 -29 62 -29q34 0 30 15q-9 20 -48 25q-24 2 -44 -11Z"],
      ["ink", "M70 52q6 -4 14 -1q-4 5 -14 3Z"],
      ["coral", "M76 49V20l17 5 -15 5v19Z"],
      ["line", "M20 40l10 22 -9 2"],
    ],
    moving:[
      ["cream", "M36 62a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
    ],
  },
  pingpong: {
    name:"乒乓球活动室", group:"游乐运动", setting:"window",
    theme:"这一板轻轻回给你", action:"让白球越过球网", hint:"点乒乓球，让白球越过球网。",
    note:"乒乓球活动室的留言", words:"运动 球馆 乒乓", motion:[31,-6,0],
    still:[
      ["blue", "M9 58l56 -22 41 18 -58 26Z"],
      ["cream", "M47 42l5 -2 31 15 -4 2Z"],
      ["metal", "M45 43v-9l36 16v10Z"],
      ["rose", "M18 62q-6 -8 3 -12q8 -4 11 2q4 6 -4 9l-8 9 -3 -2 6 -7Z"],
    ],
    moving:[
      ["cream", "M32 40a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
    ],
  },
  dinghy: {
    name:"湖畔脚踏船", group:"游乐运动", setting:"sea",
    theme:"小鸭船从岸边出发", action:"让鸭子船划过水面", hint:"点鸭子船，让鸭子船划过水面。",
    note:"湖畔脚踏船的留言", words:"公园 湖边 泛舟", motion:[23,-4,0],
    still:[
      ["blue", "M5 75q16 -7 28 -2l-5 3 -20 2Z M67 70q15 -6 29 -1l-6 4 -21 1Z"],
    ],
    moving:[
      ["gold", "M21 57q13 8 34 2l4 -16q-5 -12 4 -16q13 -5 14 7q1 7 -7 11l-2 18q-20 13 -37 9Z"],
      ["coral", "M73 33l12 2 -11 5Z"],
      ["line", "M35 62q8 4 17 -1 M67 32l2 1"],
    ],
  },
  iceskate: {
    name:"冬日溜冰场", group:"游乐运动", setting:"snow",
    theme:"把第一道弧线留在冰上", action:"滑出一道冰痕", hint:"点冰鞋，滑出一道冰痕。",
    note:"冬日溜冰场的留言", words:"滑冰 冰场 冬天", motion:[23,4,7],
    still:[
      ["blue", "M7 65q40 -13 84 -12l16 12 -61 12Z"],
    ],
    moving:[
      ["cream", "M27 53l14 -4 1 -17 14 -3 3 23 11 2 1 5 -41 6Z"],
      ["metal", "M32 65l6 -2v5l23 -5v-5l4 -1 1 7 7 -2q-2 6 -11 7l-29 5Z"],
      ["line", "M43 38l10 1m-10 5l11 0"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
