$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
$dir=(Get-Location).Path
$zip=[IO.Compression.ZipFile]::OpenRead((Join-Path $dir '依赖\Microsoft.Web.WebView2.1.0.3650.58.nupkg'))
try {
  foreach($name in @('lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt')){
    $entry=$zip.GetEntry($name)
    $file=Join-Path (Join-Path $dir '输出\运行库') $entry.Name
    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$file,$true)
  }
}finally{$zip.Dispose()}
# 灯塔和两束信号灯，图标内嵌多个原生分辨率。
$ms=[IO.MemoryStream]::new()
$w=[IO.BinaryWriter]::new($ms)
$sizes=16,24,32,48,64,128,256
$w.Write([UInt16]0);$w.Write([UInt16]1);$w.Write([UInt16]$sizes.Length)
$offset=6+16*$sizes.Length
$images=@()
foreach($n in $sizes){
  $img=[Drawing.Bitmap]::new($n,$n)
  $g=[Drawing.Graphics]::FromImage($img)
  $g.SmoothingMode='AntiAlias'
  $g.ScaleTransform(($n/256.0),($n/256.0))
  $box=[Drawing.Rectangle]::new(5,5,246,246)
  $sky=[Drawing.Drawing2D.LinearGradientBrush]::new($box,[Drawing.Color]::FromArgb(25,66,81),[Drawing.Color]::FromArgb(2,12,28),[single]90)
  $g.FillEllipse($sky,$box)
  $hot=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(254,94,34))
  $gold=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(255,183,79))
  $pen=[Drawing.Pen]::new($hot,9)
  $g.DrawEllipse($pen,9,9,238,238)
  function Draw-LightShape($color,[int[]]$xy){
    $points=for($i=0;$i -lt $xy.Count;$i+=2){[Drawing.Point]::new($xy[$i],$xy[$i+1])}
    $g.FillPolygon($color,[Drawing.Point[]]$points)
  }
  Draw-LightShape $gold @(30,80,103,90,103,105,26,131)
  Draw-LightShape $gold @(153,90,226,80,230,131,153,105)
  Draw-LightShape $hot @(85,76,128,39,171,76)
  $g.FillRectangle([Drawing.Brushes]::Cornsilk,110,81,36,30)
  $g.FillRectangle($hot,86,112,84,12)
  Draw-LightShape ([Drawing.Brushes]::Cornsilk) @(105,128,151,128,169,208,87,208)
  Draw-LightShape $hot @(100,151,154,138,160,162,94,179)
  $g.FillRectangle($hot,79,202,98,12)
  $stream=[IO.MemoryStream]::new()
  $img.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
  $images+=,($stream.ToArray())
  $w.Write([byte]($n%256));$w.Write([byte]($n%256));$w.Write([UInt16]0);$w.Write([UInt16]1);$w.Write([UInt16]32)
  $w.Write([int]$stream.Length);$w.Write([int]$offset);$offset+=$stream.Length
  $stream.Dispose();$g.Dispose();$img.Dispose();$sky.Dispose();$hot.Dispose();$gold.Dispose();$pen.Dispose()
}
foreach($bytes in $images){$w.Write([byte[]]$bytes)}
$w.Flush()
[IO.File]::WriteAllBytes((Join-Path $dir '雾港.ico'),$ms.ToArray())
$w.Dispose();$ms.Dispose()
