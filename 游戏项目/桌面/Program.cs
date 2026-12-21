using System;
using System.IO;
using System.Net;
using System.Text;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Drawing;
using System.Threading;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly:AssemblyTitle("雾港尸潮")]
[assembly:AssemblyProduct("雾港尸潮 · 战术潮汐")]
[assembly:AssemblyVersion("20.0.0.0")]
[assembly:AssemblyFileVersion("20.0.0.0")]

internal static class Program {
    internal static readonly string Root=AppDomain.CurrentDomain.BaseDirectory;
    internal static readonly string Lib=Path.Combine(Root,"运行库");
    internal static bool Test;
    internal static string Home;
    internal static int Result;
    internal static string RelaunchPath;
    static Assembly Resolve(object sender, ResolveEventArgs e) {
        string n=new AssemblyName(e.Name).Name;
        if(n!="Microsoft.Web.WebView2.Core" && n!="Microsoft.Web.WebView2.WinForms")return null;
        return Assembly.LoadFrom(Path.Combine(Lib,n+".dll"));
    }
    internal static void Error(Exception e) {
        Result=1;
        if(Test)File.WriteAllText(Path.Combine(Home,"error.txt"),e.ToString(),Encoding.UTF8);
        else MessageBox.Show("游戏未能启动，请保留同目录下的运行库，并检查 Microsoft Edge WebView2 运行时。\n\n"+e.Message,"雾港尸潮",MessageBoxButtons.OK,MessageBoxIcon.Warning);
    }
    static void CleanupOldExe() {
        try {
            string old=Application.ExecutablePath+".old";
            if(File.Exists(old))File.Delete(old);
            string part=Application.ExecutablePath+".update";
            if(File.Exists(part))File.Delete(part);
        } catch {}
    }
    [STAThread]
    static int Main(string[] args) {
        Test=args.Length==1 && args[0]=="--self-test";
        bool updated=args.Length==1 && args[0]=="--updated";
        string project=Path.Combine(Root,"游戏项目");
        Home=Test?Path.Combine(Directory.Exists(project)?project:Root,"验证","电脑自检"):Root;
        AppDomain.CurrentDomain.AssemblyResolve+=Resolve;
        if(!Test)CleanupOldExe();
        string mutexName=Test?@"Local\FogPortDesktopQA":@"Local\FogPortDesktop";
        bool owner=false;
        Mutex single=null;
        try {
            int retries=updated?30:1;
            for(int i=0;i<retries;i++) {
                single=new Mutex(true,mutexName,out owner);
                if(owner)break;
                single.Dispose();
                single=null;
                if(i+1<retries)Thread.Sleep(200);
            }
            if(!owner) {
                if(!Test)MessageBox.Show("游戏正在运行，请切回已打开的游戏窗口。","雾港尸潮");
                return 2;
            }
            try {
                Directory.CreateDirectory(Home);
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                RunGame();
            } catch(Exception ex) {
                Error(ex);
            } finally {
                single.ReleaseMutex();
            }
        } finally {
            if(single!=null)single.Dispose();
        }
        if(!string.IsNullOrEmpty(RelaunchPath) && File.Exists(RelaunchPath)) {
            try {
                ProcessStartInfo psi=new ProcessStartInfo(RelaunchPath,"--updated");
                psi.WorkingDirectory=Root;
                psi.UseShellExecute=true;
                Process.Start(psi);
            } catch {}
        }
        return Result;
    }
    static void RunGame(){using(GameWindow win=new GameWindow())Application.Run(win);}
}

internal sealed class ReleaseConfig {
    public string version;
    public string tag;
    public string owner;
    public string repo;
    public string[] mirrors;
}

internal sealed class UpdateManifest {
    public string version;
    public string tag;
    public string notes;
    public string exeUrl;
    public string releaseUrl;
    public string sha256;
    public long size;
}

