'use strict';
// node 桌面/生成发行包.cjs
// 从 桌面/输出 生成 GitHub Releases 所需的全套发行资产：
//   1) FogPort-Win64.exe        (供客户端自动热更新下载)
//   2) FogPort-Portable-Vx.y.zip (绿色免安装压缩包)
//   3) update.json               (客户端联网检测清单，含 SHA-256 校验)
//   4) installer.iss             (Inno Setup 安装包脚本；检测到 ISCC.exe 时顺带编出 FogPort-Setup-Vx.y.exe)

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const assert = require('node:assert/strict');

const desktopDir = __dirname;
const outDir = path.join(desktopDir, '输出');
const distDir = path.join(desktopDir, '发行输出');
const cfgPath = path.join(desktopDir, 'release.config.json');
const icoPath = path.join(desktopDir, '雾港.ico');

const runtimeFiles = [
  'Microsoft.Web.WebView2.Core.dll',
  'Microsoft.Web.WebView2.WinForms.dll',
  'WebView2Loader.dll',
  'LICENSE.txt',
  'NOTICE.txt'
];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function readArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && idx + 1 < process.argv.length ? process.argv[idx + 1] : '';
}

function findIscc() {
  const candidates = [
    process.env.ISCC_PATH,
    'C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe',
    'C:\\Program Files\\Inno Setup 6\\ISCC.exe'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  const where = cp.spawnSync('where.exe', ['ISCC.exe'], { windowsHide: true, encoding: 'utf8' });
  if (where.status === 0 && where.stdout) {
    const first = where.stdout.split(/\r?\n/).map(s => s.trim()).find(Boolean);
    if (first && fs.existsSync(first)) return first;
  }
  return '';
}

function buildReadmeText(tag, owner, repo) {
  const repoUrl = owner && repo ? `https://github.com/${owner}/${repo}` : '（发布到 GitHub 后自动关联）';
  return [
    `雾港尸潮 · 战术潮汐 ${tag} · Windows 电脑版`,
    '================================================',
    '',
    '【快速开始】',
    '1. 若下载的是绿色便携 ZIP，必须先完整解压到独立文件夹后再双击「雾港尸潮.exe」，切勿在压缩包预览窗口中直接运行。',
    '2. 请保持同目录下的「运行库」文件夹完整，不要单独只移走 EXE；游戏支持完全离线运行。',
    '3. 若无法启动，请确认系统已安装 Microsoft Edge WebView2 运行时（Win10/Win11 通常自带）。',
    '',
    '【联网自动更新】',
    '- 联网状态下启动游戏，客户端会在后台静默检测新版本；发现更新后将在非战斗界面提示。',
    '- 也可在游戏内随时按 F10 手动检查更新。',
    '- 在线更新会自动校验 SHA-256 完整性，并完整保留「存档」目录下的全部本地进度。',
    '',
    '【常用快捷键】',
    '- 鼠标点击僵尸：手动锁定集火（点击空地取消）',
    '- 1 / 2 / 3：三选一强化卡片',
    '- 空格：施放潮盾（防线免伤 3.5 秒，破核/破甲每满 3 次自动再充能 +1）',
    '- Q：手动施放队长技',
    '- F10：手动检查客户端更新',
    '- F11：切换全屏 / 窗口模式',
    '- Esc：暂停或返回',
    '',
    '【本地存档】',
    '- 自动存档位置：同目录「存档\\战役进度.json」（每次写入自动保留上一份进度）。',
    '- 覆盖安装或在线更新不会删除「存档」文件夹；跨设备迁移可在游戏右上角磁盘图标导出 JSON。',
    '',
    '【试玩反馈】',
    `- 项目主页与反馈入口：${repoUrl}`,
    ''
  ].join('\r\n');
}

function main() {
  assert.ok(fs.existsSync(cfgPath), '缺少 release.config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

  // 兼容 GitHub Actions 环境变量（如 GITHUB_REPOSITORY = "user/repo"）
  const ghRepo = (process.env.GITHUB_REPOSITORY || '').trim();
  const [envOwner, envRepo] = ghRepo.includes('/') ? ghRepo.split('/') : ['', ''];

  const owner = (readArg('--owner') || process.env.RELEASE_OWNER || cfg.owner || envOwner || '').trim();
  const repo = (readArg('--repo') || process.env.RELEASE_REPO || cfg.repo || envRepo || '').trim();
  const version = (readArg('--version') || process.env.RELEASE_VERSION || cfg.version || '19.4.0').trim();
  const tag = (readArg('--tag') || process.env.RELEASE_TAG || cfg.tag || `V${version}`).trim();
  const notes = (readArg('--notes') || process.env.RELEASE_NOTES || cfg.notes || '').trim();

  const srcExe = path.join(outDir, '雾港尸潮.exe');
  const srcLib = path.join(outDir, '运行库');
  assert.ok(fs.existsSync(srcExe), '缺少已编译的程序：桌面/输出/雾港尸潮.exe，请先运行构建与打包');
  for (const name of runtimeFiles) {
    assert.ok(fs.existsSync(path.join(srcLib, name)), `运行库缺少文件：${name}`);
  }

  // 重建发行输出目录
  fs.rmSync(distDir, { recursive: true, force: true });
  const stageRoot = path.join(distDir, '_portable', '雾港尸潮');
  const stageLib = path.join(stageRoot, '运行库');
  fs.mkdirSync(stageLib, { recursive: true });

  // 1) 复制热更新用纯英文文件名 EXE（避免 GitHub 下载直链中文编码问题）
  const releaseExeName = 'FogPort-Win64.exe';
  const releaseExePath = path.join(distDir, releaseExeName);
  fs.copyFileSync(srcExe, releaseExePath);

  // 2) 组装绿色版与安装程序共用目录
  fs.copyFileSync(srcExe, path.join(stageRoot, '雾港尸潮.exe'));
  for (const name of runtimeFiles) {
    fs.copyFileSync(path.join(srcLib, name), path.join(stageLib, name));
  }
  fs.writeFileSync(path.join(stageRoot, '玩前必读.txt'), buildReadmeText(tag, owner, repo), 'utf8');

  // 3) 打绿色免安装 ZIP 包
  const portableZipName = `FogPort-Portable-${tag}.zip`;
  const portableZipPath = path.join(distDir, portableZipName);
  const psScript = [
    "$ErrorActionPreference = 'Stop'",
    `Compress-Archive -Path '${stageRoot.replace(/'/g, "''")}' -DestinationPath '${portableZipPath.replace(/'/g, "''")}' -CompressionLevel Optimal -Force`
  ].join('; ');
  const zipRes = cp.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    windowsHide: true,
    stdio: 'inherit'
  });
  if (zipRes.error) throw zipRes.error;
  assert.equal(zipRes.status, 0, '生成便携 ZIP 失败');

  // 4) 生成客户端联网检测清单 update.json
  const exeHash = sha256(releaseExePath);
  const exeSize = fs.statSync(releaseExePath).size;
  const baseRepo = owner && repo ? `https://github.com/${owner}/${repo}` : '';
  const manifest = {
    version,
    tag,
    notes,
    exeUrl: baseRepo ? `${baseRepo}/releases/download/${tag}/${releaseExeName}` : '',
    releaseUrl: baseRepo ? `${baseRepo}/releases/tag/${tag}` : '',
    sha256: exeHash,
    size: exeSize,
    publishedAt: new Date().toISOString()
  };
  const manifestPath = path.join(distDir, 'update.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  // 5) 生成 Inno Setup 6 安装包脚本（默认装到 %LOCALAPPDATA%\Programs\雾港尸潮，免管理员弹窗，支持客户端无痛热更新且保留存档）
  const iscc = findIscc();
  const isccDir = iscc ? path.dirname(iscc) : '';
  const hasZhLang = isccDir && fs.existsSync(path.join(isccDir, 'Languages', 'ChineseSimplified.isl'));
  const langLine = hasZhLang
    ? 'Name: "chinesesimplified"; MessagesFile: "compiler:Languages\\ChineseSimplified.isl"'
    : 'Name: "default"; MessagesFile: "compiler:Default.isl"';

  const setupBaseName = `FogPort-Setup-${tag}`;
  const issContent = [
    '; Auto-generated by 生成发行包.cjs — Inno Setup 6 Script',
    '[Setup]',
    'AppId={{7B6F5B3C-9E2E-4E7C-8C44-3F92D6D19F01}',
    'AppName=雾港尸潮',
    `AppVersion=${version}`,
    `AppVerName=雾港尸潮 ${tag}`,
    'AppPublisher=雾港尸潮开发组',
    ...(baseRepo ? [`AppPublisherURL=${baseRepo}`, `AppSupportURL=${baseRepo}/issues`] : []),
    'DefaultDirName={localappdata}\\Programs\\雾港尸潮',
    'DefaultGroupName=雾港尸潮',
    'DisableProgramGroupPage=yes',
    'PrivilegesRequired=lowest',
    'PrivilegesRequiredOverridesAllowed=dialog',
    `OutputDir=${distDir}`,
    `OutputBaseFilename=${setupBaseName}`,
    ...(fs.existsSync(icoPath) ? [`SetupIconFile=${icoPath}`] : []),
    'UninstallDisplayIcon={app}\\雾港尸潮.exe',
    'UninstallDisplayName=雾港尸潮',
    'Compression=lzma2/max',
    'SolidCompression=yes',
    'WizardStyle=modern',
    'CloseApplications=yes',
    'RestartApplications=no',
    'ArchitecturesAllowed=x64compatible',
    'ArchitecturesInstallIn64BitMode=x64compatible',
    '',
    '[Languages]',
    langLine,
    '',
    '[Tasks]',
    'Name: "desktopicon"; Description: "创建桌面快捷方式 (Create a desktop shortcut)"; GroupDescription: "附加选项:"',
    '',
    '[Files]',
    `Source: "${stageRoot}\\雾港尸潮.exe"; DestDir: "{app}"; Flags: ignoreversion`,
    `Source: "${stageRoot}\\玩前必读.txt"; DestDir: "{app}"; Flags: ignoreversion`,
    `Source: "${stageLib}\\*"; DestDir: "{app}\\运行库"; Flags: ignoreversion recursesubdirs createallsubdirs`,
    '',
    '[Icons]',
    'Name: "{autoprograms}\\雾港尸潮"; Filename: "{app}\\雾港尸潮.exe"',
    'Name: "{autodesktop}\\雾港尸潮"; Filename: "{app}\\雾港尸潮.exe"; Tasks: desktopicon',
    '',
    '[Run]',
    'Filename: "{app}\\雾港尸潮.exe"; Description: "立即启动 雾港尸潮"; Flags: nowait postinstall skipifsilent',
    ''
  ].join('\r\n');

  const issPath = path.join(distDir, 'installer.iss');
  // 写入 UTF-8 BOM，确保 Inno Setup 6 正确解析中文界面文本与路径
  fs.writeFileSync(issPath, '\uFEFF' + issContent, 'utf8');

  let setupExePath = '';
  if (iscc && !process.argv.includes('--no-installer')) {
    console.log('检测到 Inno Setup，正在编译安装程序:', iscc);
    const res = cp.spawnSync(iscc, ['/Q', issPath], { windowsHide: true, stdio: 'inherit' });
    if (res.error) throw res.error;
    assert.equal(res.status, 0, 'Inno Setup 编译安装程序失败');
    setupExePath = path.join(distDir, `${setupBaseName}.exe`);
    assert.ok(fs.existsSync(setupExePath), '未找到生成的安装程序');
  }

  console.log('\n=== 发行资产生成完成 ===');
  console.log('版本标识:', tag, `(${version})`);
  console.log('绑定仓库:', owner && repo ? `${owner}/${repo}` : '未配置（可在 release.config.json 中填写 owner 和 repo）');
  console.log('热更新 EXE:', releaseExePath, `(${(exeSize / 1048576).toFixed(2)} MB)`);
  console.log('SHA-256  :', exeHash);
  console.log('便携 ZIP :', portableZipPath, `(${(fs.statSync(portableZipPath).size / 1048576).toFixed(2)} MB)`);
  console.log('更新清单 :', manifestPath);
  if (setupExePath) {
    console.log('安装程序 :', setupExePath, `(${(fs.statSync(setupExePath).size / 1048576).toFixed(2)} MB)`);
  } else {
    console.log('安装脚本 :', issPath, '(本机未安装 Inno Setup，推送到 GitHub 后云端 Actions 会自动编出 Setup.exe)');
  }
}

main();
