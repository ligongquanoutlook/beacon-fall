'use strict';
// node 游戏项目/桌面/发布到GitHub.cjs
// 雾港尸潮 · 一键同步版本号并推送到 GitHub，触发 Actions 云端自动编安装包与客户端热更新

const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const readline = require('node:readline');

const desktopDir = __dirname;
const projectDir = path.dirname(desktopDir);
const root = path.dirname(projectDir);

const cfgPath = path.join(desktopDir, 'release.config.json');
const htmlPath = path.join(projectDir, '源码', 'index.html');
const manifestPath = path.join(desktopDir, 'game.manifest');
const programPath = path.join(desktopDir, 'Program.cs');
const readmePath = path.join(root, 'README.md');
const localBatPath = path.join(root, '一键打包本地测试.bat');

function createPrompt() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (text, fallback = '') => new Promise(resolve => {
    const suffix = fallback ? ` [默认: ${fallback}]` : '';
    rl.question(`${text}${suffix}: `, answer => {
      const trimmed = (answer || '').trim();
      resolve(trimmed || fallback);
    });
  });
  return { ask, close: () => rl.close() };
}

function gitCapture(args) {
  const res = cp.spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });
  return { ok: res.status === 0, stdout: (res.stdout || '').trim(), stderr: (res.stderr || '').trim() };
}

function gitRun(args) {
  const res = cp.spawnSync('git', args, { cwd: root, stdio: 'inherit' });
  return res.status === 0;
}

function parseRepoInput(raw) {
  const text = (raw || '').trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!text) return null;
  const urlMatch = text.match(/github\.com[:/]([^/\s]+)\/([^/\s]+)/i);
  if (urlMatch) return { owner: urlMatch[1], repo: urlMatch[2] };
  const slashMatch = text.match(/^([^/\s]+)\/([^/\s]+)$/);
  if (slashMatch) return { owner: slashMatch[1], repo: slashMatch[2] };
  return null;
}

function normalizeVersion(inputTag) {
  let tag = (inputTag || '').trim();
  if (!tag) return null;
  if (/^[vV]/.test(tag)) tag = 'V' + tag.slice(1);
  else tag = 'V' + tag;

  const core = tag.slice(1).split('-')[0];
  const nums = core.split('.').map(s => parseInt(s, 10));
  if (nums.length < 2 || nums.some(n => Number.isNaN(n) || n < 0)) return null;
  const major = nums[0];
  const minor = nums[1];
  const patch = nums.length >= 3 ? nums[2] : 0;
  const rev = nums.length >= 4 ? nums[3] : 0;
  return {
    tag,
    shortVer: `${major}.${minor}`,
    ver3: `${major}.${minor}.${patch}`,
    ver4: `${major}.${minor}.${patch}.${rev}`
  };
}

function replaceInFile(filePath, mutator) {
  if (!fs.existsSync(filePath)) return false;
  const before = fs.readFileSync(filePath, 'utf8');
  const after = mutator(before);
  if (after !== before) {
    fs.writeFileSync(filePath, after, 'utf8');
    return true;
  }
  return false;
}

