package pl.trener.tokarka4110;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.View;
import android.util.Log;
public class Main extends Activity {
    private WebView panel;
    private void fullscreen(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        fullscreen();
        panel=new WebView(this);
        setContentView(panel);
        WebSettings s=panel.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setBlockNetworkLoads(true);
        panel.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
        });
        panel.setWebChromeClient(new WebChromeClient(){
            public boolean onConsoleMessage(ConsoleMessage m){
                if(m.messageLevel()==ConsoleMessage.MessageLevel.ERROR || getPackageName().endsWith(".test"))
                    Log.i("TrenerTest",m.sourceId()+" "+m.lineNumber()+" "+m.message());
                return true;
            }
        });
        panel.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)fullscreen();}
    @Override public void onBackPressed(){panel.evaluateJavascript("act(lesson?'exitLesson':'back')",null);}
}
