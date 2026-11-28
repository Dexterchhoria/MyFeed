package com.myfeed.reader;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
import android.content.SharedPreferences;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity {
 private WebView web;
 private static final String ASSET_HOST="appassets.androidplatform.net";
 private static final String APP_HOST="myfeed-iota.vercel.app";
 private static final String APP_URL="https://"+APP_HOST+"/";
 private SharedPreferences prefs;
 private boolean collectingLegacy=false;
 private final String exportState="(()=>{const o={};for(const k of ['mf-section','mf-region','mf-preferences','mf-saved','mf-votes']){try{const v=localStorage.getItem(k);if(v!==null)o[k]=v;}catch(e){}}return JSON.stringify(o)})()";
 @Override public void onCreate(Bundle state){
  super.onCreate(state);if(android.os.Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,()->handleBack());prefs=getSharedPreferences("myfeed",MODE_PRIVATE);
  getWindow().setStatusBarColor(0xff101113);getWindow().setNavigationBarColor(0xff101113);
  FrameLayout frame=new FrameLayout(this);web=new WebView(this);frame.addView(web,new FrameLayout.LayoutParams(-1,-1));setContentView(frame);web.setBackgroundColor(0xff101113);
  frame.setOnApplyWindowInsetsListener((view,insets)->{view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(false);
  CookieManager.getInstance().setAcceptCookie(true);web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
    Uri uri=request.getUrl();String host=uri.getHost();
    if("https".equals(uri.getScheme())&&(APP_HOST.equals(host)||ASSET_HOST.equals(host)))return false;
    if("https".equals(uri.getScheme())||"http".equals(uri.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(Exception ignored){}}return true;
   }
   @Override public void onPageFinished(WebView view,String url){
    String host=Uri.parse(url).getHost();
    if(collectingLegacy&&ASSET_HOST.equals(host)){
     collectingLegacy=false;
     web.evaluateJavascript(exportState,result->{try{String raw=new JSONArray("["+result+"]").getString(0);new JSONObject(raw);prefs.edit().putString("legacyState",raw).apply();}catch(Exception ignored){}prefs.edit().putBoolean("legacyCollected",true).apply();loadLatestApp();});return;
    }
    if(ASSET_HOST.equals(host)&&prefs.contains("latestState")){String raw=prefs.getString("latestState","{}");web.evaluateJavascript("(()=>{const o="+raw+";let changed=false;for(const k of ['mf-section','mf-region','mf-preferences','mf-saved','mf-votes']){if(typeof o[k]==='string'&&localStorage.getItem(k)!==o[k]){localStorage.setItem(k,o[k]);changed=true}}return changed})()",result->{if("true".equals(result))web.reload();});}
    if(APP_HOST.equals(host)){
     if(!prefs.getBoolean("legacyImported",false)){
      String raw=prefs.getString("legacyState","{}");
      web.evaluateJavascript("(()=>{const o="+raw+";let changed=false;for(const k of ['mf-section','mf-region','mf-preferences','mf-saved','mf-votes']){if(typeof o[k]==='string'&&localStorage.getItem(k)===null){localStorage.setItem(k,o[k]);changed=true}}return changed})()",result->{prefs.edit().putBoolean("legacyImported",true).remove("legacyState").apply();if("true".equals(result))web.reload();});
     }
     web.evaluateJavascript(exportState,result->{try{String raw=new JSONArray("["+result+"]").getString(0);new JSONObject(raw);prefs.edit().putString("latestState",raw).apply();}catch(Exception ignored){}});
     CookieManager.getInstance().flush();
    }
   }
   @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){if(request.isForMainFrame()&&APP_HOST.equals(request.getUrl().getHost()))openOffline();}
   @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response){if(request.isForMainFrame()&&APP_HOST.equals(request.getUrl().getHost())&&response.getStatusCode()>=500)openOffline();}
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    if(!ASSET_HOST.equals(request.getUrl().getHost()))return null;
    String path=request.getUrl().getPath();if(path==null||path.equals("/"))path="/index.html";
    if(path.contains(".."))return response(403,"Forbidden","text/plain","Invalid path");
    if(path.startsWith("/api/"))return response(503,"Service Unavailable","application/json","{\"error\":\"Offline. Reconnect to use live news and AI.\"}");
    try{String mime=path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":path.endsWith(".json")?"application/json":path.endsWith(".woff2")?"font/woff2":path.endsWith(".png")?"image/png":"text/html";return new WebResourceResponse(mime,"UTF-8",getAssets().open("www"+path));}catch(Exception error){return response(404,"Not Found","text/plain","Not found");}
   }
  });
  if(!prefs.getBoolean("legacyCollected",false)){collectingLegacy=true;web.loadUrl("https://"+ASSET_HOST+"/");}else if(state==null||web.restoreState(state)==null)loadLatestApp();
 }
 private void loadLatestApp(){web.loadUrl(APP_URL+"?android=1.3&launch="+System.currentTimeMillis());}
 @Override protected void onResume(){super.onResume();if(web!=null&&web.getUrl()!=null&&APP_HOST.equals(Uri.parse(web.getUrl()).getHost()))web.evaluateJavascript("(()=>{try{fetch('/version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{const m=document.querySelector('meta[name=myfeed-build]');if(v&&typeof v.version==='string'&&(!m||m.content!==v.version))location.replace('/?android=1.3&update='+Date.now())}).catch(()=>{})}catch(e){}})()",null);}
 private void openOffline(){web.post(()->web.loadUrl("https://"+ASSET_HOST+"/"));}
 private WebResourceResponse response(int code,String reason,String mime,String text){return new WebResourceResponse(mime,"UTF-8",code,reason,java.util.Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)));}
 @Override protected void onPause(){if(web!=null&&web.getUrl()!=null&&APP_HOST.equals(Uri.parse(web.getUrl()).getHost()))web.evaluateJavascript(exportState,result->{try{String raw=new JSONArray("["+result+"]").getString(0);new JSONObject(raw);prefs.edit().putString("latestState",raw).apply();}catch(Exception ignored){}});super.onPause();}
 @Override protected void onSaveInstanceState(Bundle state){super.onSaveInstanceState(state);web.saveState(state);}
 @Override public void onBackPressed(){handleBack();}
 private void handleBack(){web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}return false})()",closed->{if(!"true".equals(closed)){if(web.canGoBack())web.goBack();else finish();}});}
 @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
