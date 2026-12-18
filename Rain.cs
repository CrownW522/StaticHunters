using System;
using System.Drawing;
using System.Windows.Forms;
using System.IO;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
[assembly: System.Reflection.AssemblyTitle("Static Hunters · 信标猎手")]
[assembly: System.Reflection.AssemblyProduct("Static Hunters")]
class Rain : Form {
 WebView2 view = new WebView2();
 FormWindowState previous;
 [STAThread] static void Main(){
 Application.EnableVisualStyles();
 Application.Run(new Rain());
 }
 Rain(){
 Text="Static Hunters · 信标猎手";
 Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 BackColor=Color.FromArgb(8,9,24);
 ClientSize=new Size(1280,820);
 MinimumSize=new Size(960,690);
 StartPosition=FormStartPosition.CenterScreen;
 WindowState=FormWindowState.Maximized;
 view.Dock=DockStyle.Fill;
 view.DefaultBackgroundColor=BackColor;
 Controls.Add(view);
 Shown+=LoadGame;
 }
 async void LoadGame(object sender, EventArgs e){
 try{
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"RainOff"));
 await view.EnsureCoreWebView2Async(env);
 var core=view.CoreWebView2;
 core.Settings.AreDefaultContextMenusEnabled=false;
 core.Settings.AreBrowserAcceleratorKeysEnabled=false;
 core.WebMessageReceived+=(s,m)=>{
 if(!m.Source.StartsWith("https://rainoff.local/"))return;
 var message=m.TryGetWebMessageAsString();
 if(message=="exit"){Close();return;}
 if(message!="fullscreen")return;
 if(FormBorderStyle==FormBorderStyle.None){
 WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;WindowState=previous;
 }else{
 previous=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;
 }
 };
 core.SetVirtualHostNameToFolderMapping("rainoff.local",AppDomain.CurrentDomain.BaseDirectory,CoreWebView2HostResourceAccessKind.DenyCors);
 core.Navigate("https://rainoff.local/index.html");
 view.Focus();
 }catch(Exception err){MessageBox.Show(err.Message,"WebView2");Close();}
 }
}
