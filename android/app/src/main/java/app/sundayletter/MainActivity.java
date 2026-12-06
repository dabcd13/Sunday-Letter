package app.sundayletter;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/tracker/index.html";
    private static final int OPEN = 11;
    private static final int SAVE = 12;
    private WebView web;
    private android.webkit.PermissionRequest microphone;


    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingFile;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(246, 247, 251));
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                var bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime()
                    | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });
        setContentView(web);

        var settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(false);

        var loader = new WebViewAssetLoader.Builder().addPathHandler("/tracker/", path -> {
            String type = switch (path) {
                case "index.html" -> "text/html";
                case "style.css" -> "text/css";
                case "app.js", "core.js", "imports.js", "backup.js" -> "text/javascript";
                default -> null;
            };
            if (type == null) return denied();
            try {
                return new WebResourceResponse(type, "UTF-8", getAssets().open(path));
            } catch (IOException exception) {
                return denied();
            }
        }).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!local(uri)) return "https".equals(uri.getScheme()) ? null : denied();
                var response = loader.shouldInterceptRequest(uri);
                return response == null ? denied() : response;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !local(request.getUrl());
            }

        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(android.webkit.PermissionRequest request) {
                if (!("https://" + HOST).equals(request.getOrigin().toString().replaceAll("/$", ""))
                    || !java.util.Arrays.asList(request.getResources()).contains(android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                    request.deny();
                    return;
                }
                if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    request.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } else {
                    microphone = request;
                    requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 22);
                }
            }
            @Override
            public void onPermissionRequestCanceled(android.webkit.PermissionRequest request) {
                if (microphone == request) microphone = null;
            }
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType(params.getAcceptTypes().length == 1 && !params.getAcceptTypes()[0].isEmpty() ? params.getAcceptTypes()[0] : "*/*");
                try {
                    startActivityForResult(intent, OPEN);
                } catch (ActivityNotFoundException exception) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                    report("Android could not open a file picker.");
                }
                return true;
            }
        });

        web.addJavascriptInterface(new FileBridge(), "MagazineFiles");

        web.loadUrl(HOME);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if(code == 22 && microphone != null) {
            if(results.length > 0 && results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED)
                microphone.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else microphone.deny();
            microphone = null;
        }
    }
    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority())
            && uri.getPath() != null && uri.getPath().startsWith("/tracker/");
    }

    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(),
            new ByteArrayInputStream(new byte[0]));
    }

    private void report(String message) {
        if (!isDestroyed()) android.widget.Toast.makeText(this, message, android.widget.Toast.LENGTH_SHORT).show();
    }

    public final class FileBridge {
        @JavascriptInterface
        public void printIssue() {
            runOnUiThread(() -> {
                android.print.PrintManager manager = (android.print.PrintManager)getSystemService(PRINT_SERVICE);
                manager.print("Sunday Letter", web.createPrintDocumentAdapter("Sunday Letter"), null);
            });
        }
        @JavascriptInterface
        public void save(String text) {
            if (text == null || text.length() > 60000000) return;
            String name = "Sunday-Letter.html";
            String mimeType = "text/html";
            runOnUiThread(() -> {
                if (pendingFile != null) return;
                pendingFile = text.getBytes(StandardCharsets.UTF_8);
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mimeType).putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(intent, SAVE);
                } catch (ActivityNotFoundException exception) {
                    pendingFile = null;
                    report("Android could not open a file picker.");
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == OPEN && fileCallback != null) {
            var callback = fileCallback;
            fileCallback = null;
            callback.onReceiveValue(uri == null ? null : new Uri[]{uri});
        } else if (request == SAVE) {
            byte[] content = pendingFile;
            pendingFile = null;
            if (uri == null) { report("File save canceled."); return; }
            if (content == null) { report("File data was lost. Create the file again."); return; }
            new Thread(() -> {
                String message = "File saved.";
                try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                    if (output == null) throw new IOException("File unavailable");
                    output.write(content);
                } catch (IOException | SecurityException exception) {
                    message = "Could not write the file. Try another location.";
                }
                String resultMessage = message;
                runOnUiThread(() -> report(resultMessage));
            }, "pocket-file-writer").start();
        }
    }

    @Override
    protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        web.destroy();
        super.onDestroy();
    }
}
