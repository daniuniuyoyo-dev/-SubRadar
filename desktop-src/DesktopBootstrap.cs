using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("订阅雷达 SubRadar")]
[assembly: AssemblyProduct("订阅雷达 SubRadar")]
[assembly: AssemblyDescription("B站 / 抖音 / 快手 实时粉丝数桌面应用")]
[assembly: AssemblyVersion("2.6.0.0")]
[assembly: AssemblyFileVersion("2.6.0.0")]

static class Bootstrap
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern IntPtr FindWindow(string className, string windowName);

    [DllImport("user32.dll")]
    static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    static readonly string BaseDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "SubRadar"
    );
    static readonly string AppDir = Path.Combine(BaseDir, "app");
    static readonly string NodePath = Path.Combine(BaseDir, "node.exe");
    static readonly string DataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "SubRadar",
        "data"
    );
    static readonly string LogPath = Path.Combine(BaseDir, "launcher.log");

    [STAThread]
    static void Main()
    {
        bool running;
        Mutex existing = null;
        try
        {
            running = Mutex.TryOpenExisting("SubRadarUI.SingleInstance", out existing);
        }
        catch
        {
            running = false;
        }

        if (running)
        {
            if (existing != null)
            {
                existing.Dispose();
            }
            ActivateExisting();
            return;
        }

        try
        {
            Log("准备桌面应用...");
            Prepare();
            Log("启动界面进程");
            ProcessStartInfo info = new ProcessStartInfo();
            info.FileName = Path.Combine(AppDir, "SubRadar.UI.exe");
            info.WorkingDirectory = AppDir;
            info.UseShellExecute = true;
            Process.Start(info);
        }
        catch (Exception ex)
        {
            Log("启动失败: " + ex);
            MessageBox.Show(
                "订阅雷达启动失败：\r\n" + ex.Message + "\r\n\r\n日志：" + LogPath,
                "订阅雷达",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
        }
    }

    static void ActivateExisting()
    {
        for (int i = 0; i < 25; i++)
        {
            IntPtr handle = FindWindow(null, "订阅雷达 SubRadar");
            if (handle != IntPtr.Zero)
            {
                ShowWindow(handle, 9);
                SetForegroundWindow(handle);
                return;
            }
            Thread.Sleep(200);
        }
    }

    static void Prepare()
    {
        Directory.CreateDirectory(BaseDir);
        Directory.CreateDirectory(DataDir);

        long nodeSize = ResourceLength("SubRadar.Node.exe");
        if (!File.Exists(NodePath) || new FileInfo(NodePath).Length != nodeSize)
        {
            Log("解压 Node 运行时...");
            ExtractResource("SubRadar.Node.exe", NodePath);
        }

        if (Directory.Exists(AppDir))
        {
            Directory.Delete(AppDir, true);
        }
        Directory.CreateDirectory(AppDir);

        string zipPath = Path.Combine(BaseDir, "app.zip");
        ExtractResource("SubRadar.App.zip", zipPath);
        ZipFile.ExtractToDirectory(zipPath, AppDir);
        try
        {
            File.Delete(zipPath);
        }
        catch
        {
        }

        string ui = Path.Combine(AppDir, "SubRadar.UI.exe");
        if (!File.Exists(ui))
        {
            throw new FileNotFoundException("缺少界面程序", ui);
        }
    }

    static long ResourceLength(string name)
    {
        using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (stream == null)
            {
                throw new InvalidOperationException("缺少内置资源: " + name);
            }
            return stream.Length;
        }
    }

    static void ExtractResource(string name, string target)
    {
        using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (stream == null)
            {
                throw new InvalidOperationException("缺少内置资源: " + name);
            }
            using (FileStream file = File.Create(target))
            {
                stream.CopyTo(file);
            }
        }
    }

    static void Log(string message)
    {
        try
        {
            Directory.CreateDirectory(BaseDir);
            File.AppendAllText(
                LogPath,
                DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + Environment.NewLine,
                Encoding.UTF8
            );
        }
        catch
        {
        }
    }
}
