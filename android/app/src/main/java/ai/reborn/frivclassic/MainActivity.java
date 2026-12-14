package ai.reborn.frivclassic;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String APP_HOST = "http://www.friv.com";
    private static final String REMOTE = "https://www.friv.com";
    private WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Android 9+: ocupa também a área do recorte (notch). A partir do Android 15 a
        // renderização edge-to-edge é obrigatória, então o app é montado já desse jeito.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            getWindow().getAttributes().layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#2a0049"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String method = request.getMethod();
                // GET e HEAD: o player verifica o arquivo com HEAD antes de carregar o SWF,
                // então o HEAD também precisa sair dos assets (e não da rede).
                if (request.isForMainFrame() || "GET".equals(method) || "HEAD".equals(method)) {
                    WebResourceResponse r = serve(request.getUrl().getPath());
                    if (r != null) return r;
                }
                return null;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                android.util.Log.d("FrivClassic", m.message());
                return true;
            }
        });

        setContentView(web);
        registerBackCallback();
        web.loadUrl(APP_HOST + "/index.html");
    }

    private String mime(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html") || p.endsWith(".htm")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".swf")) return "application/x-shockwave-flash";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".otf")) return "font/otf";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".m4a")) return "audio/mp4";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".webm")) return "video/webm";
        if (p.endsWith(".xml") || p.endsWith(".plist") || p.endsWith(".fnt") || p.endsWith(".atlas"))
            return "text/plain";
        return "application/octet-stream";
    }

    private WebResourceResponse serve(String rawPath) {
        if (rawPath == null) return null;
        String path = rawPath.startsWith("/") ? rawPath.substring(1) : rawPath;
        if (path.isEmpty()) path = "index.html";
        if (path.contains("..")) return null;

        try {
            InputStream asset = open(path);
            if (asset != null) return response(path, asset);
        } catch (IOException ignored) { }

        if (path.startsWith("games/")) {
            File cached = new File(getCacheDir(), path);
            if (cached.exists() && cached.length() > 0) {
                try { return response(path, new java.io.FileInputStream(cached)); } catch (IOException ignored) { }
            }
            byte[] data = download(REMOTE + "/z/" + path);
            if (data != null && data.length > 0) {
                try {
                    File parent = cached.getParentFile();
                    if (parent != null) parent.mkdirs();
                    FileOutputStream out = new FileOutputStream(cached);
                    out.write(data);
                    out.close();
                } catch (IOException ignored) { }
                return response(path, new ByteArrayInputStream(data));
            }
        }
        return null;
    }

    private InputStream open(String path) throws IOException {
        AssetManager am = getAssets();
        String[] candidates = { "web/" + path, "web/" + path + "/index.html" };
        for (String c : candidates) {
            try { return am.open(c); } catch (IOException ignored) { }
        }
        return null;
    }

    private WebResourceResponse response(String path, InputStream stream) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        // Código e dados sempre revalidam: uma atualização do app nunca fica presa
        // no cache HTTP do WebView. Jogos e mídia podem ficar em cache.
        String p = path.toLowerCase();
        boolean revalidate = p.endsWith(".html") || p.endsWith(".htm") || p.endsWith(".js")
                || p.endsWith(".json") || p.endsWith(".webmanifest") || p.endsWith(".css");
        headers.put("Cache-Control", revalidate ? "no-cache" : "public, max-age=86400");
        WebResourceResponse r = new WebResourceResponse(mime(path), "UTF-8", stream);
        r.setResponseHeaders(headers);
        return r;
    }

    private byte[] download(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) FrivClassicReborn/1.0");
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            if (c.getResponseCode() != 200) return null;
            InputStream in = c.getInputStream();
            java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
            byte[] tmp = new byte[8192];
            int n;
            while ((n = in.read(tmp)) > 0) buf.write(tmp, 0, n);
            in.close();
            return buf.toByteArray();
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    @Override
    public void onBackPressed() {
        handleBack();
    }

    /* Voltar: no Android 13+ (API 33) o botão/gesto passa pelo OnBackInvokedDispatcher.
       Com targetSdk 35+ o atributo enableOnBackInvokedCallback é ignorado e
       onBackPressed() deixa de ser chamado, então o callback precisa ser registrado. */
    private void registerBackCallback() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    this::handleBack);
        }
    }

    private void handleBack() {
        web.evaluateJavascript("(window.fcrBack && window.fcrBack()) ? '1' : '0'", value -> {
            if (value != null && value.contains("1")) return;
            finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        hideSystemUi();
    }

    private void hideSystemUi() {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController c = window.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
            return;
        }
        window.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN);
    }
}
