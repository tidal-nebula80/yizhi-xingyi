export const newDateEditions = {
  bakery: {"name":"清晨面包房","theme":"第一炉面包刚刚好","hint":"点炉门前的木柄，把烤好的面包拉出来。","action":"出炉","note":"面包纸袋上的留言","words":"烘焙 可颂 早餐 法棍"},
  florist: {"name":"巷口花店","theme":"把今天扎成一束花","hint":"点散开的花枝，看它们收进牛皮纸里。","action":"包一束花","note":"花束上的小卡","words":"花束 包花 花铺 玫瑰"},
  records: {"name":"黑胶唱片行","theme":"这一面，留给你听","hint":"点唱臂，看唱针落下、唱片转起来。","action":"落下唱针","note":"唱片内页","words":"音乐 黑胶 留声机 唱片店"},
  pottery: {"name":"河畔陶艺坊","theme":"一团泥，两双手","hint":"点转盘上的陶坯，看瓶颈从泥里慢慢长出来。","action":"拉坯成形","note":"瓶底的落款","words":"手作 陶瓷 拉坯 陶泥"},
  postoffice: {"name":"老街邮局","theme":"把想念盖上今天的邮戳","hint":"点木柄邮戳，让它在明信片上留下圆印。","action":"盖邮戳","note":"明信片背面","words":"邮筒 邮票 寄信 邮政"},
  darkroom: {"name":"红灯暗房","theme":"等你的模样浮出来","hint":"点药水盘，相纸上的山和月亮会逐渐显影。","action":"给相纸显影","note":"照片背面的日期","words":"摄影 胶片 冲洗 照片"},
  sewing: {"name":"窗下裁缝铺","theme":"给我们的日子缝一道边","hint":"点压脚下的布，转动飞轮缝出一排针脚。","action":"踩下踏板","note":"布样簿里的话","words":"缝纫机 手工 布料 裁衣"},
  gelato: {"name":"夏日冰淇淋车","theme":"最后一球要草莓味","hint":"点草莓冰淇淋球，把它放到甜筒上。","action":"叠上草莓球","note":"甜筒纸套","words":"冰激凌 甜品 雪糕 冰淇淋"},
  ramen: {"name":"深夜拉面摊","theme":"夜里的热汤分你一半","hint":"点碗边的筷子，从热汤里挑起面条。","action":"挑起面条","note":"暖帘下的留言","words":"夜宵 日式 拉面 小吃"},
  teahouse: {"name":"竹影茶舍","theme":"这一盏刚好温热","hint":"点壶把，看壶嘴倾下，把茶倒进小杯。","action":"斟一盏茶","note":"茶席上的小笺","words":"茶馆 品茶 茶室 竹林"},
  glasshouse: {"name":"雨后玻璃温室","theme":"等一朵花在掌心里开","hint":"点浇水壶，给花苞浇水，看花瓣舒开。","action":"浇开一朵花","note":"花盆里的名牌","words":"植物园 温室 浇花 花房"},
  camp: {"name":"松林露营地","theme":"帐篷外还有一盏灯","hint":"点帐篷前的提灯，让暖光照亮营地。","action":"点亮营灯","note":"营地手记","words":"露营 帐篷 森林 提灯"},
  beacon: {"name":"岬角灯塔","theme":"隔着海也认得你的光","hint":"点塔顶灯室，让光束扫过海面。","action":"转亮航灯","note":"守灯人的日志","words":"海岛 海岸 灯塔 航标"},
  observatory: {"name":"山顶天文台","theme":"今晚一起认一颗星","hint":"点望远镜的镜筒，抬高镜头连起星座。","action":"对准星座","note":"观星笔记","words":"天文馆 望远镜 星空 观星"},
  kitefield: {"name":"风筝草坡","theme":"把线再放长一点","hint":"点燕子风筝，让它顺着线升上去。","action":"放飞纸燕","note":"线轴上的纸签","words":"郊游 春游 放风筝 草坪"},
  canal: {"name":"石桥水巷","theme":"听桨声从桥洞里穿过","hint":"点水面的小船，看它穿过石拱桥。","action":"摇船过桥","note":"船票背面","words":"江南 古镇 运河 游船"},
  gondola: {"name":"云端缆车","theme":"再往上就是云了","hint":"点红色车厢，让它沿缆绳升向山顶。","action":"搭上缆车","note":"山顶车票","words":"索道 登山 高山 缆车"},
  snowcabin: {"name":"雪夜木屋","theme":"窗灯亮起就是到家了","hint":"点木屋的门廊，亮起窗灯，看炊烟升起。","action":"点亮窗灯","note":"炉边的留言","words":"雪景 雪地 冬天 木屋"},
  carousel: {"name":"黄昏旋转木马","theme":"再陪我坐一圈","hint":"点木马，让两匹小马绕着中柱一前一后转回来。","action":"转一圈","note":"木马票根","words":"游园会 游乐场 木马 童话"},
} as const;
export type NewEdition = keyof typeof newDateEditions;
export function isNewEdition(kind:string):kind is NewEdition {
  return Object.hasOwn(newDateEditions,kind);
}
