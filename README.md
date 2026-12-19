# 邛崃文昌中学 · 校园漫游

[打开三维校园](https://electronic-slag.github.io/qionglai-wenchang/)　·　[下载离线网页、GLB 模型和 24 秒视频](https://github.com/electronic-slag/qionglai-wenchang/releases/latest)

从永丰路 128 号的斑马线出发。透过灰石门柱能看见一号楼的中庭景石，转身是“鹤山故园　西蜀文脉”石刻。模型只保留南北校区和两座校门之间的一小段路。

[![文昌中学南校门的三维渲染图](docs/preview.jpg)](https://electronic-slag.github.io/qionglai-wenchang/)

## 怎么逛

| 想做什么 | 操作 |
| --- | --- |
| 看一号楼、北校区或体育馆 | 点底部的地名，八个视角可以随时切换。在线版复制地址就能分享选中的取景点 |
| 转动或拉近 | 鼠标拖动旋转，右键拖动平移，滚轮缩放。手机用单指拖动、双指平移或捏合 |
| 在校园里走 | 按 F 或点“步行”，用 WASD、方向键或屏幕箭头移动，拖动环顾，按 Esc 退出 |
| 拍一张图 | 点“夕照”切换光线。按 H 隐藏或显示界面，R 回到当前视角 |

步行使用自由镜头，可以穿过物体。网页需要 WebGL 2。模型、字形和程序都内嵌在 HTML 中，离线可用。

![一号楼中庭、北校区、运动场和体育馆的模型截图](docs/views.jpg)

## 从照片到模型

| 校方公开资料 | 复原时观察的细节 |
| --- | --- |
| [2019 年校园介绍](http://www.qlwczx.com/h-nd-845.html) | 一号楼五层回廊、不对称的两翼、景石花台、北校区弧形立面、食堂、体育馆和南门 |
| [2022 年体育社团活动](http://www.qlwczx.com/h-nd-1348.html) | 运动场地和球架的色彩及尺度关系 |
| [2024 年学校介绍](http://www.qlwczx.com/h-nd-1595.html) | 南北校区、400 米塑胶跑道、双色草坪、校训和办学理念 |
| [2025 年招生简章](http://www.qlwczx.com/h-nd-1688.html) | 北门石刻、台阶、运动场旁教学楼和主席台 |
| [2026 年招聘公告](http://www.qlwczx.com/h-nd-1772.html) | 门柱、蓝色门牌、校名、门内景石和绿化的前后关系 |

以米为场景单位，用 400 米跑道确定大致比例，再以照片里的层数、开间、窗高和屋面轮廓估算建筑尺寸。跑道采用约 84.39 米的直道和 36.5 米的内缘半径，教学楼按每层约 3.65 米建模。楼高没有额外拉伸。建筑相对方位参考 [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)。

这是跨年份的个人外观复原，未获校方审定。照片中不清楚的背立面、附楼、植物、铭文和展板做了简化。没有建模教室内部，也没有实地测绘。场景及截图由程序生成，仓库不收录学校原照、地图瓦片或师生影像。

## 本地修改

使用 Node.js 20 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

浏览器打开 `docs/index.html` 即可。GitHub Pages 从 `main` 分支的 `/docs` 发布。模型按场景拆分在 `src/entrance.js`、`academic.js`、`sports.js`、`site.js` 和 `garden.js`。几何构件的坐标参数依次为东西方向、南北方向、高度。

需要重新导出时，打开 `docs/index.html#export`，加载后在开发者控制台运行 `await window.exportCampus()`。GLB 包含几何、顶点色、树叶和标牌贴图。网页中的天空、灯光、相机及程序材质效果由浏览器实时计算。

渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。牌匾字体为 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 的子集，采用 [SIL OFL 1.1](OFL.txt)。两份许可文本均随网页分发。
