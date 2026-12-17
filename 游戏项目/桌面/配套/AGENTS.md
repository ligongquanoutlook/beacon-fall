# 雾港尸潮维护入口

本目录是电脑版和源码的唯一维护位置。请从 [游戏项目的版本记录](游戏项目/项目入口.md) 和 [试玩说明](游戏项目/试玩说明.md) 开始。若旧工作区通过目录联接指向这里，请始终在同一份项目上工作。

## 文件职责

- 根目录的 雾港尸潮.exe 是玩家使用的程序。「运行库」包含三个微软组件和许可文件。游戏 HTML、脚本与原画都嵌入 EXE，普通游玩不依赖 Node、网页服务或网络。
- 「存档」是玩家数据。「运行数据」由 WebView2 自动创建。不要用它们做测试、交付副本或清理目标。自检使用独立的「游戏项目/验证/电脑自检」。
- [游戏源码](游戏项目/源码) 中，engine.js 负责战斗调度，campaign.js 负责进度和结算，app.js 连接界面，camp.js 负责营地与导入导出。aurora.js 管理融合、三次进化和暗金效果，auroraArt.js 负责画面。matter.js 和 skyArt.js 提供战场与试演共用的元素材质和黑洞。保留逻辑命中范围，技能范围靠元素材质和运动表现。vault.js 处理暗金、重铸、暂存和 2、4、6 件共鸣，locker.js 处理穿戴预览。airWing.js 维护进场、航迹和命中，surge.js 与 mutations.js 共用纵向扫射。空袭数字来自 engine.js 本次实际扣血。breakwater.js 管理队员、弹道、扫射、地面余痕与 WebGL2 / Canvas 光尘。调整升级上限、费用或随机词条时同步维护 campaign.js、camp.js 和 engine.js。index.html 决定脚本顺序，ui.css 负责界面。
- [桌面程序](游戏项目/桌面/Program.cs) 使用 WinForms 和 WebView2，独立保存 JSON，桌面程序、网页和离线入口使用同一个解析器。桌面/依赖包含固定版本的官方 SDK。桌面/配套包含根目录说明和网页接续工具的发行模板。
- [历史版本](游戏项目/历史版本) 保留以往的源文件和程序。验证目录有自动测试数据、画面和演示。项目内其他启动 HTML 是历史兼容入口。

## 在本机开发

Windows x64，Node.js 24，.NET Framework 4.8 自带的 csc.exe 和 Windows PowerShell。已包含 WebView2 SDK，常规打包无需联网。Chrome 画面测试需要 Playwright 模块和本机 Chrome。可在运行命令的 PowerShell 中设置 NODE_PATH 指向已有模块目录。在游戏项目目录运行 `node 穿云短片.cjs --preview` 可以重录技能短片，需 FFmpeg。

在根目录打开 PowerShell。修改前保留可回退版本。在「游戏项目」目录运行以下命令，逐项检查退出状态。

```powershell
Set-Location -LiteralPath .\游戏项目
node 构建.cjs --preview
node 穿云校验.cjs
node 穿云测试.cjs --preview
node 破浪校验.cjs
node 破浪测试.cjs --preview
node 成长测试.cjs 1
node 蚀日校验.cjs
node 蚀日测试.cjs --preview
node 极昼校验.cjs
node 星渊校验.cjs
node 战斗校验.cjs
node 极昼测试.cjs --preview
node 图谱导航校验.cjs --preview
node 存档测试.cjs --preview
node 桌面/打包.cjs --preview
```

候选页在「验证/战役候选.html」。桌面候选在「桌面/输出」，不自动影响玩家。可以用 `Start-Process -FilePath '.\桌面\输出\雾港尸潮.exe' -ArgumentList '--self-test' -WindowStyle Hidden -Wait -PassThru` 进行独立桌面自检，退出码应为 0。发布前核对版本名、启动页、测试断言和说明。若增减脚本或图片，同步构建数量校验。

关闭正在运行的电脑版，确认候选 HTML 与桌面包来自同一轮代码。执行 `node 桌面/发布.cjs --publish` 会先核对依赖、重跑独立自检、保留旧程序与网页，再切换根目录 EXE 及项目 HTML。执行 `node 桌面/发布.cjs` 仅检查正式 EXE 内嵌的游戏是否与当前 HTML 一致。通过后更新项目入口和版本说明。

若玩家仍开着支持独立存档和单实例的内嵌版，可在运行库完全一致、已备份和隔离自检通过时使用 `node 桌面/发布.cjs --publish --allow-running`。该方式保留旧程序映像，当前局按原版本结算，下次启动进入新版本。如系统拒绝改名，保留旧窗口，待玩家正常退出后再发布。不要结束游戏进程。

如需回退，先导出进度，关闭游戏，从同一历史批次恢复 EXE 和游戏 HTML，再核对。保留原始存档和运行库，V18 对高于 6 级的设施不兼容。回退 V18 应选用升级前另存的 V18 进度。
