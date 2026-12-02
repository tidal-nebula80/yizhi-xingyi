type Habitat = "reef" | "stone" | "open" | "forest" | "cavern" | "wreck";
function site(place:string, name:string, habitat:Habitat, words:string, theme:string, action:string, hint:string, prompt:string, motion:[number,number]) {
  return {place, name:place+" · "+name, habitat, words:place+" "+words, theme, action, hint, prompt, motion, group:"潜水", note:name+"的潜水日志"};
}
export const dives = {
  "dive-wuzhizhou": site("三亚","蜈支洲岛珊瑚礁","reef","中国 海南 Wuzhizhou 鹿角珊瑚 海葵 小丑鱼","从枝杈间，探出两张小脸","寻找小丑鱼","向右拨动海葵间的小丑鱼。","你先看见了哪一对橙白条纹？",[48,-8]),
  "dive-shilang": site("绿岛","石朗海底邮筒","reef","中国 台湾 台东 Shilang 海马 邮箱 明信片","在海底寄给你","投一张明信片","把明信片向上推入海马邮筒。","寄自海底的第一句话是什么？",[0,-42]),
  "dive-vase": site("小琉球","花瓶岩","reef","中国 台湾 屏东 Vase Rock 海龟 珊瑚礁","浮出水面时，刚好相望","看海龟换气","向右上方拖动海龟，看它浮向花瓶岩。","那只海龟浮出水面时，你在哪里？",[42,-42]),
  "dive-liberty": site("图蓝本","自由号沉船","wreck","印度尼西亚 巴厘岛 Tulamben USAT Liberty 肋骨 舷窗","锈色甲板上，亮起一束光","照亮船肋","沿船壳向右扫动潜水灯。","灯光穿过哪一道船肋时你想按下快门？",[64,0]),
  "dive-bluehole": site("伯利兹","大蓝洞","cavern","灯塔礁 Belize Great Blue Hole 钟乳石 环礁","蓝色一圈一圈，往深处去","下放探灯","把洞口的探灯沿绳索向下放。","从洞口往下看，你会给那片蓝起什么名字？",[0,51]),
  "dive-lobos": site("加州","罗伯斯角海带林","forest","美国 蒙特雷 Point Lobos Whalers Cove 巨藻 海带 森林","阳光停在海带叶尖","拨开海带","向右拨开前排巨藻，让光穿过叶片。","叶片分开时，你看见了什么？",[50,0]),
  "dive-sipadan": site("诗巴丹","梭鱼角","open","马来西亚 仙本那 Sipadan Barracuda Point 鱼群风暴 海墙","银色的鱼，围成一扇窗","转动梭鱼群","向上拨动鱼群，看银色鱼环转过礁壁。","透过鱼群中间的小窗，你看见了谁？",[0,-54]),
  "dive-manta": site("佩尼达岛","蝠鲼点","open","印度尼西亚 巴厘岛 Nusa Penida Manta Point 魔鬼鱼 清洁站","两翼掠过清洁站","跟随蝠鲼","向左拖动蝠鲼，看它掠过清洁礁。","它展开双翼时，你想起了什么？",[-54,-9]),
  "dive-silfra": site("辛格韦德利","丝弗拉裂隙","stone","冰岛 Silfra Thingvellir 裂缝 玄武岩 淡水","我们之间，是透明的蓝","穿过裂隙","把潜水员向上推过两侧岩壁之间的蓝缝。","穿过岩缝时，你最想把哪种蓝留下？",[8,-49]),
  "dive-dosojos": site("图卢姆","双眼天坑","cavern","墨西哥 Dos Ojos Cenote Tulum 洞穴 光柱 钟乳石","两束天光在水下相遇","扫过钟乳石","向右扫动灯束，看石柱的影子移开。","两眼天光里，哪一束更像月亮？",[55,0]),
  "dive-yonaguni": site("与那国岛","海底阶梯","stone","日本 冲绳 Yonaguni Monument 遗迹 岩台 砂岩","一级一级，游过蓝色台阶","沿岩阶上行","把潜水员沿岩阶拖向右上方。","游过哪一级石台时，你回头看了我？",[48,-33]),
  "dive-codhole": site("大堡礁","鳕鱼洞","reef","澳大利亚 丝带礁 Cod Hole Ribbon Reefs 土豆石斑鱼 巨石斑","斑驳的大家伙游过桌珊瑚","跟随石斑鱼","向左慢慢拖动石斑鱼，看它游过桌形珊瑚。","你会怎样描述它身上那片斑纹？",[-52,2]),
  "dive-moalboal": site("墨宝","帕纳格萨马沙丁鱼群","open","菲律宾 宿务 Moalboal Panagsama Sardine Run 沙丁鱼风暴 峭壁","一整面银幕，为你分开","分开沙丁鱼幕","向右拨开沙丁鱼，看鱼幕从中间分流。","鱼幕打开的瞬间，你最想留住什么？",[50,0]),
  "dive-darwin": site("加拉帕戈斯","达尔文岛","open","厄瓜多尔 Darwin Island Galapagos 双髻鲨 锤头鲨 火山岩","锤头的剪影，从蓝水里靠近","跟随双髻鲨群","向左拖动领头的双髻鲨，让队列游过火山岩。","哪一道剪影让你停下来多看了一眼？",[-58,-12]),
} as const;
export type DiveId = keyof typeof dives;
export const isDive = (id:string):id is DiveId => Object.hasOwn(dives,id);
export const divePrompts = Object.fromEntries(Object.entries(dives).map(([id,site])=>[id,site.prompt])) as Record<DiveId,string>;
