import type { AtlasScene } from "./types";
export const season = {
  mooncake: {
    name:"中秋月饼作坊", group:"节日与日常", setting:"workshop",
    theme:"把月亮印在饼皮上", action:"压下月饼模", hint:"点木模，压下月饼模。",
    note:"中秋月饼作坊的留言", words:"中秋 节日 月饼", motion:[0,18,0],
    still:[
      ["wood", "M12 70l54 -15 30 12 -53 16Z"],
      ["gold", "M36 61q2 -9 15 -12q16 -2 21 6l-2 8 -26 6Z"],
    ],
    moving:[
      ["wood", "M31 40l26 -9 18 7 -25 12Z M44 34l4 -13 8 -1 5 10Z"],
      ["line", "M37 40l18 -7 11 4 -17 8Z"],
    ],
  },
  lantern: {
    name:"元宵花灯街", group:"节日与日常", setting:"night",
    theme:"把那盏兔子灯挂高一点", action:"挂起兔子灯", hint:"点兔子灯，挂起兔子灯。",
    note:"元宵花灯街的留言", words:"元宵 灯会 夜市", motion:[6,-16,2],
    still:[
      ["wood", "M15 80l4 -58 5 -1 -4 58Z M19 24l77 -12 2 3 -77 13Z"],
    ],
    moving:[
      ["cream", "M38 50q-4 -11 9 -17q1 -14 5 -13q5 1 3 12q6 -13 10 -10q3 3 -2 12q13 6 8 18q-15 13 -30 3Z"],
      ["rose", "M49 54l14 -3 1 6 -14 3Z"],
      ["line", "M55 33q1 -9 8 -12 M51 59v11m5 -12v12"],
    ],
  },
  firework: {
    name:"跨年烟花堤岸", group:"节日与日常", setting:"night",
    theme:"把新年的第一束光点亮", action:"让礼花升上夜空", hint:"点纸礼花，让礼花升上夜空。",
    note:"跨年烟花堤岸的留言", words:"跨年 烟花 节日", motion:[5,-20,18],
    still:[
      ["blue", "M10 73l67 -11 25 6 -67 13Z"],
      ["wood", "M37 64l-3 -12 12 -3 5 13Z"],
    ],
    moving:[
      ["gold", "M48 41l-9 -9 3 -2 8 10Z M55 38l3 -13 3 1 -4 13Z M60 43l12 -8 2 3 -13 7Z"],
      ["rose", "M49 46l-14 4v3l14 -5Z M57 47l7 12 3 -2 -8 -11Z"],
    ],
  },
  christmastree: {
    name:"圣诞树小广场", group:"节日与日常", setting:"snow",
    theme:"树尖上还差一颗星", action:"把星星挂上树尖", hint:"点金色星星，把星星挂上树尖。",
    note:"圣诞树小广场的留言", words:"圣诞 冬日 装饰", motion:[-13,-12,0],
    still:[
      ["wood", "M48 65h10v16H48Z"],
      ["leaf", "M21 66l14 -19 -9 2 15 -18 -6 1 17 -20 19 20 -8 -1 17 18 -9 -2 16 18Z"],
      ["rose", "M38 53a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M56 41a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"],
    ],
    moving:[
      ["gold", "M65 16l3 6 7 0 -5 5 1 7 -7 -4 -6 4 1 -7 -5 -4 8 -1Z"],
    ],
  },
  birthday: {
    name:"生日烛光餐桌", group:"节日与日常", setting:"counter",
    theme:"把愿望留给吹蜡烛的人", action:"把小蜡烛插进蛋糕", hint:"点蜡烛，把小蜡烛插进蛋糕。",
    note:"生日烛光餐桌的留言", words:"庆生 生日派对 蛋糕", motion:[0,15,0],
    still:[
      ["blue", "M18 71q30 -16 69 -6q-14 21 -57 13Z"],
      ["peach", "M28 49q23 -15 51 -6v22q-24 16 -49 5Z"],
      ["cream", "M28 48q16 -14 48 -9l5 5q-15 13 -50 13Z"],
    ],
    moving:[
      ["rose", "M50 32l-1 -17 5 -1 2 17Z"],
      ["gold", "M48 15q-2 -6 4 -12q6 8 1 12Z"],
    ],
  },
  picnic: {
    name:"樱花树下野餐", group:"节日与日常", setting:"meadow",
    theme:"把饭盒摆在毯子正中间", action:"打开野餐篮", hint:"点篮盖，打开野餐篮。",
    note:"樱花树下野餐的留言", words:"春天 赏花 公园", motion:[-9,-15,-15],
    still:[
      ["rose", "M7 68l61 -18 40 16 -64 19Z"],
      ["line", "M18 64l39 15m-26 -19l40 15m-25 -20l40 15 M27 74l59 -17"],
      ["wood", "M30 55l40 -9 11 7 -6 16 -31 8Z"],
    ],
    moving:[
      ["wood", "M27 51l40 -12 16 9 -42 14Z"],
      ["line", "M35 51l32 -9m-25 13l31 -9"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
