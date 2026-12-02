# 交互来源与当前实现

原项目 Unfold：Dakshi，MIT；根目录 LICENSE 保持原样。以下 UI 资料由用户从 LeiBox 提供，原附件和提取源保留在工作目录 `work/leibox-sources/01..19`。每个复用目录保留 SOURCE.md；未提供独立许可的参考，不额外宣称已取得公开分发或商业授权。

本地版的核心是生活场景、照片、手写信。演示肖像、产品包装、示例邮箱、假文件和假登录不放进产品；动效使用本地真实内容。

| 用户给的代码 | 当前落点与实现程度 |
| --- | --- |
| 01 Image Dust Disintegration | `leibox/reveal` 复用极光与逐渐清晰的 WebGL 着色器，作为照片「显影」模式；删除复用噪声延迟释放、原图色彩采样、TypedArray 像素颗粒与旋流。移除原肖像、模拟生成百分比和演示操作。 |
| 02 Glass Folder Cards | `leibox/folder` 保留原玻璃路径、视差、翻盖与扇形文件展开，改为受控单文件夹、真实照片、真实添加与浏览；移除演示文件及程序生成背景。 |
| 03 Pixel Day–Night | `leibox/pixel` 复用原开关代码，切换时播放用户提供的《UI设计》「波动点击」采样，保存日夜偏好。小屋菜单可统一开关按键音效。原参考 kaolti。 |
| 04 Dissolve Upload Tile | `leibox/upload` 复用 dissolve-ui 0.0.6 的 UploadTray/UploadTile。Rayan Selmi，MIT，完整通知保留。颗粒拼合等待真实本地照片压缩 Promise；不模拟云上传。拼合区只提供视觉反馈，照片操作由编辑器与撤销负责。 |
| 05 Knoll Morph Menu | `leibox/quick` 保留原两阶段外壳、预览与弹簧，改为首页六个真实入口；照片预览使用本地照片，触屏直接进入。去除建筑演示图片、品牌和假反馈。 |
| 06 Glass Tab Menu | `leibox/dock` 保留原压缩、选择透镜与弹簧工具条；三个主入口和六个创建/整理动作，支持方向键。 |
| 07 Liquid Pull-out Menu | `leibox/genie` 保留液滴 SVG 桥接、形状插值及可打断曲线，用于当前场景布置、添加照片、留信和导出。去掉演示速度控件。 |
| 08 Ink Spread Carousel | `leibox/ink` 复用原 WebGL 水墨扩散和中断快照，真实 Blob 图片 1–12 张、受控索引与完整/方形/竖幅。保留源内 Lucide ISC / Feather MIT 通知。 |
| 09 Card Swap | `PhotoBrowser.tsx` 参考原倾斜叠牌交互，使用现有 `advanceSpring` 重写；真实数量、最多四层、跟手拖动、释放速度、点击和键盘替代。并非固定五张示例卡的原样组件。 |
| 10 Text Selection Flowers | `leibox/hearts` 适配原 owned Range、种子布局与二次曲线生长逻辑，花朵改为玫瑰色爱心。跟随实际选中字符，保留原生鼠标/键盘选字；长信使用有界视口画布。 |
| 11 Inline Phrase Morph | `leibox/morph` 复用 Torph 0.1.3 的共享字形布局与可中断形变；Lochie Axon，MIT，完整通知保留。中文场景、照片、信的故事视角和标题使用真实文字，保留屏幕阅读器文本。 |
| 12 Bounding Box Resize | `ResizeHandles.tsx`、`sceneGestures.ts` 采用原十点方块到箭头的形变对应，真实八方向缩放，手机四角；固定对侧锚点，范围 .5–2，拖动/键盘/滑块、取消恢复。未照搬演示里的空图片框。 |
| 13 Elastic Panel Resize | `ElasticStudio.tsx` 按原弯曲把手与弹性边界重写。桌面调宽，手机底部面板调高，一比一跟随并继承释放速度；支持收起、键盘和取消。不是原空白面板的逐像素移植。 |
| 14 Multi Cursor Page Builder | `BuildCelebration` 参考搭建节奏，改为保存成功后的双光标、窗户/相片/信封逐步组合，提示真实保存结果，不挡住操作。未移入十二个假协作者和演示视频。 |
| 15 Crumpled Paper Unfold | `leibox/paper` 复用网格约束、多尺度皱褶、着色器与弹簧，单张受控信纸、本地绘制当前信件预览。完整正文与照片在 DOM 阅读区，长信预览截断有提示。 |
| 16 Share Invite Panel | `SharePanel.tsx` 参考展开式共享卡片、头像和范围选择，重新实现为本地可携带 JSON 文件。整个小世界/当前场景/当前回忆；明确包含范围，剔除回收站及无关关联。不模拟在线邮箱邀请。 |
| 17 Hold-to-Burn | `leibox/rose` 保留原 WebGL2 流体、噪声烧边、辉光和可取消长按，适配为「玫瑰封印」拆信。增加自绘玫瑰、花瓣和直接拆信；删除账号、邮箱、登录验证。可反向重新封好。 |
| 18 Package Tear and Powder Reveal | `PeelCorner.tsx` 参考拉开纸角的手势，重写 SVG 纸角与阴影，连续跟手，不足弹回，超过阈值取下照片。颗粒使用 01 的真实照片颜色，未复用抹茶包装模型、包装资产或绿色粉末渲染。 |
| 19 ParticleScroll | `leibox/ParticleScroll.tsx` 复用用户第二批完整 React 源码，用于完整信件与附件。HTML-in-canvas 不支持时保持普通 DOM 滚动；不要求开启实验标志。 |

联系与投稿页参考用户截图的分段表单与字段布局，改为本机留言草稿和 TXT 导出。没有在线发送。

## 共同约束

- `apple-design`：即时按下反馈、手势一比一跟随、弹簧连续性、释放速度、可反向打断、来源锚定、软边界。
- `ui-ux-pro-max`：中文可读性、日夜文字对比度、44px 主要触控目标、键盘替代、焦点与手机布局、减少动态效果。
- 缩放后的原生动效在 Shadow DOM 内隔离，焦点不会滚动缩放容器；卸载回收画布、GPU 资源、监听器和 Blob URL。
- 图形预览不决定保存是否成功；能力不足时保留普通照片/正文与实际操作。

这不是全部 19 个演示的逐像素复制。表格明确区分直接复用、算法适配与交互重写；保留原作者通知，不把截图或参考来源写成独立授权。