function syncProjectVersion(cfg, info) {
  const updated = [];

  // 1) release.config.json
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  updated.push('游戏项目\\桌面\\release.config.json');

  // 2) index.html
  if (replaceInFile(htmlPath, s => s
    .replace(/(<title>雾港尸潮\s*·\s*穿云机群\s+)V\d+\.\d+(?:\.\d+)?/g, `$1${info.tag}`)
    .replace(/(<p class="story"><b>穿云机群\s*<small>)V\d+\.\d+(?:\.\d+)?(<\/small><\/b>)/g, `$1${info.tag}$2`)
  )) updated.push('游戏项目\\源码\\index.html');

  // 3) game.manifest
  if (replaceInFile(manifestPath, s => s
    .replace(/(<assemblyIdentity\s+version=")\d+\.\d+\.\d+\.\d+(")/g, `$1${info.ver4}$2`)
  )) updated.push('游戏项目\\桌面\\game.manifest');

  // 4) Program.cs
  if (replaceInFile(programPath, s => s
    .replace(/(\[assembly:AssemblyVersion\(")\d+\.\d+\.\d+\.\d+("\)\])/g, `$1${info.ver4}$2`)
    .replace(/(\[assembly:AssemblyFileVersion\(")\d+\.\d+\.\d+\.\d+("\)\])/g, `$1${info.ver4}$2`)
    .replace(/(UserAgent="FogPort-Updater\/)\d+\.\d+(?:\.\d+)?(")/g, `$1${info.shortVer}$2`)
    .replace(/(:"|Contains\(")V\d+\.\d+(?:\.\d+)?(")/g, `$1${info.tag}$2`)
  )) updated.push('游戏项目\\桌面\\Program.cs');

  // 5) README.md
  if (replaceInFile(readmePath, s => s
    .replace(/(\*\*穿云机群\s*`)V\d+\.\d+(?:\.\d+)?(`\s*·\s*Windows 桌面试玩版\*\*)/g, `$1${info.tag}$2`)
    .replace(/(`当前版本\s+)V\d+\.\d+(?:\.\d+)?(`)/g, `$1${info.tag}$2`)
    .replace(/(FogPort-Setup-)V\d+\.\d+(?:\.\d+)?(\.exe)/g, `$1${info.tag}$2`)
    .replace(/(FogPort-Portable-)V\d+\.\d+(?:\.\d+)?(\.zip)/g, `$1${info.tag}$2`)
  )) updated.push('README.md');

  // 6) 一键打包本地测试.bat 标题版本同步（保持 CRLF）
  if (replaceInFile(localBatPath, s => s
    .replace(/(雾港尸潮 - 本地一键打包测试 \()V\d+\.\d+(?:\.\d+)?(\))/g, `$1${info.tag}$2`)
  )) updated.push('一键打包本地测试.bat');

  return updated;
}

async function main() {
  console.log('======================================================');
  console.log('  雾港尸潮 · 一键发布到 GitHub（云端编译 + 客户端推送）');
  console.log('======================================================\n');

  if (!fs.existsSync(cfgPath)) {
    throw new Error('未找到 游戏项目\\桌面\\release.config.json，请确认目录结构完整。');
  }

  // 检查 Git 是否可用
  const gitCheck = gitCapture(['--version']);
  if (!gitCheck.ok) {
    throw new Error('未检测到 Git，请先安装 Git for Windows：https://git-scm.com/download/win');
  }

  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const ui = createPrompt();

  try {
    // 1. 初始化本地 Git 仓库
    if (!fs.existsSync(path.join(root, '.git'))) {
      console.log('[1/5] 当前目录尚未初始化 Git 仓库，正在自动初始化...');
      if (!gitRun(['init'])) throw new Error('git init 失败');
      gitCapture(['symbolic-ref', 'HEAD', 'refs/heads/main']);
    } else {
      console.log('[1/5] 已检测到本地 Git 仓库。');
    }
    gitCapture(['config', 'core.quotepath', 'false']);

    // 2. 检查 Git 提交者信息（新环境首次提交必填）
    let gitName = gitCapture(['config', 'user.name']).stdout;
    let gitEmail = gitCapture(['config', 'user.email']).stdout;
    if (!gitName || !gitEmail) {
      console.log('\n[首次使用 Git] 需要设置提交署名（仅保存在本仓库配置中）：');
      if (!gitName) {
        gitName = await ui.ask('请输入你的名字或 GitHub 用户名', cfg.owner || 'ligongquanoutlook');
        gitCapture(['config', 'user.name', gitName]);
      }
      if (!gitEmail) {
        gitEmail = await ui.ask('请输入邮箱（可填 GitHub 绑定邮箱）', `${gitName}@users.noreply.github.com`);
        gitCapture(['config', 'user.email', gitEmail]);
      }
    }

    // 3. 绑定或确认 GitHub 仓库
    let owner = (cfg.owner || '').trim();
    let repo = (cfg.repo || 'beacon-fall').trim();
    const originRes = gitCapture(['remote', 'get-url', 'origin']);
    if ((!owner || !repo) && originRes.ok) {
      const parsed = parseRepoInput(originRes.stdout);
      if (parsed) {
        owner = owner || parsed.owner;
        repo = repo || parsed.repo;
      }
    }

    console.log('\n[2/5] 确认 GitHub 发行仓库');
    if (owner && repo) {
      console.log(`  当前绑定：https://github.com/${owner}/${repo}`);
      const change = await ui.ask('如需更换仓库请粘贴新地址（直接回车保持当前）');
      if (change) {
        const parsed = parseRepoInput(change);
        if (parsed) {
          owner = parsed.owner;
          repo = parsed.repo;
        } else {
          owner = change;
          repo = await ui.ask('请输入仓库名', repo);
        }
      }
    } else {
      console.log('  提示：请先在 GitHub 网页端新建空仓库（不要勾选 Add a README file）。');
      while (!owner) {
        const input = await ui.ask('请粘贴 GitHub 仓库地址（或直接输入你的 GitHub 用户名）');
        const parsed = parseRepoInput(input);
        if (parsed) {
          owner = parsed.owner;
          repo = parsed.repo;
        } else if (input) {
          owner = input;
          repo = await ui.ask('请输入 GitHub 仓库名', repo || 'beacon-fall');
        }
      }
    }

    const remoteUrl = `https://github.com/${owner}/${repo}.git`;
    if (originRes.ok) {
      if (originRes.stdout !== remoteUrl) {
        gitCapture(['remote', 'set-url', 'origin', remoteUrl]);
      }
    } else {
      gitCapture(['remote', 'add', 'origin', remoteUrl]);
    }
    console.log(`  已绑定远端：${remoteUrl}`);

    // 4. 输入版本号与更新日志
    console.log('\n[3/5] 设置本次发布版本与更新日志');
    let verInfo = null;
    while (!verInfo) {
      const tagInput = await ui.ask('请输入发布版本号（如 V19.4 / V19.5）', cfg.tag || 'V19.4');
      verInfo = normalizeVersion(tagInput);
      if (!verInfo) console.log('  [格式提示] 请输入类似 V19.4 或 19.4.1 的版本号。');
    }

    if (cfg.notes) {
      console.log(`  当前更新说明：${cfg.notes}`);
    }
    const notesInput = await ui.ask('请输入本次更新说明（显示在玩家客户端更新弹窗中，直接回车沿用当前）');
    const notes = notesInput || cfg.notes || `${verInfo.tag} 版本更新与体验优化。`;

    // 同步配置和版本号
    cfg.owner = owner;
    cfg.repo = repo;
    cfg.tag = verInfo.tag;
    cfg.version = verInfo.ver3;
    cfg.notes = notes;
    if (!Array.isArray(cfg.mirrors) || !cfg.mirrors.length) {
      cfg.mirrors = ['https://ghfast.top/', 'https://gh-proxy.com/'];
    }

    console.log('\n[4/5] 正在同步版本号与配置...');
    const synced = syncProjectVersion(cfg, verInfo);
    for (const f of synced) console.log(`  已更新：${f}`);

    // 暂存并展示变更摘要
    if (!gitRun(['add', '-A'])) throw new Error('git add 失败');
    const statusLines = gitCapture(['status', '-s']).stdout.split(/\r?\n/).filter(Boolean);
    console.log(`\n待提交文件数：${statusLines.length}`);
    for (const line of statusLines.slice(0, 15)) console.log(`  ${line}`);
    if (statusLines.length > 15) console.log(`  ... 以及另外 ${statusLines.length - 15} 个文件`);

    console.log('\n即将推送到 GitHub 并触发云端自动编译打包：');
    console.log(`  目标仓库：${owner}/${repo}`);
    console.log(`  发布标签：${verInfo.tag} (v${verInfo.ver3})`);
    console.log(`  更新说明：${notes}`);
    const confirm = await ui.ask('\n确认开始推送？输入 Y 继续，N 取消', 'Y');
    if (!/^y(es)?$/i.test(confirm)) {
      console.log('\n已取消推送（本地版本号与配置已同步保留）。');
      return 0;
    }

    // 5. 提交并推送代码 + 标签
    console.log('\n[5/5] 正在提交并推送到 GitHub...');
    const hasStaged = !gitCapture(['diff', '--cached', '--quiet']).ok;
    if (hasStaged) {
      if (!gitRun(['commit', '-m', `release: ${verInfo.tag}`])) {
        throw new Error('git commit 失败，请检查上方输出。');
      }
    } else {
      console.log('  无新增代码改动，将直接推送标签触发云端发版。');
    }

    const branch = gitCapture(['branch', '--show-current']).stdout || 'main';
    console.log(`\n正在推送分支 ${branch}（首次推送会弹出浏览器登录 GitHub，请按提示授权）...`);
    if (!gitRun(['push', '-u', 'origin', branch])) {
      console.error('\n[推送分支失败] 常见原因与处理：');
      console.error(`  1. 还未在 GitHub 创建名为 ${repo} 的仓库 -> 请先去 https://github.com/new 创建空仓库。`);
      console.error('  2. 建库时勾选了 Add a README file 导致历史冲突 -> 可在命令行执行:');
      console.error(`     git pull origin ${branch} --allow-unrelated-histories`);
      console.error('     合并后再双击本脚本重试。');
      console.error('  3. 网络连接 GitHub 超时 -> 请确认网络或代理状态后重试。');
      return 1;
    }

    console.log(`\n正在创建并推送发布标签 ${verInfo.tag}...`);
    if (!gitRun(['tag', '-f', verInfo.tag])) throw new Error('创建标签失败');
    if (!gitRun(['push', 'origin', verInfo.tag, '--force'])) {
      throw new Error('推送标签失败，请检查网络或仓库写入权限。');
    }

    const actionsUrl = `https://github.com/${owner}/${repo}/actions`;
    const releaseUrl = `https://github.com/${owner}/${repo}/releases`;
    console.log('\n======================================================');
    console.log(`  发布触发成功！GitHub 云端正在自动编译 ${verInfo.tag}`);
    console.log('======================================================');
    console.log('通常 2~3 分钟内会自动生成安装程序、绿色便携包与热更新清单。');
    console.log(`  云端构建进度：${actionsUrl}`);
    console.log(`  玩家下载页面：${releaseUrl}`);

    const openNow = await ui.ask('\n是否立即在浏览器打开 Actions 页面查看构建进度？(Y/n)', 'Y');
    if (/^y(es)?$/i.test(openNow)) {
      cp.spawn('cmd.exe', ['/c', 'start', '', actionsUrl], { detached: true, stdio: 'ignore' }).unref();
    }
    return 0;
  } finally {
    ui.close();
  }
}

main()
  .then(code => process.exit(code || 0))
  .catch(err => {
    console.error('\n[错误]', err && err.message ? err.message : err);
    process.exit(1);
  });
