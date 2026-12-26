using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("订阅雷达 SubRadar")]
[assembly: AssemblyProduct("订阅雷达 SubRadar")]
[assembly: AssemblyVersion("2.6.0.0")]
[assembly: AssemblyFileVersion("2.6.0.0")]

static class Program
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern IntPtr FindWindow(string className, string windowName);

    [DllImport("user32.dll")]
    static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [STAThread]
    static void Main()
    {
        bool createdNew;
        Mutex mutex = new Mutex(true, "SubRadarUI.SingleInstance", out createdNew);
        if (!createdNew)
        {
            ActivateExisting();
            return;
        }

        try
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm(mutex));
        }
        catch (Exception ex)
        {
            Log("UI 启动失败: " + ex);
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
        for (int i = 0; i < 20; i++)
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

    public static readonly string BaseDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "SubRadar"
    );
    public static readonly string DataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "SubRadar",
        "data"
    );
    public static readonly string LogPath = Path.Combine(BaseDir, "ui.log");

    public static void Log(string message)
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

sealed class MainForm : Form
{
    readonly Mutex mutex;
    readonly Label loading;
    WebView2 webView;
    Process node;
    int port;
    bool closing;
    CoreWebView2Environment webViewEnvironment;
    Form kuaishouLoginForm;
    System.Windows.Forms.Timer kuaishouTimer;
    bool kuaishouCompleted;

    public MainForm(Mutex mutex)
    {
        this.mutex = mutex;
        Text = "订阅雷达 SubRadar";
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1280, 820);
        MinimumSize = new Size(900, 600);
        BackColor = Color.White;
        DoubleBuffered = true;
        try
        {
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        }
        catch
        {
        }

        loading = new Label();
        loading.Dock = DockStyle.Fill;
        loading.BackColor = Color.White;
        loading.ForeColor = Color.FromArgb(90, 98, 112);
        loading.TextAlign = ContentAlignment.MiddleCenter;
        loading.Font = new Font("Microsoft YaHei UI", 15f, FontStyle.Regular);
        loading.Text = "正在启动订阅雷达…";
        Controls.Add(loading);

