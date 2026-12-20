package ir.hmz.remote;
import android.app.Activity;
import android.content.Intent;
import android.hardware.ConsumerIrManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.InputStream;

/** Only the local, CSP restricted UI is loaded. No network permissions. */
public final class MainActivity extends Activity implements Runnable {
    private WebView page;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff0a0d11);
        getWindow().setNavigationBarColor(0xff0a0d11);
        page = new WebView(this);
        page.setBackgroundColor(0xff0a0d11);
        WebSettings options=page.getSettings();
        options.setAllowFileAccess(false);
        options.setAllowContentAccess(false);
        options.setBlockNetworkLoads(true);
        options.setDomStorageEnabled(true);
        options.setJavaScriptEnabled(true);
        page.addJavascriptInterface(this,"Handset");
        setContentView(page);
        page.loadUrl("file:///android_asset/index.html");
    }
    @JavascriptInterface public boolean ready() {
        try {
            ConsumerIrManager ir=(ConsumerIrManager)getSystemService("consumer_ir");
            return ir!=null && ir.hasIrEmitter();
        } catch(Exception e) {return false;}
    }
    @JavascriptInterface public boolean send(int hz,String csv) {
        try {
            if(hz<20000 || hz>60000 || csv.length()>16000) return false;
            String[] words=csv.split(",");
            if(words.length<3 || words.length>1500) return false;
            int[] p=new int[words.length];
            int sum=0;
            for(int i=0;i<words.length;i++){
                int t=Integer.parseInt(words[i]);
                if(t<1||t>1000000) return false;
                sum+=t;
                if(sum>1700000) return false;
                p[i]=t;
            }
            ConsumerIrManager ir=(ConsumerIrManager)getSystemService("consumer_ir");
            if(ir==null || !ir.hasIrEmitter())return false;
            ir.transmit(hz,p);
            return true;
        }catch(Exception e){return false;}
    }
    // Returns the actual music stream volume percentage. Zero key queries only.
    @JavascriptInterface public int audio(int key){
        try {
            AudioManager audio=(AudioManager)getSystemService("audio");
            if(key==1 || key==-1 || key==101) audio.adjustStreamVolume(3,key,0);
            else if(key==85 || key==87 || key==88 || key==86){
                audio.dispatchMediaKeyEvent(new KeyEvent(0,key));
                audio.dispatchMediaKeyEvent(new KeyEvent(1,key));
            }
            return 100*audio.getStreamVolume(3)/audio.getStreamMaxVolume(3);
        }catch(Exception e){return -1;}
    }
    // Keep external pages outside the WebView that has access to Handset.
    @JavascriptInterface public boolean openProfile(int profile) {
        final String url;
        if (profile == 1) url = "https://github.com/IAMHamidrrezaa";
        else if (profile == 2) url = "https://t.me/hmz_ir";
        else return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            return true;
        } catch (RuntimeException unavailable) {
            return false;
        }
    }
    @JavascriptInterface public void pickFile(){runOnUiThread(this);}
    @Override public void run(){
        try{
            Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("*/*");
            startActivityForResult(i,71);
        }catch(Exception e){page.evaluateJavascript("importContent(null)",null);}
    }
    private InputStream picked;
    @Override public void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=71||result!=-1||data==null)return;
        try{
            closeFile();
            if(!"content".equals(data.getData().getScheme()))throw new IllegalArgumentException();
            picked=getContentResolver().openInputStream(data.getData());
            page.evaluateJavascript("importPicked()",null);
        }catch(Exception e){page.evaluateJavascript("importContent(null)",null);}
    }
    @JavascriptInterface public String readBlock(){
        try{
            byte[] buf=new byte[98304];
            int n=picked.read(buf);
            if(n<=0) return "";
            return android.util.Base64.encodeToString(buf,0,n,android.util.Base64.NO_WRAP);
        }catch(Exception e){return "!";}
    }
    @JavascriptInterface public void closeFile(){
        try{if(picked!=null)picked.close();}catch(Exception ignored){}
        picked=null;
    }
    @Override public void onDestroy(){closeFile();super.onDestroy();}
    @Override public void onBackPressed(){page.evaluateJavascript("backApp()",null);}
    @JavascriptInterface public void closeApp(){moveTaskToBack(true);}
}
