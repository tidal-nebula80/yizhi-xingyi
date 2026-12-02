import type { AtlasScene } from "./types";
export const streetFood = {
  bao: {
    name:"清晨包子铺", group:"街头小吃", setting:"awning",
    theme:"第一笼留个热包子", action:"把包子夹进纸袋", hint:"点包子，把包子夹进纸袋。",
    note:"清晨包子铺的留言", words:"早餐 小笼包 包点", motion:[25,12,0],
    still:[
      ["wood", "M11 56q34 -16 61 -5v19q-33 17 -59 6Z"],
      ["cream", "M59 62l34 -9 8 20 -30 9Z"],
    ],
    moving:[
      ["cream", "M28 53q-2 -9 10 -16q5 -9 10 -3q12 3 12 15q-9 14 -32 4Z"],
      ["line", "M35 48l8 -10m1 0l1 10m1 -10l7 7"],
    ],
  },
  crepe: {
    name:"煎饼果子摊", group:"街头小吃", setting:"brick",
    theme:"薄脆记得加两片", action:"把薄脆放到煎饼中间", hint:"点薄脆，把薄脆放到煎饼中间。",
    note:"煎饼果子摊的留言", words:"天津 煎饼 早餐 小吃", motion:[-12,13,10],
    still:[
      ["ink", "M10 58q5 -21 48 -22q39 -3 41 17q-2 19 -44 22q-34 0 -45 -12Z"],
      ["gold", "M16 55q6 -14 42 -15q34 -1 33 13q-5 14 -39 16q-25 0 -36 -9Z"],
      ["leaf", "M32 52l9 -4 3 3 -9 4Z M59 59l8 -4 4 2 -7 5Z"],
    ],
    moving:[
      ["wood", "M48 37l9 -8 7 2 5 -7 14 8 -7 12 -16 3Z"],
      ["line", "M55 35l10 4m1 -8l8 4"],
    ],
  },
  takoyaki: {
    name:"章鱼烧夜摊", group:"街头小吃", setting:"awning",
    theme:"竹签挑起滚烫的一颗", action:"挑起章鱼小丸子", hint:"点竹签，挑起章鱼小丸子。",
    note:"章鱼烧夜摊的留言", words:"日本 夜市 小吃 章鱼烧", motion:[10,-17,-10],
    still:[
      ["metal", "M9 53l62 -13 32 13 -65 20Z M10 55l28 19 64 -17v8L37 84 10 66Z"],
      ["gold", "M22 54q0 -10 10 -9q8 0 8 8q-8 6 -18 1Z M44 51q0 -10 10 -9q8 1 7 8q-7 6 -17 1Z M40 62q0 -10 10 -9q8 0 8 8q-8 6 -18 1Z"],
    ],
    moving:[
      ["gold", "M61 57q0 -13 12 -12q11 2 10 10q-8 9 -22 2Z"],
      ["line", "M71 49l13 -25 M65 52q5 -5 12 0"],
    ],
  },
  pizza: {
    name:"窑烤披萨店", group:"街头小吃", setting:"brick",
    theme:"拉丝的那一角给你", action:"分出一角披萨", hint:"点披萨角，分出一角披萨。",
    note:"窑烤披萨店的留言", words:"意大利 披萨 必胜 美食", motion:[13,-10,10],
    still:[
      ["wood", "M9 60q22 -25 63 -19l21 15 16 2 -2 5 -18 0q-36 28 -77 10Z"],
      ["gold", "M16 58q17 -19 52 -15l16 11 -36 4 21 10q-30 9 -52 -1Z"],
      ["coral", "M24 56q6 -6 12 -3q3 5 -5 7Z M46 49q8 -5 12 0l-6 5Z"],
    ],
    moving:[
      ["gold", "M49 58l34 -3 -12 13Z"],
      ["coral", "M64 59l8 -2 4 3 -8 3Z"],
    ],
  },
  taco: {
    name:"彩旗塔可餐车", group:"街头小吃", setting:"awning",
    theme:"青柠汁落在塔可上", action:"把青柠移到饼边", hint:"点青柠角，把青柠移到饼边。",
    note:"彩旗塔可餐车的留言", words:"墨西哥 卷饼 餐车", motion:[-15,10,-22],
    still:[
      ["cream", "M14 72l55 -15 31 9 -56 17Z"],
      ["gold", "M28 65q-4 -23 15 -34q18 -8 30 17l5 14Z"],
      ["leaf", "M35 56l6 -11 7 5 5 -12 8 8 7 -3 6 11Z"],
      ["gold", "M39 66q1 -21 16 -25q16 -6 24 20Z"],
    ],
    moving:[
      ["leaf", "M75 29l25 4q-10 14 -25 -4Z"],
      ["line", "M80 31l12 4m-6 -3l5 5"],
    ],
  },
  curry: {
    name:"香料咖喱屋", group:"街头小吃", setting:"tile",
    theme:"把浓咖喱舀到米饭旁", action:"把咖喱勺移到饭边", hint:"点汤勺，把咖喱勺移到饭边。",
    note:"香料咖喱屋的留言", words:"印度 咖喱 西餐 香料", motion:[-16,9,-15],
    still:[
      ["blue", "M13 60q16 -22 57 -18q34 2 31 17q-8 18 -46 20q-32 1 -42 -12Z"],
      ["cream", "M20 59q9 -17 31 -16q12 2 13 15q-19 12 -44 5Z"],
      ["gold", "M53 65q3 -14 18 -16q20 -5 25 5q-1 12 -26 14Z"],
    ],
    moving:[
      ["metal", "M70 42q-7 -6 5 -10l12 -2 18 -13 2 2 -17 15q-5 12 -20 8Z"],
      ["gold", "M72 38l11 -4 4 2 -10 5Z"],
    ],
  },
  toast: {
    name:"港式冰室", group:"街头小吃", setting:"tile",
    theme:"趁牛油还没有融化", action:"把牛油放上西多士", hint:"点牛油块，把牛油放上西多士。",
    note:"港式冰室的留言", words:"香港 茶餐厅 奶茶 吐司", motion:[-3,14,0],
    still:[
      ["cream", "M10 68l50 -16 31 12 -52 18Z"],
      ["wood", "M21 58l37 -13 22 12v11L41 78 21 68Z"],
      ["gold", "M21 57l38 -13 21 12 -40 13Z"],
      ["blue", "M84 42q12 -4 19 0l-3 28 -13 1Z"],
    ],
    moving:[
      ["gold", "M43 38l15 -5 9 5 -16 6 -8 -3Z"],
      ["line", "M44 39l8 3 14 -5"],
    ],
  },
  tanghulu: {
    name:"胡同糖葫芦车", group:"街头小吃", setting:"brick",
    theme:"挑一串最红的山楂", action:"抽出糖葫芦", hint:"点山楂串，抽出糖葫芦。",
    note:"胡同糖葫芦车的留言", words:"北京 冰糖 小吃 山楂", motion:[10,-17,10],
    still:[
      ["wood", "M30 62l36 -8 25 10 -36 11Z M31 64v8l23 10 36 -11v-7l-36 10Z"],
      ["gold", "M40 65l-9 -34 3 -1 10 34Z M66 63l13 -38 2 1 -12 38Z"],
      ["coral", "M28 31a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M31 41a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"],
    ],
    moving:[
      ["wood", "M52 63l6 -45 2 0 -5 45Z"],
      ["rose", "M51 29a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M50 41a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"],
    ],
  },
  boba: {
    name:"放学珍珠奶茶铺", group:"街头小吃", setting:"window",
    theme:"吸管插下去的那一声", action:"把粗吸管插进杯盖", hint:"点吸管，把粗吸管插进杯盖。",
    note:"放学珍珠奶茶铺的留言", words:"饮料 奶茶店 珍珠", motion:[-4,17,0],
    still:[
      ["peach", "M33 37q23 -7 48 -4l-6 43q-17 9 -35 1Z"],
      ["cream", "M30 37q23 -9 53 -5v5q-26 8 -53 5Z"],
      ["ink", "M44 67a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M56 72a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M68 64a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"],
    ],
    moving:[
      ["rose", "M59 31l6 -26 6 -1 -7 27Z"],
      ["line", "M64 23l4 -2m-3 -6l5 -2"],
    ],
  },
  bento: {
    name:"站前便当屋", group:"街头小吃", setting:"counter",
    theme:"午饭也想和你一起打开", action:"移开便当盒盖", hint:"点盒盖，移开便当盒盖。",
    note:"站前便当屋的留言", words:"日式 铁路 盒饭 午餐", motion:[14,-22,8],
    still:[
      ["wood", "M16 52l58 -13 27 14 -57 22 -28 -12Z M16 56v12l28 13 56 -22v-6l-56 20Z"],
      ["cream", "M22 54l24 -7 16 8 -26 10Z"],
      ["coral", "M57 48l15 -4 13 7 -16 6Z"],
      ["leaf", "M64 58l17 -6 10 4 -16 7Z"],
    ],
    moving:[
      ["wood", "M13 49l59 -15 28 13 -58 22Z"],
      ["line", "M24 50l46 -12 17 9 -46 16Z"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