        Shown += MainForm_Shown;
        FormClosing += MainForm_FormClosing;
    }

    async void MainForm_Shown(object sender, EventArgs e)
    {
        try
        {
            await StartServerAsync();
            await InitWebViewAsync();
        }
        catch (Exception ex)
        {
            Program.Log("启动失败: " + ex);
            MessageBox.Show(
                "无法启动订阅雷达：\r\n" + ex.Message + "\r\n\r\n日志：" + Program.LogPath,
                "订阅雷达",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
            Close();
        }
    }

    async Task StartServerAsync()
    {
        Directory.CreateDirectory(Program.DataDir);
        string appDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
        string baseDir = Directory.GetParent(appDir).FullName;
        string nodePath = Path.Combine(baseDir, "node.exe");
        if (!File.Exists(nodePath))
        {
            throw new FileNotFoundException("找不到内置 Node 运行时", nodePath);
        }

        port = FindFreePort();
        Program.Log("启动本地服务，端口 " + port);

        ProcessStartInfo info = new ProcessStartInfo();
        info.FileName = nodePath;
        info.Arguments = "server.mjs";
        info.WorkingDirectory = appDir;
        info.UseShellExecute = false;
        info.CreateNoWindow = true;
        info.RedirectStandardOutput = true;
        info.RedirectStandardError = true;
        info.EnvironmentVariables["PORT"] = port.ToString();
        info.EnvironmentVariables["SUBRADAR_DATA"] = Program.DataDir;

        node = new Process();
        node.StartInfo = info;
        node.EnableRaisingEvents = true;
        node.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
        {
            if (e.Data != null)
            {
                Program.Log("[server] " + e.Data);
            }
        };
        node.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
        {
            if (e.Data != null)
            {
                Program.Log("[server:error] " + e.Data);
            }
        };
        node.Start();
        node.BeginOutputReadLine();
        node.BeginErrorReadLine();

        bool ready = await Task.Run(delegate { return WaitForHealth(port, 20000); });
        if (!ready)
        {
            throw new InvalidOperationException(
                "本地服务未能在 20 秒内启动。请查看日志：" + Program.LogPath
            );
        }
    }

    async Task InitWebViewAsync()
    {
        string version;
        try
        {
            version = CoreWebView2Environment.GetAvailableBrowserVersionString();
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException(
                "未找到 Microsoft Edge WebView2 Runtime。\r\n请先安装 WebView2 Runtime。\r\n" + ex.Message
            );
        }
        if (string.IsNullOrEmpty(version))
        {
            throw new InvalidOperationException(
                "未找到 Microsoft Edge WebView2 Runtime。请安装后再运行。"
            );
        }
        Program.Log("WebView2 Runtime " + version);

        string userData = Path.Combine(Program.BaseDir, "webview2");
        Directory.CreateDirectory(userData);

        CoreWebView2Environment environment = await CoreWebView2Environment.CreateAsync(
            null,
            userData,
            null
        );
        webViewEnvironment = environment;

        webView = new WebView2();
        webView.Dock = DockStyle.Fill;
        webView.Visible = false;
        Controls.Add(webView);
        webView.BringToFront();
        loading.BringToFront();

        await webView.EnsureCoreWebView2Async(environment);
        CoreWebView2 core = webView.CoreWebView2;
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreDefaultContextMenusEnabled = false;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.AreBrowserAcceleratorKeysEnabled = true;
        core.Settings.IsZoomControlEnabled = true;
        core.Settings.IsPasswordAutosaveEnabled = false;
        core.Settings.IsGeneralAutofillEnabled = false;

        core.NewWindowRequested += Core_NewWindowRequested;
        core.NavigationCompleted += Core_NavigationCompleted;
        core.WebMessageReceived += Core_WebMessageReceived;
        core.Navigate("http://127.0.0.1:" + port + "/?app=1");
    }

    void Core_NewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        if (e.Uri != null && e.Uri.StartsWith("http://127.0.0.1:"))
        {
            webView.CoreWebView2.Navigate(e.Uri);
            return;
        }
        try
        {
            Process.Start(new ProcessStartInfo(e.Uri) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            Program.Log("打开外部链接失败: " + ex.Message);
        }
    }

    void Core_NavigationCompleted(object sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (e.IsSuccess)
        {
            loading.Visible = false;
            webView.Visible = true;
            webView.Focus();
        }
        else
        {
            loading.Text = "页面加载失败：" + e.WebErrorStatus;
            loading.Visible = true;
            Program.Log("页面加载失败: " + e.WebErrorStatus);
        }
    }

    void Core_WebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        string message;
        try
        {
            message = e.TryGetWebMessageAsString();
        }
        catch
        {
            return;
        }
        if (message == "kuaishou-login")
        {
            OpenKuaishouLogin();
        }
    }

    void OpenKuaishouLogin()
    {
        if (webViewEnvironment == null)
        {
            return;
        }
        if (kuaishouLoginForm != null && !kuaishouLoginForm.IsDisposed)
        {
            kuaishouLoginForm.Activate();
            return;
        }

        kuaishouCompleted = false;
        Form form = new Form();
        form.Text = "快手登录 - 扫码后自动读取 Cookie";
        form.StartPosition = FormStartPosition.CenterParent;
        form.Size = new Size(1040, 820);
        form.MinimumSize = new Size(820, 640);
        form.Icon = this.Icon;
        form.BackColor = Color.White;

        WebView2 loginView = new WebView2();
        loginView.Dock = DockStyle.Fill;

        Panel bottom = new Panel();
        bottom.Dock = DockStyle.Bottom;
        bottom.Height = 62;
        bottom.BackColor = Color.White;
        bottom.Padding = new Padding(14, 10, 14, 10);

        Label tip = new Label();
        tip.Dock = DockStyle.Fill;
        tip.Text = "扫码登录快手。登录成功后会自动读取 Cookie，无需手动复制。";
        tip.TextAlign = ContentAlignment.MiddleLeft;
        tip.ForeColor = Color.FromArgb(90, 98, 112);
        tip.Font = new Font("Microsoft YaHei UI", 10f);

        Button readButton = new Button();
        readButton.Text = "我已登录，读取 Cookie";
        readButton.Dock = DockStyle.Right;
        readButton.Width = 190;
        readButton.FlatStyle = FlatStyle.Flat;
        readButton.BackColor = Color.FromArgb(16, 24, 40);
        readButton.ForeColor = Color.White;
        readButton.FlatAppearance.BorderSize = 0;
        readButton.Click += async delegate
        {
            string cookie = await ReadKuaishouCookieAsync(loginView, false);
            if (string.IsNullOrEmpty(cookie))
            {
                tip.Text = "还没有读到登录 Cookie，请先扫码登录。";
                return;
            }
            CompleteKuaishouLogin(cookie);
        };

        bottom.Controls.Add(tip);
        bottom.Controls.Add(readButton);
        form.Controls.Add(loginView);
        form.Controls.Add(bottom);
        bottom.BringToFront();

        kuaishouLoginForm = form;
        kuaishouTimer = new System.Windows.Forms.Timer();
        kuaishouTimer.Interval = 1200;
        kuaishouTimer.Tick += async delegate
        {
            if (form.IsDisposed || !form.Visible) return;
            if (loginView.CoreWebView2 == null) return;
            string cookie = await ReadKuaishouCookieAsync(loginView, true);
            if (!string.IsNullOrEmpty(cookie))
            {
                CompleteKuaishouLogin(cookie);
            }
        };
        kuaishouTimer.Start();

        form.FormClosed += delegate
        {
            if (kuaishouTimer != null)
            {
                kuaishouTimer.Stop();
                kuaishouTimer.Dispose();
                kuaishouTimer = null;
            }
            if (!kuaishouCompleted && webView != null && webView.CoreWebView2 != null)
            {
                webView.CoreWebView2.PostWebMessageAsString("kuaishou-cookie-failed");
            }
            kuaishouLoginForm = null;
        };

        form.Show(this);
        loginView.EnsureCoreWebView2Async(webViewEnvironment).ContinueWith(delegate
        {
            if (form.IsDisposed) return;
            form.BeginInvoke(new Action(delegate
            {
                if (loginView.CoreWebView2 != null)
                {
                    loginView.CoreWebView2.Navigate("https://www.kuaishou.com/");
                }
            }));
        });
    }

    async Task<string> ReadKuaishouCookieAsync(WebView2 view, bool requireSession)
    {
        if (view == null || view.CoreWebView2 == null) return null;
        List<CoreWebView2Cookie> cookies = await view.CoreWebView2.CookieManager.GetCookiesAsync(
            "https://www.kuaishou.com"
        );
        if (cookies == null) return null;

        bool hasSession = false;
        StringBuilder builder = new StringBuilder();
        foreach (CoreWebView2Cookie cookie in cookies)
        {
            if (string.IsNullOrEmpty(cookie.Name)) continue;
            if (
                cookie.Name == "kuaishou.server.web_st"
                || cookie.Name == "kuaishou.web.cp.api_st"
                || cookie.Name == "kuaishou.server.web_ph"
                || cookie.Name == "kuaishou.web.cp.api_ph"
            )
            {
                hasSession = true;
            }
            if (builder.Length > 0) builder.Append("; ");
            builder.Append(cookie.Name).Append("=").Append(cookie.Value);
        }
        if (requireSession && !hasSession) return null;
        return builder.Length > 0 ? builder.ToString() : null;
    }

    void CompleteKuaishouLogin(string cookie)
    {
        if (kuaishouCompleted) return;
        kuaishouCompleted = true;
        if (kuaishouTimer != null)
        {
            kuaishouTimer.Stop();
            kuaishouTimer.Dispose();
            kuaishouTimer = null;
        }
        if (webView != null && webView.CoreWebView2 != null)
        {
            webView.CoreWebView2.PostWebMessageAsString("kuaishou-cookie:" + cookie);
        }
        Form form = kuaishouLoginForm;
        kuaishouLoginForm = null;
        if (form != null && !form.IsDisposed)
        {
            form.Close();
        }
    }

    void MainForm_FormClosing(object sender, FormClosingEventArgs e)
    {
        if (closing)
        {
            return;
        }
        closing = true;
        try
        {
            if (node != null && !node.HasExited)
            {
                node.Kill();
                node.WaitForExit(3000);
            }
        }
        catch
        {
        }
        try
        {
            if (webView != null)
            {
                webView.Dispose();
            }
        }
        catch
        {
        }
        try
        {
            mutex.ReleaseMutex();
        }
        catch
        {
        }
    }

    static bool WaitForHealth(int port, int timeoutMs)
    {
        DateTime deadline = DateTime.UtcNow.AddMilliseconds(timeoutMs);
        using (HttpClient client = new HttpClient())
        {
            client.Timeout = TimeSpan.FromSeconds(2);
            while (DateTime.UtcNow < deadline)
            {
                try
                {
                    HttpResponseMessage response = client
                        .GetAsync("http://127.0.0.1:" + port + "/api/health")
                        .GetAwaiter()
                        .GetResult();
                    if (response.IsSuccessStatusCode)
                    {
                        return true;
                    }
                }
                catch
                {
                }
                Thread.Sleep(250);
            }
        }
        return false;
    }

    static int FindFreePort()
    {
        for (int port = 4317; port <= 4340; port++)
        {
            TcpListener listener = null;
            try
            {
                listener = new TcpListener(IPAddress.Loopback, port);
                listener.Start();
                return port;
            }
            catch
            {
            }
            finally
            {
                if (listener != null)
                {
                    try
                    {
                        listener.Stop();
                    }
                    catch
                    {
                    }
                }
            }
        }
        throw new InvalidOperationException("4317-4340 端口都被占用了");
    }
}
