import type { AtlasScene } from "./types";
export const flavours = {
  dumpling: {
    name:"冬至饺子馆", group:"风味小店", setting:"counter",
    theme:"把第一笼热气留给你", action:"揭开竹蒸笼", hint:"点笼盖，揭开竹蒸笼。",
    note:"冬至饺子馆的留言", words:"中餐 蒸饺 冬至", motion:[0,-22,-9],
    still:[
      ["wood", "M14 61Q56 44 103 58L100 78Q59 94 18 79Z"],
      ["cream", "M17 60Q53 47 100 58Q65 80 17 60Z"],
      ["peach", "M24 61Q27 45 39 53L46 60Q36 68 24 61Z M47 61Q52 44 62 52L70 60Q58 67 47 61Z M66 57Q73 41 83 50L89 55Q78 64 66 57Z"],
    ],
    moving:[
      ["wood", "M11 58Q15 42 51 40Q87 36 107 52Q84 75 11 58Z"],
      ["line", "M17 54Q57 65 99 51 M27 50L72 59 M37 46L86 55 M51 44L96 52"],
      ["cream", "M50 43Q47 34 56 32Q67 30 65 40L61 41Q63 34 57 35Q53 36 55 42Z"],
    ],
  },
  taiyaki: {
    name:"街口鲷鱼烧铺", group:"风味小店", setting:"awning",
    theme:"掰开是热乎乎的红豆", action:"翻出一尾金色鲷鱼", hint:"点鱼形烤模，翻出一尾金色鲷鱼。",
    note:"街口鲷鱼烧铺的留言", words:"日式 点心 红豆", motion:[3,-12,13],
    still:[
      ["ink", "M19 65Q18 48 44 43Q67 42 78 51L95 40L94 69L77 62Q53 82 25 74Z"],
      ["wood", "M17 65L5 73L8 79L25 70Z M90 63L111 72L113 67L93 57Z"],
      ["cream", "M12 83l26 -6 9 3 -26 7Z"],
    ],
    moving:[
      ["gold", "M24 58Q42 36 71 47L81 51L93 41L91 62L79 57Q62 74 35 68Q22 67 24 58Z"],
      ["line", "M40 50Q48 58 38 66 M49 54q4 6 8 0m0 4q4 6 8 0m0 -7q4 5 8 -1 M82 54l8 -8m-8 9l7 3"],
      ["ink", "M31 55a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"],
    ],
  },
  waffle: {
    name:"格子华夫小屋", group:"风味小店", setting:"window",
    theme:"给你的那块多放一颗莓果", action:"把草莓落在华夫上", hint:"点草莓，把草莓落在华夫上。",
    note:"格子华夫小屋的留言", words:"甜点 下午茶 草莓", motion:[-18,19,-13],
    still:[
      ["blue", "M18 66Q60 43 103 58Q117 75 70 85Q28 89 18 66Z"],
      ["gold", "M29 64L66 46L94 61L56 79Z"],
      ["line", "M35 62l29 13 M44 57l30 14 M53 53l30 14 M40 69l36 -18 M49 74l36 -18"],
      ["cream", "M50 61q-3 -7 6 -9q-1 -8 6 -9q0 8 7 9q8 8 -3 12Z"],
    ],
    moving:[
      ["rose", "M68 34Q69 23 77 26Q87 22 90 31Q89 41 78 48Q70 42 68 34Z"],
      ["leaf", "M72 27l4 -6 4 4 6 -4 -2 6 4 3 -9 -1 -5 4Z"],
      ["line", "M73 33l1 2m6 -4l1 2m3 3l1 2m-8 1l1 2"],
    ],
  },
  sushi: {
    name:"回转寿司吧", group:"风味小店", setting:"counter",
    theme:"等那只蓝碟转到你面前", action:"把寿司送到面前", hint:"点蓝色小碟，把寿司送到面前。",
    note:"回转寿司吧的留言", words:"日料 鱼生 回转", motion:[30,5,0],
    still:[
      ["wood", "M6 66L90 44L116 57L30 82Z"],
      ["ink", "M12 66L89 47L108 56L30 77Z"],
      ["line", "M22 67l7 4m5 -7l7 4m7 -8l6 4m7 -7l6 4m7 -7l6 4"],
    ],
    moving:[
      ["blue", "M17 57q15 -10 35 -4q9 7 -12 12q-15 3 -23 -8Z"],
      ["cream", "M24 54q0 -7 13 -10q13 -1 12 8l-5 5 -16 1Z"],
      ["coral", "M22 51q6 -12 21 -12l8 8q-13 0 -23 10Z"],
      ["line", "M30 45l5 6m1 -9l6 6"],
    ],
  },
  noodlepress: {
    name:"意面手作厨房", group:"风味小店", setting:"tile",
    theme:"一团面变成两人份的晚餐", action:"摇出长面条", hint:"点压面机的摇柄，摇出长面条。",
    note:"意面手作厨房的留言", words:"意大利 面条 西餐", motion:[0,0,85,83,49],
    still:[
      ["blue", "M26 65L30 40L65 30L84 37L77 68L43 78Z"],
      ["cream", "M31 39L65 29L83 36L48 48Z"],
      ["ink", "M40 41L66 33L74 36L49 44Z"],
      ["gold", "M40 60L56 55L59 71L63 76L47 82L42 72Z"],
      ["line", "M44 61l6 15m-2 -17l6 16m-2 -17l6 15"],
      ["cream", "M18 81l16 -6 8 4 -17 6Z"],
    ],
    moving:[
      ["wood", "M81 48l18 -5 3 4 -19 5Z M97 44q0 -8 5 -10q5 0 3 7l-5 6Z"],
    ],
  },
  jam: {
    name:"山莓果酱厨房", group:"风味小店", setting:"window",
    theme:"把山路上的甜装进瓶子", action:"将木勺伸进果酱", hint:"点木勺，将木勺伸进果酱。",
    note:"山莓果酱厨房的留言", words:"果酱 蓝莓 早餐", motion:[-9,19,-14],
    still:[
      ["rose", "M22 47L28 75Q47 87 72 71L77 45Z"],
      ["plum", "M20 47Q46 34 79 44Q64 59 20 47Z"],
      ["line", "M27 56q19 8 41 0 M21 53q-16 -4 -12 6q3 6 16 4"],
      ["cream", "M86 61h16l3 5v15q-8 6 -22 2V67Z"],
      ["rose", "M85 71q8 -3 18 -1v9q-9 5 -18 2Z"],
      ["leaf", "M17 77q5 -8 13 -7q-4 8 -13 7Z"],
    ],
    moving:[
      ["wood", "M51 35q-8 1 -10 -5q-1 -6 7 -8q6 -1 8 3l29 -14 2 3 -30 16q0 5 -6 5Z"],
    ],
  },
  patisserie: {
    name:"橱窗蛋糕店", group:"风味小店", setting:"awning",
    theme:"最后一颗樱桃由你放", action:"把樱桃放上奶油", hint:"点红樱桃，把樱桃放上奶油。",
    note:"橱窗蛋糕店的留言", words:"蛋糕 生日 甜点", motion:[0,18,0],
    still:[
      ["blue", "M20 71q39 -12 73 -4q10 8 -23 15q-32 4 -50 -5Z"],
      ["gold", "M28 51l46 -7 14 12 -2 14 -49 8 -9 -10Z"],
      ["cream", "M28 50l45 -10 16 14 -51 10Z"],
      ["rose", "M30 61l9 8 46 -9v4l-47 10 -8 -9Z"],
    ],
    moving:[
      ["coral", "M55 28q-6 -9 2 -12q7 -4 11 2q5 7 -4 13q-6 3 -9 -3Z"],
      ["line", "M62 18q0 -10 9 -13"],
    ],
  },
  citrus: {
    name:"海岸柠檬水摊", group:"风味小店", setting:"sea",
    theme:"把夏天切成一片柠檬", action:"将柠檬片搭上杯沿", hint:"点柠檬片，将柠檬片搭上杯沿。",
    note:"海岸柠檬水摊的留言", words:"果汁 饮品 海岛", motion:[14,15,0],
    still:[
      ["blue", "M34 39q18 -7 40 -3l-4 40q-17 9 -30 2Z"],
      ["gold", "M38 54q15 4 33 -2l-4 22q-12 7 -25 1Z"],
      ["line", "M38 40q16 4 35 -3 M62 54l8 -34 9 -4"],
      ["leaf", "M82 72q5 -11 16 -10q-2 10 -16 10Z"],
    ],
    moving:[
      ["gold", "M42 20a11 11 0 1 0 22 0a11 11 0 1 0 -22 0"],
      ["line", "M53 10v20m-9 -10h18m-16 -6l14 13m-13 0l13 -14"],
    ],
  },
  riceball: {
    name:"山路饭团亭", group:"风味小店", setting:"bamboo",
    theme:"为远足包好一份午饭", action:"盖上竹叶", hint:"点竹叶，盖上竹叶。",
    note:"山路饭团亭的留言", words:"便当 野餐 饭团", motion:[-9,13,-12],
    still:[
      ["wood", "M17 69l48 -17 37 13 -48 19Z"],
      ["cream", "M31 65q3 -10 13 -22q5 -5 9 0l11 18q-12 10 -33 4Z M55 69q5 -11 14 -23q5 -4 9 1l9 16q-9 9 -32 6Z"],
      ["ink", "M43 59l9 -2 4 9 -11 2Z M68 63l9 -3 3 8 -10 3Z"],
      ["line", "M33 78l39 -16"],
    ],
    moving:[
      ["leaf", "M39 40q23 -24 50 -13q-16 23 -50 13Z"],
      ["line", "M40 40l46 -12m-32 8l7 -9m6 5l9 2"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
