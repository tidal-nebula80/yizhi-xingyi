import type { AtlasScene } from "./types";
export const craft = {
  printshop: {
    name:"铅字印刷室", group:"手作与展馆", setting:"workshop",
    theme:"把今天印在纸上", action:"压下印字板", hint:"点字板，压下印字板。",
    note:"铅字印刷室的留言", words:"活字 印刷 手作", motion:[0,15,0],
    still:[
      ["wood", "M14 68l56 -15 30 10 -56 18Z"],
      ["cream", "M25 65l40 -9 19 6 -40 12Z"],
    ],
    moving:[
      ["ink", "M25 44l39 -9 19 7 -39 13Z"],
      ["wood", "M37 38l5 -11 12 -3 10 6 -6 5 -7 -2 -5 10Z"],
    ],
  },
  painting: {
    name:"午后水彩画室", group:"手作与展馆", setting:"window",
    theme:"落下画里的最后一笔", action:"把笔尖送到山脊", hint:"点画笔，把笔尖送到山脊。",
    note:"午后水彩画室的留言", words:"画画 美术 写生", motion:[-12,7,-12],
    still:[
      ["wood", "M26 79l17 -63 4 0 -15 64Z M71 79l-14 -62 4 -1 17 61Z"],
      ["cream", "M26 29l45 -5 5 37 -47 7Z"],
      ["leaf", "M31 59l12 -18 8 9 10 -12 11 17Z"],
    ],
    moving:[
      ["wood", "M62 43l22 -26 3 2 -20 28Z"],
      ["blue", "M62 42l6 4 -10 7Z"],
    ],
  },
  musicbox: {
    name:"木盒音乐工坊", group:"手作与展馆", setting:"workshop",
    theme:"替这首曲子上发条", action:"转动发条钥匙", hint:"点钥匙，转动发条钥匙。",
    note:"木盒音乐工坊的留言", words:"八音盒 音乐盒 手作", motion:[0,0,95,82,56],
    still:[
      ["wood", "M19 43l44 -10 24 10 -43 15Z M19 43v24l26 13 43 -17V43L44 58Z"],
      ["metal", "M29 43l20 -6 12 4 -21 7Z"],
    ],
    moving:[
      ["gold", "M80 54l17 -7q-1 -10 7 -10q7 4 0 11q9 4 4 10q-8 4 -11 -6l-16 7Z"],
    ],
  },
  loom: {
    name:"织布工坊", group:"手作与展馆", setting:"workshop",
    theme:"多织一行湖蓝色", action:"让梭子穿过经线", hint:"点梭子，让梭子穿过经线。",
    note:"织布工坊的留言", words:"纺织 手工 织机", motion:[27,-4,0],
    still:[
      ["wood", "M17 77l12 -53 5 -1 -11 54Z M79 70l-1 -52 5 -1 3 52Z M28 25l54 -9 2 6 -56 10Z"],
      ["line", "M35 32l-6 36m13 -37l-5 36m13 -38l-5 37m13 -38l-4 37m12 -39l-2 37m9 -39v37"],
      ["blue", "M28 55l48 -8 2 12 -53 10Z"],
    ],
    moving:[
      ["gold", "M24 51l15 -8 17 2 -15 7Z"],
    ],
  },
  piano: {
    name:"排练厅钢琴", group:"手作与展馆", setting:"window",
    theme:"把谱架上的下一页翻开", action:"翻开乐谱", hint:"点谱页，翻开乐谱。",
    note:"排练厅钢琴的留言", words:"音乐 琴房 演奏", motion:[-12,-6,-16],
    still:[
      ["ink", "M13 53l56 -21 27 11 -52 28 -31 -9Z M24 62v17l5 1 2 -16Z M80 53v16l5 -2v-16Z"],
      ["cream", "M20 54l41 -16 10 4 -42 18Z"],
      ["line", "M28 53l5 3m2 -6l5 3m2 -6l5 3m2 -6l5 3"],
    ],
    moving:[
      ["cream", "M48 38l16 -5 -3 -17 -16 4Z"],
      ["line", "M48 25l10 -3m-9 8l10 -3"],
    ],
  },
  gallery: {
    name:"版画展览厅", group:"手作与展馆", setting:"stone",
    theme:"把新作挂在你看得见的地方", action:"把版画挂上画架", hint:"点画框，把版画挂上画架。",
    note:"版画展览厅的留言", words:"美术馆 展览 画廊", motion:[-8,-13,-4],
    still:[
      ["wood", "M28 78l20 -57h5L34 79Z M68 79l-12 -61 5 1 14 59Z M26 64l53 -7v5l-54 7Z"],
    ],
    moving:[
      ["wood", "M35 42l41 -7 3 29 -41 9Z"],
      ["cream", "M40 45l32 -5 2 20 -32 7Z"],
      ["plum", "M44 61l8 -12 7 5 7 -10 5 14Z"],
    ],
  },
  fossil: {
    name:"化石修复台", group:"手作与展馆", setting:"workshop",
    theme:"尘土底下藏着亿万年前的海", action:"刷过菊石化石", hint:"点小刷子，刷过菊石化石。",
    note:"化石修复台的留言", words:"博物馆 考古 自然史", motion:[-14,10,-10],
    still:[
      ["wood", "M12 66l60 -22 31 15 -60 25Z"],
      ["gold", "M26 60l14 -15 21 -5 15 9 -4 12 -29 10Z"],
      ["line", "M38 59q-4 -10 8 -14q16 -6 17 5q1 11 -12 11q-10 0 -7 -8q2 -4 8 -4q6 1 2 6"],
    ],
    moving:[
      ["wood", "M62 42l21 -24 3 3 -20 24Z"],
      ["cream", "M58 39l11 6 -7 9 -12 -6Z"],
    ],
  },
  puppet: {
    name:"小小木偶剧场", group:"手作与展馆", setting:"stage",
    theme:"让小狐狸出来谢幕", action:"把狐狸送到舞台中央", hint:"点小狐狸，把狐狸送到舞台中央。",
    note:"小小木偶剧场的留言", words:"木偶戏 剧院 舞台", motion:[20,-6,3],
    still:[
      ["wood", "M13 66l75 -10 14 9 -76 13Z"],
      ["rose", "M13 29l15 -2 -4 33 -10 6Z M84 22l13 -2 2 35 -10 5Z"],
    ],
    moving:[
      ["wood", "M36 61l3 -18 11 -2 4 20 -9 8Z"],
      ["coral", "M34 46l-2 -13 10 4 6 -9 6 11 -4 10 -8 4Z"],
      ["cream", "M36 43l8 3 8 -6 -5 10 -5 2Z"],
    ],
  },
  origami: {
    name:"折纸教室", group:"手作与展馆", setting:"window",
    theme:"让纸鹤试着飞一次", action:"托起纸鹤", hint:"点纸鹤，托起纸鹤。",
    note:"折纸教室的留言", words:"千纸鹤 手工 折纸", motion:[13,-18,-8],
    still:[
      ["wood", "M12 70l53 -16 35 12 -55 19Z"],
      ["blue", "M25 65l20 -5 16 5 -21 8Z"],
    ],
    moving:[
      ["cream", "M28 46l20 3 15 -21 0 18 19 -11 -12 18 -12 3 -10 8 -6 -10Z"],
      ["line", "M48 49l13 3 2 -17 M46 52l12 4 12 -4"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
