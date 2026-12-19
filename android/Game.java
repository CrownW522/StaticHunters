package game.statichunters.mobile;

import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.*;

public final class Game extends Activity {
    private WebView web;
    private static final String ROOT="https://appassets.androidplatform.net/";
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean focused){
        super.onWindowFocusChanged(focused);
        if(focused) immersive();
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        immersive();
        FrameLayout frame=new FrameLayout(this);
        frame.setBackgroundColor(0xff090a1f);
        web=new WebView(this);
        frame.addView(web);
        if(android.os.Build.VERSION.SDK_INT>=28){
            frame.setOnApplyWindowInsetsListener((v,insets)->{
                DisplayCutout c=insets.getDisplayCutout();
                if(c!=null)v.setPadding(c.getSafeInsetLeft(),c.getSafeInsetTop(),c.getSafeInsetRight(),c.getSafeInsetBottom());
                return insets;
            });
        }
        setContentView(frame);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setBackgroundColor(0xff090a1f);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String url=r.getUrl().toString();
                if(url.startsWith(ROOT)&&!url.contains("..")){
                    String path=r.getUrl().getPath().substring(1);
                    String ext=MimeTypeMap.getFileExtensionFromUrl(url);
                    String mime=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    if(ext.equals("js"))mime="application/javascript";
                    if(ext.equals("woff2"))mime="font/woff2";
                    try{
                        return new WebResourceResponse(mime,null,getAssets().open(path));
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);
            }
        });
        web.loadUrl(ROOT+"index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.mobileBack && mobileBack()",result->{
            if(!"true".equals(result))moveTaskToBack(true);
        });
    }
    @Override protected void onPause(){
        web.evaluateJavascript("window.mobileSleep && mobileSleep()",null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();
        web.onResume();
    }
    @Override protected void onDestroy(){
        web.destroy();
        super.onDestroy();
    }
}