internal sealed class TimeoutWebClient: WebClient {
    readonly int timeoutMs;
    internal TimeoutWebClient(int timeoutMs) {
        this.timeoutMs=timeoutMs;
        Encoding=Encoding.UTF8;
    }
    protected override WebRequest GetWebRequest(Uri address) {
        WebRequest req=base.GetWebRequest(address);
        if(req!=null)req.Timeout=timeoutMs;
        HttpWebRequest http=req as HttpWebRequest;
        if(http!=null) {
            http.ReadWriteTimeout=timeoutMs;
            http.UserAgent="FogPort-Updater/20.0";
            http.AutomaticDecompression=DecompressionMethods.GZip|DecompressionMethods.Deflate;
        }
        return req;
    }
}

internal static class Updater {
    static readonly JavaScriptSerializer Json=new JavaScriptSerializer();
    internal static ReleaseConfig LoadConfig() {
        try {
            string ext=Path.Combine(Program.Root,"update.config.json");
            string raw=null;
            if(File.Exists(ext)) {
                raw=File.ReadAllText(ext,Encoding.UTF8);
            } else {
                using(Stream s=Assembly.GetExecutingAssembly().GetManifestResourceStream("FogPort.release.json")) {
                    if(s!=null)using(StreamReader r=new StreamReader(s,Encoding.UTF8))raw=r.ReadToEnd();
                }
            }
            if(string.IsNullOrEmpty(raw))return null;
            return Json.Deserialize<ReleaseConfig>(raw);
        } catch {
            return null;
        }
    }
    internal static Version ParseVer(string v) {
        if(string.IsNullOrEmpty(v))return new Version(0,0,0,0);
        string s=v.Trim();
        if(s.StartsWith("v")||s.StartsWith("V"))s=s.Substring(1);
        int dash=s.IndexOf('-');
        if(dash>0)s=s.Substring(0,dash);
        string[] p=s.Split('.');
        int a=0,b=0,c=0,d=0;
        if(p.Length>0)int.TryParse(p[0],out a);
        if(p.Length>1)int.TryParse(p[1],out b);
        if(p.Length>2)int.TryParse(p[2],out c);
        if(p.Length>3)int.TryParse(p[3],out d);
        return new Version(a,b,c,d);
    }
    internal static Version CurrentVersion(ReleaseConfig cfg) {
        if(cfg!=null && !string.IsNullOrEmpty(cfg.version))return ParseVer(cfg.version);
        return Assembly.GetExecutingAssembly().GetName().Version;
    }
    internal static List<string> CandidateUrls(string directUrl,ReleaseConfig cfg) {
        List<string> list=new List<string>();
        if(string.IsNullOrEmpty(directUrl))return list;
        list.Add(directUrl);
        if(cfg!=null && cfg.mirrors!=null) {
            for(int i=0;i<cfg.mirrors.Length;i++) {
                string m=cfg.mirrors[i];
                if(string.IsNullOrEmpty(m))continue;
                string prefix=m.EndsWith("/")?m:m+"/";
                list.Add(prefix+directUrl);
            }
        }
        return list;
    }
    internal static async Task<UpdateManifest> CheckAsync(ReleaseConfig cfg) {
        if(cfg==null || string.IsNullOrEmpty(cfg.owner) || string.IsNullOrEmpty(cfg.repo))return null;
        try {
            ServicePointManager.SecurityProtocol|=(SecurityProtocolType)3072;
        } catch {}
        string direct=string.Format("https://github.com/{0}/{1}/releases/latest/download/update.json",cfg.owner.Trim(),cfg.repo.Trim());
        List<string> urls=CandidateUrls(direct,cfg);
        Version local=CurrentVersion(cfg);
        for(int i=0;i<urls.Count;i++) {
            try {
                using(TimeoutWebClient wc=new TimeoutWebClient(7000)) {
                    string text=await wc.DownloadStringTaskAsync(urls[i]);
                    if(string.IsNullOrEmpty(text))continue;
                    UpdateManifest m=Json.Deserialize<UpdateManifest>(text);
                    if(m==null || string.IsNullOrEmpty(m.version) || string.IsNullOrEmpty(m.exeUrl))continue;
                    if(ParseVer(m.version)>local) {
                        if(string.IsNullOrEmpty(m.releaseUrl))
                            m.releaseUrl=string.Format("https://github.com/{0}/{1}/releases/latest",cfg.owner.Trim(),cfg.repo.Trim());
                        return m;
                    }
                    return null;
                }
            } catch {}
        }
        return null;
    }
    internal static string FileSha256(string filePath) {
        using(SHA256 sha=SHA256.Create())
        using(FileStream fs=File.OpenRead(filePath)) {
            byte[] hash=sha.ComputeHash(fs);
            StringBuilder sb=new StringBuilder(hash.Length*2);
            for(int i=0;i<hash.Length;i++)sb.Append(hash[i].ToString("x2"));
            return sb.ToString();
        }
    }
    internal static bool IsValidPe(string filePath) {
        FileInfo fi=new FileInfo(filePath);
        if(!fi.Exists || fi.Length<1048576)return false;
        using(FileStream fs=File.OpenRead(filePath)) {
            return fs.ReadByte()=='M' && fs.ReadByte()=='Z';
        }
    }
}

