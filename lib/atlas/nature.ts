import type { AtlasScene } from "./types";
export const nature = {
  sail: {
    name:"白帆游艇港", group:"山野水岸", setting:"sea",
    theme:"海风把帆吹向远处", action:"让帆船驶离栈桥", hint:"点帆船，让帆船驶离栈桥。",
    note:"白帆游艇港的留言", words:"码头 海港 航海", motion:[22,-7,-3],
    still:[
      ["wood", "M3 72l31 -9 16 6 -31 9Z M11 74v9h3v-10Z"],
    ],
    moving:[
      ["blue", "M28 57l44 -6 -10 12 -25 4Z"],
      ["cream", "M47 53l3 -34 18 30Z"],
      ["gold", "M45 54l-16 2 18 -27Z"],
    ],
  },
  balloon: {
    name:"清晨热气球谷", group:"山野水岸", setting:"sky",
    theme:"从篮筐往下看山谷", action:"升起热气球", hint:"点藤篮，升起热气球。",
    note:"清晨热气球谷的留言", words:"土耳其 日出 热气球", motion:[8,-22,4],
    still:[
      ["leaf", "M7 77l28 -17 24 9 19 -8 27 8 -40 13Z"],
    ],
    moving:[
      ["coral", "M34 40q-8 -25 17 -27q28 -1 23 23q-2 12 -17 22l-10 1Z"],
      ["gold", "M47 18q-9 20 4 38h6q10 -24 1 -40Z"],
      ["line", "M46 57l4 13m10 -14l-1 14"],
      ["wood", "M47 68l16 -1 -3 9 -10 1Z"],
    ],
  },
  watermill: {
    name:"溪边水车磨坊", group:"山野水岸", setting:"bamboo",
    theme:"水从木槽里流过来", action:"转动木水轮", hint:"点水轮，转动木水轮。",
    note:"溪边水车磨坊的留言", words:"溪水 乡村 磨坊", motion:[0,0,98,63,55],
    still:[
      ["wood", "M12 67V38l26 -13 26 7v38Z"],
      ["coral", "M7 37l30 -21 31 10 -30 16Z"],
    ],
    moving:[
      ["wood", "M42 55a21 21 0 1 0 42 0a21 21 0 1 0 -42 0 M49 55a14 14 0 1 1 28 0a14 14 0 1 1 -28 0"],
      ["line", "M63 35v41 M43 55h40 M49 40l28 29m-27 0l26 -29"],
    ],
  },
  birdhide: {
    name:"湿地观鸟亭", group:"山野水岸", setting:"meadow",
    theme:"芦苇边飞起一只白鹭", action:"让白鹭掠过芦苇", hint:"点白鹭，让白鹭掠过芦苇。",
    note:"湿地观鸟亭的留言", words:"候鸟 湿地 自然", motion:[22,-16,0],
    still:[
      ["leaf", "M11 77l9 -32 1 22 9 -14 -5 24Z M77 75l8 -28 -1 21 10 -15 -6 24Z"],
      ["wood", "M24 76l4 -36 2 0 -3 36Z M28 43q-4 -6 1 -12q5 -1 3 11Z"],
    ],
    moving:[
      ["cream", "M28 51q8 -5 14 -4q-7 -9 -9 -18q12 3 22 17l13 -3q7 -2 9 -8l5 2q-2 8 -12 11l-14 6 -14 -1 -11 5Z"],
      ["line", "M78 36l9 0 M43 53l-10 7"],
    ],
  },
  orchard: {
    name:"苹果采摘园", group:"山野水岸", setting:"meadow",
    theme:"最高枝上的那颗红了", action:"把苹果摘进篮子", hint:"点苹果，把苹果摘进篮子。",
    note:"苹果采摘园的留言", words:"果园 秋游 水果", motion:[11,25,8],
    still:[
      ["wood", "M6 31q26 6 54 -13l6 -1q-19 23 -59 22Z"],
      ["leaf", "M39 28q5 -14 21 -12q-4 12 -21 12Z"],
      ["wood", "M48 66l42 -6 -4 17 -28 6Z"],
      ["line", "M53 65q5 -29 30 -5 M57 69l23 -4m-20 9l19 -3"],
    ],
    moving:[
      ["rose", "M47 37q4 -8 10 -4q8 -6 13 1q5 13 -8 18q-11 2 -15 -15Z"],
      ["line", "M58 33l3 -8"],
    ],
  },
  waterfall: {
    name:"山谷瀑布", group:"山野水岸", setting:"mountain",
    theme:"顺着水声找到彩虹", action:"让虹弧升出水雾", hint:"点彩虹，让虹弧升出水雾。",
    note:"山谷瀑布的留言", words:"山水 徒步 瀑布", motion:[0,-13,0],
    still:[
      ["metal", "M19 70l3 -37 29 -14 34 10 13 32 -25 10Z"],
      ["blue", "M42 29l26 -3 -8 29 9 13 -29 7 -4 -7 10 -24Z"],
      ["line", "M49 34l-3 17m11 -19l-4 23"],
    ],
    moving:[
      ["rose", "M35 58q17 -30 47 -17l-1 4q-28 -10 -43 16Z"],
      ["gold", "M39 59q15 -25 42 -14v3q-24 -8 -39 14Z"],
    ],
  },
  lavender: {
    name:"山坡薰衣草田", group:"山野水岸", setting:"meadow",
    theme:"把一小束紫色带回家", action:"把花束收进纸筒", hint:"点花束，把花束收进纸筒。",
    note:"山坡薰衣草田的留言", words:"花田 香草 夏日", motion:[6,16,5],
    still:[
      ["wood", "M44 52l26 -4 -4 27 -13 5Z"],
      ["line", "M23 74l9 -21m50 18l7 -25"],
    ],
    moving:[
      ["leaf", "M48 50l-9 -26 3 -1 12 28Z M52 49l4 -33 3 1 -4 34Z M54 50l14 -29 3 1 -13 30Z"],
      ["plum", "M36 26q-8 -12 -4 -17q7 0 12 14Z M53 22q-3 -15 4 -19q5 5 1 19Z M65 26q0 -11 12 -15q4 6 -8 17Z"],
    ],
  },
  snowman: {
    name:"初雪小院", group:"山野水岸", setting:"snow",
    theme:"胡萝卜鼻子有一点歪", action:"把鼻子装到雪人脸上", hint:"点胡萝卜，把鼻子装到雪人脸上。",
    note:"初雪小院的留言", words:"冬天 堆雪人 雪地", motion:[-18,4,0],
    still:[
      ["cream", "M30 64q-4 -17 17 -22q23 -4 30 13q9 21 -17 25q-23 4 -30 -16Z M38 35q0 -14 15 -15q17 -2 20 12q1 14 -16 16q-16 2 -19 -13Z"],
      ["ink", "M48 31h3v3h-3Z M59 29h3v3h-3Z"],
      ["rose", "M40 44l30 -4 -2 6 -24 6Z"],
    ],
    moving:[
      ["coral", "M72 33l18 -2 -18 7Z"],
    ],
  },
  shells: {
    name:"潮汐拾贝滩", group:"山野水岸", setting:"sea",
    theme:"退潮留下一枚扇贝", action:"把贝壳放进竹篮", hint:"点贝壳，把贝壳放进竹篮。",
    note:"潮汐拾贝滩的留言", words:"赶海 沙滩 贝壳", motion:[28,-5,-8],
    still:[
      ["wood", "M64 64l35 -4 -6 16 -22 3Z"],
      ["line", "M68 63q4 -28 25 -4 M73 69l19 -2"],
    ],
    moving:[
      ["peach", "M24 62q-7 -6 -3 -10q-2 -8 5 -9q4 -8 11 -5q8 -5 13 4q10 0 9 10l-17 16Z"],
      ["line", "M39 63l-11 -15m12 15l-4 -20m5 20l5 -21m-3 20l10 -14"],
    ],
  },
  fireflies: {
    name:"萤火虫栈道", group:"山野水岸", setting:"night",
    theme:"天黑后沿着微光走", action:"让萤火虫飞过提灯", hint:"点萤火虫，让萤火虫飞过提灯。",
    note:"萤火虫栈道的留言", words:"森林 河岸 夏夜", motion:[20,-15,-8],
    still:[
      ["wood", "M11 66l57 -12 28 8 -59 16Z"],
      ["line", "M21 66l12 4m-1 -7l13 5m0 -8l14 5"],
      ["blue", "M63 44l14 -3 6 23 -19 4Z"],
      ["line", "M66 43q-1 -18 9 -2"],
    ],
    moving:[
      ["gold", "M27 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M41 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M46 50a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
