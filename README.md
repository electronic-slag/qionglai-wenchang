# 邛崃文昌中学 · 校园漫游

[打开三维校园](https://electronic-slag.github.io/qionglai-wenchang/)　·　[下载离线网页、GLB 模型和 36 秒视频](https://github.com/electronic-slag/qionglai-wenchang/releases/latest)

[航拍对照](https://electronic-slag.github.io/qionglai-wenchang/#aerial)　·　[沿校内小路走向篮球场](https://electronic-slag.github.io/qionglai-wenchang/#lane)

中庭旁的坡顶楼和球场旁的粉色教学楼之间留有通道。往球场看，升旗台就在粉楼一端。沿粉楼前的小路走，两侧都有停车位，围墙外是永丰路。

[![航拍视角、两栋楼之间的通道、从球场回看升旗台、围墙内的停车位](docs/courts.jpg)](https://electronic-slag.github.io/qionglai-wenchang/#aerial)

从永丰路 128 号的斑马线出发。进南门先看到刻有红字的景石，绕到两侧，沿台阶向下到达中庭平台。回望南门可读到“鹤山故园　西蜀文脉”。往一号楼走，水池中间是另一座假山。

[播放 18 秒南门导览](https://electronic-slag.github.io/qionglai-wenchang/#tour)　·　[俯瞰两侧台阶](https://electronic-slag.github.io/qionglai-wenchang/#stairs)　·　[从中庭回望](https://electronic-slag.github.io/qionglai-wenchang/#heshan)　·　[水池与假山](https://electronic-slag.github.io/qionglai-wenchang/#pool)

[![文昌中学南校门的三维渲染图](docs/preview.jpg)](https://electronic-slag.github.io/qionglai-wenchang/)

## 怎么逛

| 想做什么 | 操作 |
| --- | --- |
| 看一号楼、北校区或体育馆 | 点底部的地名，十二个视角可以随时切换。在线版复制地址就能分享选中的取景点 |
| 转动或拉近 | 鼠标拖动旋转，右键拖动平移，滚轮缩放。手机用单指拖动、双指平移或捏合 |
| 在校园里走 | 按 F 或点“步行”，用 WASD、方向键或屏幕箭头移动，拖动环顾，按 Esc 退出 |
| 拍一张图 | 点“夕照”切换光线。按 H 隐藏或显示界面，R 回到当前视角 |

从“航拍对照”或“校内小路”按 F，再按住 W 就能沿路走向篮球场。点击“导览”可从南门绕过景石，沿台阶走到中庭水池，点画面即可停下。步行使用自由镜头，可以穿过物体。网页需要 WebGL 2。模型、字形和程序都内嵌在 HTML 中，离线可用。

![红字景石、台阶、南门内侧石刻和中庭水池的三维渲染图](docs/views.jpg)

## 从照片到模型

| 校方公开资料 | 复原时观察的细节 |
| --- | --- |
| [2019 年校园介绍](http://www.qlwczx.com/h-nd-845.html) | 一号楼五层回廊、不对称的两翼、景石花台、北校区弧形立面、食堂、体育馆和南门 |
| [2022 年体育社团活动](http://www.qlwczx.com/h-nd-1348.html) | 运动场地和球架的色彩及尺度关系 |
| [2024 年学校介绍](http://www.qlwczx.com/h-nd-1595.html) | 南北校区、400 米塑胶跑道、双色草坪、校训和办学理念 |
| [2025 年招生简章](http://www.qlwczx.com/h-nd-1688.html) | 南门内侧石刻、两侧台阶、运动场旁教学楼和主席台 |
| [2026 年招聘公告](http://www.qlwczx.com/h-nd-1772.html) | 门柱、蓝色门牌、校名、门内景石和绿化的前后关系 |

**1.2 球场旁的两栋楼与校内小路**　根据补充的航拍标注，以中庭和升旗台为参照，调整了两栋楼的朝向、长度和间距。四层楼保留深色坡顶和临路的小平顶，五层粉楼补上横窗、白色竖柱、屋顶水箱和楼梯间。后排教学楼增加圆窗。运动场一侧调整了升旗台、篮球场配色和体育馆弧顶。两栋楼之间没有连廊。楼间距、车道宽度、坡道、车位数量、车辆和绿化布局均按照片或场地条件估算。

**1.1 位置校正**　根据熟悉校园的人提供的现场记忆，原先放在北侧的石刻应在南门内，从中庭向南门回望可见。两侧阶梯向下通往中庭，水池假山与红字景石分处两地。台阶按七级、总高差约 1.09 米试建，池形、池沿、假山和绿植按描述和场地比例推定。北校区入口只保留通道和铺地。

以米为场景单位，用 400 米跑道确定大致比例，再以照片里的层数、开间、窗高和屋面轮廓估算建筑尺寸。跑道采用约 84.39 米的直道和 36.5 米的内缘半径，教学楼按每层约 3.65 米建模。楼高没有额外拉伸。建筑相对方位参考 [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)。

这是跨年份的个人外观复原，未获校方审定。照片中不清楚的背立面、附楼、植物、铭文和展板做了简化。没有建模教室内部，也没有实地测绘。场景及截图由程序生成，仓库不收录学校原照、地图瓦片或师生影像。

## 本地修改

使用 Node.js 20 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

浏览器打开 `docs/index.html` 即可。GitHub Pages 从 `main` 分支的 `/docs` 发布。模型按场景拆分在 `src/entrance.js`、`academic.js`、`west.js`、`lane.js`、`sports.js`、`site.js`、`courtyard.js` 和 `garden.js`。几何构件的坐标参数依次为东西方向、南北方向、高度。

需要重新导出时，打开 `docs/index.html#export`，加载后在开发者控制台运行 `await window.exportCampus()`。GLB 包含几何、顶点色、树叶和标牌贴图。网页中的天空、灯光、相机及程序材质效果由浏览器实时计算。

渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。牌匾字体为 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 的子集，采用 [SIL OFL 1.1](OFL.txt)。两份许可文本均随网页分发。