internal sealed class UpdateDialog: Form {
    readonly ReleaseConfig cfg;
    readonly UpdateManifest info;
    readonly Label statusLabel=new Label();
    readonly ProgressBar bar=new ProgressBar();
    readonly Button btnUpdate=new Button();
    readonly Button btnLater=new Button();
    readonly TextBox notesBox=new TextBox();
    bool busy;
    internal bool UpdatedReady;
    internal UpdateDialog(ReleaseConfig cfg,UpdateManifest info,string localTag) {
        this.cfg=cfg;
        this.info=info;
        Text="发现新版本 · 雾港尸潮";
        FormBorderStyle=FormBorderStyle.FixedDialog;
        MaximizeBox=false;MinimizeBox=false;
        StartPosition=FormStartPosition.CenterParent;
        ClientSize=new Size(460,305);
        BackColor=Color.FromArgb(6,21,30);
        ForeColor=Color.FromArgb(238,244,248);
        Font=new Font("Microsoft YaHei UI",9.5f,FontStyle.Regular);

        Label title=new Label();
        title.Text=string.Format("发现新版 {0}（当前 {1}）",string.IsNullOrEmpty(info.tag)?("V"+info.version):info.tag,localTag);
        title.Font=new Font("Microsoft YaHei UI",12f,FontStyle.Bold);
        title.ForeColor=Color.FromArgb(251,175,94);
        title.Location=new Point(20,16);
        title.Size=new Size(420,28);
        Controls.Add(title);

        Label sub=new Label();
        sub.Text="更新将保留你的全部本地存档，完成后自动重启进入新版本。";
        sub.ForeColor=Color.FromArgb(164,195,212);
        sub.Location=new Point(20,46);
        sub.Size=new Size(420,20);
        Controls.Add(sub);

        notesBox.Multiline=true;
        notesBox.ReadOnly=true;
        notesBox.ScrollBars=ScrollBars.Vertical;
        notesBox.BackColor=Color.FromArgb(11,31,44);
        notesBox.ForeColor=Color.FromArgb(228,238,244);
        notesBox.BorderStyle=BorderStyle.FixedSingle;
        notesBox.Location=new Point(20,74);
        notesBox.Size=new Size(420,118);
        notesBox.Text=string.IsNullOrEmpty(info.notes)?"包含最新数值平衡与体验优化。":info.notes.Replace("\n","\r\n");
        Controls.Add(notesBox);

        bar.Location=new Point(20,204);
        bar.Size=new Size(420,16);
        bar.Minimum=0;bar.Maximum=100;bar.Value=0;
        bar.Visible=false;
        Controls.Add(bar);

        statusLabel.Location=new Point(20,224);
        statusLabel.Size=new Size(420,22);
        statusLabel.ForeColor=Color.FromArgb(135,222,255);
        statusLabel.Text=info.size>0?string.Format("安装包体积约 {0:F1} MB",info.size/1048576.0):"已就绪，点击下方按钮即可在线更新。";
        Controls.Add(statusLabel);

        btnUpdate.Text="立即更新并重启";
        btnUpdate.Location=new Point(218,256);
        btnUpdate.Size=new Size(126,34);
        btnUpdate.FlatStyle=FlatStyle.Flat;
        btnUpdate.BackColor=Color.FromArgb(236,92,45);
        btnUpdate.ForeColor=Color.White;
        btnUpdate.FlatAppearance.BorderSize=0;
        btnUpdate.Click+=StartUpdate;
        Controls.Add(btnUpdate);

        btnLater.Text="稍后再说";
        btnLater.Location=new Point(352,256);
        btnLater.Size=new Size(88,34);
        btnLater.FlatStyle=FlatStyle.Flat;
        btnLater.BackColor=Color.FromArgb(24,52,68);
        btnLater.ForeColor=Color.FromArgb(216,230,238);
        btnLater.FlatAppearance.BorderSize=0;
        btnLater.Click+=(s,e)=>{if(!busy)Close();};
        Controls.Add(btnLater);

        FormClosing+=(s,e)=>{if(busy)e.Cancel=true;};
    }
    async void StartUpdate(object sender,EventArgs e) {
        if(busy)return;
        busy=true;
        btnUpdate.Enabled=false;
        btnLater.Enabled=false;
        bar.Visible=true;
        bar.Value=0;
        string self=Application.ExecutablePath;
        string temp=self+".update";
        string old=self+".old";
        List<string> urls=Updater.CandidateUrls(info.exeUrl,cfg);
        bool downloaded=false;
        string lastErr="";
        for(int i=0;i<urls.Count;i++) {
            try {
                if(File.Exists(temp))File.Delete(temp);
                statusLabel.Text=i==0?"正在连接 GitHub 下载新版本...":string.Format("直连超时，切换加速节点 {0} 下载中...",i);
                using(TimeoutWebClient wc=new TimeoutWebClient(30000)) {
                    wc.DownloadProgressChanged+=(ps,pe)=>{
                        if(IsDisposed)return;
                        BeginInvoke((Action)(()=>{
                            int pct=Math.Max(0,Math.Min(100,pe.ProgressPercentage));
                            bar.Value=pct;
                            double mb=pe.BytesReceived/1048576.0;
                            double total=pe.TotalBytesToReceive>0?pe.TotalBytesToReceive/1048576.0:(info.size/1048576.0);
                            statusLabel.Text=total>0?string.Format("下载中 {0}% ({1:F1} / {2:F1} MB)",pct,mb,total):string.Format("下载中 {0:F1} MB",mb);
                        }));
                    };
                    await wc.DownloadFileTaskAsync(new Uri(urls[i]),temp);
                }
                statusLabel.Text="下载完成，正在校验文件完整性...";
                bar.Value=100;
                bool ok=await Task.Run(()=>VerifyFile(temp));
                if(!ok) {
                    lastErr="文件校验未通过（SHA-256 不匹配）";
                    continue;
                }
                downloaded=true;
                break;
            } catch(Exception ex) {
                lastErr=ex.Message;
            }
        }
        if(!downloaded) {
            try { if(File.Exists(temp))File.Delete(temp); } catch {}
            busy=false;
            btnUpdate.Enabled=true;
            btnLater.Enabled=true;
            statusLabel.Text="自动下载失败，可在浏览器中手动下载新版。";
            DialogResult r=MessageBox.Show(this,"在线下载未成功："+lastErr+"\n\n是否打开浏览器前往 GitHub Releases 手动下载？","更新提示",MessageBoxButtons.YesNo,MessageBoxIcon.Warning);
            if(r==DialogResult.Yes && !string.IsNullOrEmpty(info.releaseUrl)) {
                try { Process.Start(info.releaseUrl); } catch {}
            }
            return;
        }
        try {
            statusLabel.Text="校验通过，正在替换为新版本...";
            if(File.Exists(old))File.Delete(old);
            File.Move(self,old);
            try {
                File.Move(temp,self);
            } catch {
                if(!File.Exists(self) && File.Exists(old))File.Move(old,self);
                throw;
            }
            UpdatedReady=true;
            Program.RelaunchPath=self;
            busy=false;
            DialogResult=DialogResult.OK;
            Close();
        } catch(Exception ex) {
            busy=false;
            btnUpdate.Enabled=true;
            btnLater.Enabled=true;
            statusLabel.Text="替换文件失败，可能缺少当前目录写入权限。";
            DialogResult r=MessageBox.Show(this,"无法覆盖程序文件："+ex.Message+"\n\n是否打开下载页面手动安装？","更新失败",MessageBoxButtons.YesNo,MessageBoxIcon.Warning);
            if(r==DialogResult.Yes && !string.IsNullOrEmpty(info.releaseUrl)) {
                try { Process.Start(info.releaseUrl); } catch {}
            }
        }
    }
    bool VerifyFile(string temp) {
        if(!Updater.IsValidPe(temp))return false;
        if(!string.IsNullOrEmpty(info.sha256)) {
            string actual=Updater.FileSha256(temp);
            if(!string.Equals(actual,info.sha256.Trim(),StringComparison.OrdinalIgnoreCase))return false;
        }
        return true;
    }
}

