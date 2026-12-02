import type { AtlasScene } from "./types";
export const lateNight = {
  sevenEleven: {
    name:"7‑Eleven 深夜便利店", group:"便利店与热锅", setting:"seven",
    theme:"最后一串关东煮，夹给你", action:"把萝卜串夹进纸杯", hint:"点萝卜串，把萝卜串夹进纸杯。",
    note:"7‑Eleven 深夜便利店的留言", words:"711 7-11 711便利店 7eleven seven eleven 柒拾壹 关东煮", motion:[35,12,-12],
    still:[
      ["metal", "M8 50L61 38L82 50L29 65Z M8 50L29 65L81 51L79 65L29 80L9 65Z"],
      ["gold", "M12 50L60 41L76 50L30 61Z"],
      ["line", "M22 48l20 11m-3 -14l20 10 M21 55l49 -10"],
      ["cream", "M22 50q4 -6 10 -2q-2 5 -8 5Z M46 47l8 -3 6 4 -8 3Z"],
      ["cream", "M82 51q12 -4 23 0l-3 27q-9 5 -18 1Z"],
      ["leaf", "M83 62l20 -1 -1 6 -18 2Z"],
    ],
    moving:[
      ["wood", "M55 51l11 -31 2 1 -11 32Z"],
      ["cream", "M53 42q4 -4 12 -2l-2 8q-6 4 -12 -1Z M57 32q5 -4 10 -1l-1 7q-5 3 -11 -1Z"],
    ],
  },
  familyMart: {
    name:"全家便利店窗边", group:"便利店与热锅", setting:"family",
    theme:"窗边的两杯咖啡都好了", action:"从咖啡机取出热拿铁", hint:"点咖啡杯，从咖啡机取出热拿铁。",
    note:"全家便利店窗边的留言", words:"全家 FamilyMart family mart 便利店 湃客 咖啡", motion:[22,5,0],
    still:[
      ["metal", "M24 24l41 -4 13 9 -2 49 -52 2Z"],
      ["ink", "M31 40l36 -3v30l-37 4Z"],
      ["blue", "M29 26l34 -3v9l-34 3Z"],
      ["cream", "M41 39h16v7H41Z"],
      ["wood", "M77 70l25 -6 12 6 -26 9Z"],
      ["line", "M32 74l33 -3 M84 79v8m19 -13v9"],
    ],
    moving:[
      ["cream", "M39 52q10 -4 22 -2l-3 18q-10 6 -17 1Z"],
      ["leaf", "M40 57l19 -2 -1 6 -17 3Z"],
    ],
  },
  chongqing: {
    name:"重庆九宫格火锅", group:"便利店与热锅", setting:"spicy",
    theme:"中间那格留给毛肚", action:"把毛肚涮进红汤", hint:"点筷子，把毛肚涮进红汤。",
    note:"重庆九宫格火锅的留言", words:"火锅店 重庆火锅 九宫格 毛肚 麻辣", motion:[-12,17,-6],
    still:[
      ["metal", "M10 55Q54 24 103 48L100 67Q54 94 15 72Z"],
      ["coral", "M14 54Q55 30 99 48Q62 74 14 57Z"],
      ["line", "M30 44l39 18m-20 -25l40 17 M30 63l53 -22m-38 27l52 -22"],
      ["gold", "M31 48q5 -5 10 -2l-6 5Z M76 51q5 -6 11 -3l-5 5Z"],
    ],
    moving:[
      ["ink", "M56 35l12 -6 9 4 -2 8 -5 -3 -3 4 -3 -3 -3 2Z"],
      ["wood", "M62 32l28 -21 1 2 -26 22Z M65 34l31 -20 1 2 -30 21Z"],
    ],
  },
  beefpot: {
    name:"潮汕牛肉火锅", group:"便利店与热锅", setting:"counter",
    theme:"把刚烫好的牛肉递给你", action:"提起漏勺里的牛肉", hint:"点漏勺，提起漏勺里的牛肉。",
    note:"潮汕牛肉火锅的留言", words:"火锅店 潮汕 清汤 鲜牛肉 沙茶", motion:[7,-16,5],
    still:[
      ["metal", "M14 53q40 -22 76 -5l-3 19q-39 22 -70 4Z"],
      ["gold", "M17 53q38 -19 70 -5q-30 23 -70 8Z"],
      ["cream", "M24 54q-1 -7 6 -7q7 0 6 5q-4 6 -12 2Z M39 50q2 -7 9 -5q5 4 1 7Z"],
      ["blue", "M77 73l24 -7 13 6 -24 10Z"],
      ["rose", "M80 73l16 -5 7 3 -16 6Z"],
    ],
    moving:[
      ["metal", "M48 54q8 -7 22 -4l24 -19 2 2 -24 21q-14 11 -24 3Z"],
      ["rose", "M53 52q4 -7 11 -4l5 4 -10 5Z"],
      ["line", "M55 52l7 -2m2 3l3 -1"],
    ],
  },
  mushroompot: {
    name:"山野菌菇火锅", group:"便利店与热锅", setting:"bamboo",
    theme:"把山里的鲜味煮进汤里", action:"把香菇滑进清汤", hint:"点花菇，把香菇滑进清汤。",
    note:"山野菌菇火锅的留言", words:"火锅店 云南 菌子 菌菇 野菌", motion:[13,21,15],
    still:[
      ["wood", "M17 52q36 -20 73 -5l-4 21q-36 20 -65 5Z"],
      ["gold", "M20 52q35 -18 66 -5q-25 22 -66 9Z"],
      ["cream", "M32 53l4 -10 3 1 -3 11Z M37 53l7 -11 3 1 -6 11Z"],
      ["leaf", "M65 50q8 -12 14 -9q-2 9 -14 9Z"],
    ],
    moving:[
      ["wood", "M37 30q3 -16 16 -15q12 0 17 10q-15 10 -33 5Z"],
      ["cream", "M49 29l8 -2 1 11 -8 2Z"],
      ["line", "M45 23l13 1m-8 -6l5 10"],
    ],
  },
  copperpot: {
    name:"胡同铜锅涮羊肉", group:"便利店与热锅", setting:"brick",
    theme:"炉火在中间，你在对面", action:"把羊肉卷送到铜锅边", hint:"点羊肉卷，把羊肉卷送到铜锅边。",
    note:"胡同铜锅涮羊肉的留言", words:"火锅店 老北京 铜锅 羊肉", motion:[-20,13,-10],
    still:[
      ["gold", "M18 56q28 -16 65 -6l-2 16q-34 20 -61 4Z"],
      ["wood", "M22 55q31 -13 58 -5q-26 19 -58 9Z"],
      ["gold", "M38 55l5 -32 10 -2 4 33q-10 7 -19 1Z"],
      ["ink", "M42 23q5 -4 12 -2l-1 3 -10 2Z"],
      ["cream", "M75 73l24 -9 13 5 -27 11Z"],
    ],
    moving:[
      ["rose", "M70 41q-6 -7 2 -12l15 -3q7 2 4 8l-15 8Z"],
      ["line", "M71 33q8 -4 7 5m-1 -9l5 8"],
    ],
  },
  sukiyaki: {
    name:"暖帘寿喜烧", group:"便利店与热锅", setting:"counter",
    theme:"豆腐最入味的那一角给你", action:"把豆腐放进铁锅", hint:"点豆腐块，把豆腐放进铁锅。",
    note:"暖帘寿喜烧的留言", words:"火锅店 日料 日式 寿喜锅", motion:[-14,15,0],
    still:[
      ["ink", "M15 54q33 -23 73 -8l-1 18q-35 22 -67 8Z"],
      ["wood", "M18 54q35 -18 66 -8q-27 21 -63 12Z"],
      ["leaf", "M33 52q-1 -10 4 -9l4 6 2 -9 5 2 -2 12Z"],
      ["rose", "M54 51q5 -7 17 -6l4 3 -16 7Z"],
    ],
    moving:[
      ["cream", "M69 33l15 -5 10 4 -13 8 -12 -3Z M69 33v8l12 4 13 -8v-5l-13 8Z"],
      ["line", "M73 33l10 -3 M79 36l9 -3"],
    ],
  },
  bbq: {
    name:"巷尾炭火烧烤", group:"便利店与热锅", setting:"brick",
    theme:"再翻一次就可以分着吃", action:"翻动烤串", hint:"点烤肉串，翻动烤串。",
    note:"巷尾炭火烧烤的留言", words:"烧烤店 烤肉 夜宵 烤串", motion:[0,-6,28],
    still:[
      ["ink", "M14 55l70 -13 22 12 -76 18Z"],
      ["wood", "M21 63l5 17 5 -1 -1 -13 M91 60l3 12 4 -1 -1 -13Z"],
      ["coral", "M34 56l9 -5 4 3 -5 5Z M55 52l9 -5 8 4 -8 5Z"],
      ["line", "M24 54l16 11m-4 -14l15 12m-4 -14l15 12m-4 -15l16 12m-4 -15l16 12"],
    ],
    moving:[
      ["wood", "M31 58l53 -32 2 2 -53 33Z"],
      ["gold", "M40 48l9 -2 5 6 -11 5Z M56 39l8 -3 5 7 -9 5Z M69 32l7 -3 5 5 -8 5Z"],
    ],
  },
  dimsum: {
    name:"骑楼早茶楼", group:"便利店与热锅", setting:"window",
    theme:"一壶茶，两笼虾饺", action:"揭开虾饺的竹盖", hint:"点蒸笼盖，揭开虾饺的竹盖。",
    note:"骑楼早茶楼的留言", words:"广东 广式 早茶 粤菜 茶楼", motion:[11,-17,13],
    still:[
      ["wood", "M16 55q30 -17 57 -6l-1 20q-28 17 -55 4Z"],
      ["cream", "M20 54q21 -12 48 -6q-21 18 -48 9Z"],
      ["peach", "M26 54q1 -12 9 -10l8 9 -13 5Z M43 51q1 -13 9 -12l8 9 -13 6Z"],
      ["blue", "M80 63q11 -5 20 0l-4 11 -12 1Z"],
    ],
    moving:[
      ["wood", "M14 52q6 -14 28 -16q22 -1 29 8q-26 20 -57 8Z"],
      ["line", "M20 49q20 6 44 -6 M35 40l12 10m-4 -13l13 10"],
    ],
  },
  claypot: {
    name:"街边煲仔饭", group:"便利店与热锅", setting:"tile",
    theme:"锅边那圈饭焦最香", action:"把酱汁淋进砂锅", hint:"点小酱壶，把酱汁淋进砂锅。",
    note:"街边煲仔饭的留言", words:"广东 煲仔饭 煲饭 腊味", motion:[-10,-7,-33],
    still:[
      ["wood", "M16 53Q43 34 78 47L77 65Q45 86 18 69Z"],
      ["cream", "M21 52Q44 39 74 48Q55 65 22 56Z"],
      ["coral", "M30 52l11 -7 3 4 -11 8Z M40 52l10 -8 4 4 -10 8Z"],
      ["leaf", "M54 49q7 -10 16 -7q-2 8 -15 12Z"],
    ],
    moving:[
      ["blue", "M83 44q-8 -6 -7 -11l8 5q0 -10 8 -10q14 -1 13 13q-6 9 -22 3Z"],
      ["line", "M87 31h10m5 3q10 -7 9 1q0 6 -8 6"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
