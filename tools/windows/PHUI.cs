// Mở PHỦI thành một cửa sổ riêng trên Windows. Game nằm sẵn trong file exe; cửa sổ mượn Edge hoặc Chrome có trong máy.
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("PHUI")]
[assembly: AssemblyProduct("PHUI")]
[assembly: AssemblyDescription("Game bóng đá đường phố 3D")]
[assembly: AssemblyVersion("2.0.0.0")]

static class Program {
  static string Find(string exe, string sub) {
    foreach (var root in new[] { Registry.CurrentUser, Registry.LocalMachine })
      try {
        using (var k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe)) {
          var p = k == null ? null : k.GetValue("") as string;
          if (p != null && File.Exists(p = p.Trim('"'))) return p;
        }
      } catch { }
    foreach (var v in new[] { "ProgramFiles(x86)", "ProgramFiles", "ProgramW6432", "LocalAppData" }) {
      var d = Environment.GetEnvironmentVariable(v);
      if (!string.IsNullOrEmpty(d) && File.Exists(d = Path.Combine(d, sub, exe))) return d;
    }
    return null;
  }

  [STAThread]
  static void Main() {
    try {
      var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PHUI");
      Directory.CreateDirectory(dir);
      var html = Path.Combine(dir, "PHUI.html");
      using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("PHUI.html"))
      using (var f = File.Create(html)) s.CopyTo(f);
      var browser = Find("msedge.exe", @"Microsoft\Edge\Application") ?? Find("chrome.exe", @"Google\Chrome\Application");
      if (browser == null) { Process.Start(html); return; } // không có Edge hay Chrome: mở bằng trình duyệt mặc định
      // hồ sơ riêng để không đụng tới trình duyệt người chơi đang dùng
      Process.Start(new ProcessStartInfo(browser, "--app=\"" + new Uri(html).AbsoluteUri + "\" --user-data-dir=\"" + Path.Combine(dir, "data") + "\" --start-maximized --no-first-run --no-default-browser-check") { UseShellExecute = false });
    } catch (Exception e) {
      MessageBox.Show("Không mở được game. Bạn bấm đúp file PHUI.html đi kèm để chơi nhé.\n\n" + e.Message, "PHUI");
    }
  }
}