// 唯一的本机接口，页面只能读写指定的进度文件。
[ComVisible(true), Guid("FF7958B3-3C36-42E9-B4CB-3A8523709D4C"), InterfaceType(ComInterfaceType.InterfaceIsIDispatch)]
public interface IJournal {
    [DispId(1)] string Read();
    [DispId(2)] string Previous();
    [DispId(3)] string Store(string expected,string next,bool repair);
    [DispId(4)] string Export(string data);
}
[ComVisible(true), ClassInterface(ClassInterfaceType.None), ComDefaultInterface(typeof(IJournal))]
public sealed class Journal:IJournal {
    readonly string dir,path,backup;
    readonly Encoding utf=new UTF8Encoding(false,true);
    internal Journal(string home) {
        dir=Path.Combine(home,"存档");Directory.CreateDirectory(dir);
        path=Path.Combine(dir,"战役进度.json");backup=Path.Combine(dir,"上次进度.json");
    }
    string ReadOne(string file){
        if(!File.Exists(file))return "";
        if(new FileInfo(file).Length>262144)throw new InvalidDataException("进度文件过大");
        string s=File.ReadAllText(file,utf);
        return s.Length==0?" ":s;
    }
    public string Read(){return ReadOne(path);}
    public string Previous(){return ReadOne(backup);}
    string Timed(string key){return key+"_"+DateTime.Now.ToString("yyyyMMdd_HHmmss_fff")+"_"+Guid.NewGuid().ToString("N").Substring(0,5)+".json";}
    void Write(string file,string data) {
        byte[] b=utf.GetBytes(data);
        if(b.Length>262144 || b.Length<20)throw new InvalidDataException();
        var fields=new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(data);
        if(!fields.ContainsKey("version") || !fields.ContainsKey("vault") || !fields.ContainsKey("stars"))throw new InvalidDataException();
        using(FileStream f=new FileStream(file,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
            f.Write(b,0,b.Length);f.Flush(true);
        }
        if(ReadOne(file)!=data)throw new IOException("写入内容不符");
    }
    public string Store(string expected,string next,bool repair){
        if(Read()!=expected)return "changed";
        if(next==expected)return "ok";
        string temp=Path.Combine(dir,"."+Guid.NewGuid().ToString("N")+".tmp");
        Write(temp,next);
        if(File.Exists(path)){
            string old=repair?Path.Combine(dir,Timed("已隔离")):backup;
            File.Replace(temp,path,old);
        }else File.Move(temp,path);
        return Read()==next?"ok":"failed";
    }
    public string Export(string data){
        string name=Timed("雾港尸潮_战役存档");
        Write(Path.Combine(dir,name),data);return name;
    }
}

internal sealed class GameWindow: Form {
    const string Url="https://fogport.example/index.html";
    readonly WebView2 web=new WebView2();
    readonly Journal book;
    readonly Label splash=new Label();
    readonly System.Windows.Forms.Timer bootTimer=new System.Windows.Forms.Timer();
    readonly ReleaseConfig releaseCfg;
    UpdateManifest pendingUpdate;
    bool updateChecked,updatePrompted;
    FormWindowState prior;
    Rectangle bounds;
    bool full,started,playing;
    string bootStage="初始化窗口";
    public GameWindow(){
        releaseCfg=Updater.LoadConfig();
        string verTag=releaseCfg!=null && !string.IsNullOrEmpty(releaseCfg.tag)?releaseCfg.tag:"V20.0";
        Text="雾港尸潮  ·  战术潮汐   "+verTag;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor=Color.FromArgb(5,20,31);
        Rectangle r=Screen.PrimaryScreen.WorkingArea;
        ClientSize=new Size(Math.Min(1120,r.Width-55),Math.Min(880,r.Height-94));
        MinimumSize=new Size(388,540);StartPosition=FormStartPosition.CenterScreen;
        if(Program.Test){ShowInTaskbar=false;Opacity=0;ClientSize=new Size(1000,812);}
        splash.Text="雾 港 尸 潮    /    正在接入防线";
        splash.Dock=DockStyle.Fill;splash.TextAlign=ContentAlignment.MiddleCenter;
        splash.ForeColor=Color.FromArgb(251,175,94);
        splash.Font=new Font("Microsoft YaHei UI",14,FontStyle.Bold);
        web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;
        web.AllowExternalDrop=false;
        web.KeyDown+=(s,e)=>{
            if(!Program.Test && e.KeyCode==Keys.F10){e.Handled=true;CheckUpdatesAsync(true);}
        };
        Controls.Add(web);Controls.Add(splash);splash.BringToFront();
        book=new Journal(Program.Home);
        bootTimer.Interval=15000;
        bootTimer.Tick+=(s,e)=>{
            bootTimer.Stop();
            if(started || IsDisposed)return;
            Program.Error(new TimeoutException("游戏加载超时（停留在："+bootStage+"）。\n\n请检查：\n1. 若为绿色便携包，是否已完整解压后再运行，且同目录保留了「运行库」；\n2. 系统是否已安装 Microsoft Edge WebView2 运行时；\n3. 杀毒软件或安全策略是否拦截了浏览器内核。"));
            Close();
        };
        Shown+=Boot;
        FormClosing+=(s,e)=>{
            if(!Program.Test && playing && string.IsNullOrEmpty(Program.RelaunchPath) && e.CloseReason==CloseReason.UserClosing)
                e.Cancel=MessageBox.Show("战役尚未结算，退出将结束本局。已结算的进度会保留。","退出防守",MessageBoxButtons.OKCancel,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.OK;
            if(!e.Cancel)bootTimer.Stop();
        };
    }
    static bool CanWriteDir(string dir){
        try{
            Directory.CreateDirectory(dir);
            string probe=Path.Combine(dir,".write_test_"+Process.GetCurrentProcess().Id);
            File.WriteAllText(probe,"ok",Encoding.UTF8);
            File.Delete(probe);
            return true;
        }catch{return false;}
    }
    static string ResolveDataDir(){
        string preferred=Path.Combine(Program.Home,"运行数据");
        if(CanWriteDir(preferred))return preferred;
        string fallback=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"FogPort","运行数据");
        Directory.CreateDirectory(fallback);
        return fallback;
    }
    static string PrepareWebFolder(string dataDir){
        string webDir=Path.Combine(dataDir,"web");
        Directory.CreateDirectory(webDir);
        string target=Path.Combine(webDir,"index.html");
        string stampFile=Path.Combine(webDir,".stamp");
        FileInfo exeInfo=new FileInfo(Application.ExecutablePath);
        string stamp=exeInfo.Length.ToString()+"_"+exeInfo.LastWriteTimeUtc.Ticks.ToString();
        if(File.Exists(target) && File.Exists(stampFile)){
            try{
                if(File.ReadAllText(stampFile,Encoding.UTF8).Trim()==stamp && new FileInfo(target).Length>100000)
                    return webDir;
            }catch{}
        }
        string temp=target+"."+Process.GetCurrentProcess().Id+".tmp";
        using(Stream s=Assembly.GetExecutingAssembly().GetManifestResourceStream("FogPort.html")){
            if(s==null)throw new InvalidOperationException("缺少内嵌游戏资源 FogPort.html");
            using(FileStream fs=new FileStream(temp,FileMode.Create,FileAccess.Write,FileShare.None)){
                s.CopyTo(fs);
                fs.Flush(true);
            }
        }
        if(File.Exists(target))File.Delete(target);
        File.Move(temp,target);
        File.WriteAllText(stampFile,stamp,Encoding.UTF8);
        return webDir;
    }
    void Toggle(bool yes){
        if(full==yes)return;
        full=yes;
        if(full){
            prior=WindowState;bounds=prior==FormWindowState.Normal?Bounds:RestoreBounds;
            var scr=Screen.FromControl(this);
            WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=scr.Bounds;
        }else{
            FormBorderStyle=FormBorderStyle.Sizable;Bounds=bounds;WindowState=prior;
        }
    }
    async void Boot(object sender,EventArgs args){
        bootTimer.Start();
        try{
            bootStage="准备离线运行目录";
            string dataDir=ResolveDataDir();
            string webDir=PrepareWebFolder(dataDir);
            bootStage="创建 WebView2 运行环境";
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.Lib);
            var options=new CoreWebView2EnvironmentOptions("--no-proxy-server");
            var env=await CoreWebView2Environment.CreateAsync(null,dataDir,options);
            bootStage="初始化 WebView2 渲染内核";
            await web.EnsureCoreWebView2Async(env);
            var c=web.CoreWebView2;
            c.Settings.AreDefaultContextMenusEnabled=false;
            c.Settings.AreBrowserAcceleratorKeysEnabled=false;
            c.Settings.AreDevToolsEnabled=false;c.Settings.IsZoomControlEnabled=false;
            c.Settings.IsStatusBarEnabled=false;
            c.Settings.IsGeneralAutofillEnabled=false;c.Settings.IsPasswordAutosaveEnabled=false;
            c.SetVirtualHostNameToFolderMapping("fogport.example",webDir,CoreWebView2HostResourceAccessKind.Allow);
            c.NavigationStarting+=(s,e)=>{
                if(!e.Uri.StartsWith("https://fogport.example/",StringComparison.OrdinalIgnoreCase))e.Cancel=true;
            };
            c.NewWindowRequested+=(s,e)=>e.Handled=true;
            c.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
            c.ContainsFullScreenElementChanged+=(s,e)=>Toggle(c.ContainsFullScreenElement);
            c.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            c.WebResourceRequested+=(s,e)=>{
                string u=e.Request.Uri;
                if(!u.StartsWith("https://fogport.example/",StringComparison.OrdinalIgnoreCase) &&
                   !u.StartsWith("data:",StringComparison.OrdinalIgnoreCase) &&
                   !u.StartsWith("blob:",StringComparison.OrdinalIgnoreCase)) {
                    e.Response=env.CreateWebResourceResponse(null,403,"Offline","Content-Type: text/plain");
                }
            };
            c.WebMessageReceived+=(s,e)=>{
                if(!e.Source.StartsWith("https://fogport.example/",StringComparison.OrdinalIgnoreCase))return;
                string msg=e.TryGetWebMessageAsString();
                if(msg=="playing")playing=true;
                if(msg=="idle"){playing=false;TryShowPendingUpdate();}
                if(msg=="fullscreen")Toggle(!full);
            };
            c.AddHostObjectToScript("fogJournal",book);
            c.NavigationCompleted+=Loaded;
            bootStage="加载离线游戏页面";
            c.Navigate(Url);
        }catch(Exception e){bootTimer.Stop();Program.Error(e);Close();}
    }
    async void Loaded(object sender,CoreWebView2NavigationCompletedEventArgs e){
        if(started)return;started=true;
        bootTimer.Stop();
        try{
            if(!e.IsSuccess)throw new InvalidOperationException(e.WebErrorStatus.ToString());
            var c=web.CoreWebView2;
            if(await c.ExecuteScriptAsync("document.documentElement.dataset.pc==='ready'")!="true")throw new InvalidOperationException("本机存档接口没有连接，请检查存档目录的读写权限。");
            splash.Visible=false;web.Focus();
            if(Program.Test){await Verify(c);Close();}
            else {CheckUpdatesAsync(false);}
        }catch(Exception ex){Program.Error(ex);Close();}
    }
    async void CheckUpdatesAsync(bool manual) {
        if(Program.Test)return;
        if(!manual && updateChecked)return;
        updateChecked=true;
        if(releaseCfg==null || string.IsNullOrEmpty(releaseCfg.owner) || string.IsNullOrEmpty(releaseCfg.repo)) {
            if(manual)MessageBox.Show(this,"当前版本尚未绑定 GitHub 发行仓库。","检查更新",MessageBoxButtons.OK,MessageBoxIcon.Information);
            return;
        }
        if(!manual)await Task.Delay(2500);
        if(IsDisposed)return;
        UpdateManifest m=await Updater.CheckAsync(releaseCfg);
        if(IsDisposed)return;
        if(m==null) {
            if(manual)MessageBox.Show(this,"当前已是最新版本（"+(string.IsNullOrEmpty(releaseCfg.tag)?"V20.0":releaseCfg.tag)+"）。","检查更新",MessageBoxButtons.OK,MessageBoxIcon.Information);
            return;
        }
        pendingUpdate=m;
        if(manual)updatePrompted=false;
        TryShowPendingUpdate();
    }
    void TryShowPendingUpdate() {
        if(pendingUpdate==null || playing || updatePrompted || IsDisposed)return;
        updatePrompted=true;
        string localTag=releaseCfg!=null && !string.IsNullOrEmpty(releaseCfg.tag)?releaseCfg.tag:"V20.0";
        using(UpdateDialog dlg=new UpdateDialog(releaseCfg,pendingUpdate,localTag)) {
            dlg.ShowDialog(this);
            if(dlg.UpdatedReady) {
                playing=false;
                Close();
            }
        }
    }
    async Task Shot(CoreWebView2 c,string name) {
        await Task.Delay(420);
        using(var file=File.Create(Path.Combine(Program.Home,name+".png")))
            await c.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
    }
    async Task Verify(CoreWebView2 c){
        string before=book.Read();
        await Shot(c,"首页");
        string result=await c.ExecuteScriptAsync(@"(()=>{
            const q=x=>document.querySelector(x),click=x=>q(x).click();
            const state=q('#system .audio').title;
            click('#system .audio');
            const changed=state!==q('#system .audio').title;
            click('#system .audio');click('#start');click('#archive');
            const info=q('#panel').innerText;
            click('#export');const exp=q('#saveNote').innerText;
            click('#dismiss');click('#back');click('#riftDemo');
            return [q('.story small').innerText,state,changed,info,exp,!!q('#exitTide')];
        })()");
        if(book.Read()=="" || book.Previous()=="" || !result.Contains("V20.0") || !result.Contains("已导出") || !result.Contains("true"))throw new Exception("存档或画面验证失败 "+result);
        if(before!="" && before!=book.Read())throw new Exception("读回结果有偏差");
        await Task.Delay(270);
        await Shot(c,"试演");
        await c.ExecuteScriptAsync(@"(()=>{
            const click=s=>document.querySelector(s).click();
            click('#exitTide');click('#novaHome');document.querySelectorAll('[data-nova]')[3].click()
        })()");
        await Shot(c,"雷暴黑洞");
        // 使用固定的隔离样例，验证 WebView2 中浏览器 File API 与确认替换流程。
        await c.ExecuteScriptAsync(@"(()=>{
            const click=s=>document.querySelector(s).click();
            click('#exitNova');click('#deskSave');
            const sample=Voyage.fresh();sample.parts=175;sample.chips=52;sample.currents=[1,0,1];
            const dt=new DataTransfer();dt.items.add(new File([JSON.stringify(sample)],'雾港存档.json',{type:'application/json'}));
            const input=document.getElementById('saveFile');input.files=dt.files;input.dispatchEvent(new Event('change'))
        })()");
        for(int i=0;i<40;i++){
            if(await c.ExecuteScriptAsync("!!document.querySelector('#accept')")=="true")break;
            await Task.Delay(60);
        }
        string old=book.Read();
        string imported=await c.ExecuteScriptAsync("document.querySelector('#accept').click();document.querySelector('#wallet').innerText");
        if(!imported.Contains("175")||!imported.Contains("52")||!book.Read().Contains("\"currents\":[1,0,1]")||book.Previous()=="")throw new Exception("导入未通过 "+imported);
        if(old!=book.Read()&&book.Previous()!=old)throw new Exception("未保留导入前的存档");
        await Shot(c,"导入后");
        string check=await c.ExecuteScriptAsync(@"(()=>{const click=s=>document.querySelector(s).click();click('#depart');return !document.querySelector('#scene').hidden})()");
        if(check!="true")throw new Exception("未进入防守");
        await Shot(c,"战场");
        File.WriteAllText(Path.Combine(Program.Home,"result.json"),result,Encoding.UTF8);
    }
}
