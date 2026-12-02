import type { AtlasScene } from "./types";
export const city = {
  tram: {
    name:"梧桐路电车站", group:"城市漫游", setting:"brick",
    theme:"一起坐到终点站", action:"让电车滑进站台", hint:"点绿色电车，让电车滑进站台。",
    note:"梧桐路电车站的留言", words:"有轨电车 城市 交通", motion:[20,4,0],
    still:[
      ["metal", "M7 76l95 -17 8 3 -96 18Z"],
      ["wood", "M91 53V28h4v25Z"],
    ],
    moving:[
      ["leaf", "M17 44l34 -7 17 7v18l-40 8 -11 -6Z"],
      ["blue", "M21 46l9 -2v9l-9 2Z M33 43l13 -2v9l-13 3Z M51 42l11 4v8l-11 -3Z"],
      ["line", "M30 40l9 -14 10 11 M25 67v5m28 -12v5"],
    ],
  },
  barber: {
    name:"红白灯理发室", group:"城市漫游", setting:"window",
    theme:"镜子里多了两个笑脸", action:"转动理发灯", hint:"点红白转灯，转动理发灯。",
    note:"红白灯理发室的留言", words:"理发店 街角", motion:[0,0,180,82,44],
    still:[
      ["wood", "M22 62l24 -9 18 7 -23 9Z M39 67h4v13h-4Z"],
      ["rose", "M22 61l-4 -18 16 -5 8 22Z"],
      ["metal", "M69 21h24v5H69Z M69 61h24v5H69Z"],
    ],
    moving:[
      ["cream", "M72 28h18v32H72Z"],
      ["rose", "M72 35l18 -7v7l-18 8Z M72 50l18 -7v7l-18 8Z"],
    ],
  },
  laundry: {
    name:"街角洗衣房", group:"城市漫游", setting:"tile",
    theme:"等衣服转完这一圈", action:"转动滚筒", hint:"点滚筒，转动滚筒。",
    note:"街角洗衣房的留言", words:"洗衣店 自助 烘干", motion:[0,0,155,53,53],
    still:[
      ["metal", "M21 26l53 -5 5 51 -57 8Z"],
      ["blue", "M28 30l27 -2v5l-27 3Z"],
      ["cream", "M83 62l13 -2 4 15 -15 3Z"],
    ],
    moving:[
      ["ink", "M33 53a20 17 0 1 0 40 0a20 17 0 1 0 -40 0"],
      ["blue", "M38 53q7 -10 14 -3t16 -3q2 17 -14 18q-13 0 -16 -12Z"],
    ],
  },
  fountain: {
    name:"鸽子广场喷泉", group:"城市漫游", setting:"stone",
    theme:"把一枚愿望投进去", action:"把硬币投进泉池", hint:"点硬币，把硬币投进泉池。",
    note:"鸽子广场喷泉的留言", words:"广场 许愿池 硬币", motion:[8,27,0],
    still:[
      ["blue", "M13 63q29 -15 76 -6l9 11q-39 20 -78 8Z"],
      ["metal", "M43 62l7 -24 7 -1 6 25Z M29 42q23 -9 48 -5q-11 16 -46 11Z"],
      ["line", "M52 36q-12 -24 -20 0 M54 36q13 -33 25 -4"],
    ],
    moving:[
      ["gold", "M59 26a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"],
      ["line", "M65 23v6"],
    ],
  },
  clocktower: {
    name:"老城钟楼", group:"城市漫游", setting:"brick",
    theme:"等分针走到相约的时刻", action:"拨动分针", hint:"点钟面，拨动分针。",
    note:"老城钟楼的留言", words:"老城 古迹 时钟", motion:[0,0,95,55,41],
    still:[
      ["wood", "M32 79l2 -50 20 -11 22 5 3 50 -22 10Z"],
      ["coral", "M27 29l23 -20 30 11 -25 15Z"],
      ["cream", "M41 42a14 13 0 1 0 28 0a14 13 0 1 0 -28 0"],
      ["line", "M55 41l8 4 M43 62v11m17 -17v12"],
    ],
    moving:[
      ["ink", "M54 43l-1 -13 3 0 1 12Z"],
    ],
  },
  lift: {
    name:"百货老电梯", group:"城市漫游", setting:"tile",
    theme:"叮，约好的那一层到了", action:"拉开栅格门", hint:"点电梯门，拉开栅格门。",
    note:"百货老电梯的留言", words:"商场 电梯 老上海", motion:[-21,0,0],
    still:[
      ["wood", "M25 78V26l55 -7v56Z"],
      ["ink", "M31 72V31l42 -6v45Z"],
      ["cream", "M86 44h8v18h-8Z"],
    ],
    moving:[
      ["gold", "M34 32l36 -5v44l-36 4Z"],
      ["line", "M36 32l32 37m-32 -22l23 24m-13 -42l22 24 M68 28L36 70m31 -24l-20 26"],
    ],
  },
  airport: {
    name:"机场落地窗", group:"城市漫游", setting:"sky",
    theme:"看同一架飞机起飞", action:"让飞机飞过窗前", hint:"点小飞机，让飞机飞过窗前。",
    note:"机场落地窗的留言", words:"机场 旅行 候机", motion:[23,-15,-8],
    still:[
      ["metal", "M10 71l81 -12 16 4 -83 15Z"],
      ["blue", "M21 62l-3 -12 12 -2 4 11Z M38 58l-3 -12 13 -2 3 12Z"],
    ],
    moving:[
      ["cream", "M31 39l19 -4 15 -15 6 0 -9 14 18 -2 5 3 -29 9 -17 -1 -10 4 -4 -2 10 -5Z"],
      ["blue", "M34 39l-7 -8 5 -1 10 7Z"],
    ],
  },
  bikeshare: {
    name:"河堤单车驿站", group:"城市漫游", setting:"meadow",
    theme:"并肩骑过下一个路口", action:"让单车沿河堤向前", hint:"点单车，让单车沿河堤向前。",
    note:"河堤单车驿站的留言", words:"骑行 自行车 河堤", motion:[23,-3,0],
    still:[
      ["leaf", "M10 76q46 -9 90 -10l7 3 -94 11Z"],
    ],
    moving:[
      ["cream", "M16 59a10 10 0 1 0 20 0a10 10 0 1 0 -20 0 M61 55a10 10 0 1 0 20 0a10 10 0 1 0 -20 0"],
      ["line", "M26 59l10 -19 13 17 -23 2 25 -3 12 -19 8 18 M32 39l10 -2 M63 37l-2 -6 7 -2"],
    ],
  },
} as const satisfies Record<string,AtlasScene>;
