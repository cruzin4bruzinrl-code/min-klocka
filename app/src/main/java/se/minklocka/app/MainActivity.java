package se.minklocka.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Appens enda fönster. Det visar sidan Min klocka (urtavlor och verktyg), och låter sidan prata med klockan
 * genom tjänsten som redan håller kontakten i bakgrunden. Då räcker en app och en anslutning.
 */
public class MainActivity extends androidx.activity.ComponentActivity implements WatchService.Web {
    static final String HOME = "https://cruzin4bruzinrl-code.github.io/min-klocka/";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private WebView wv;
    private ValueCallback<Uri[]> picking;
    private volatile boolean trusted = false;   // bara vår egen sida får använda bron till klockan
    private boolean loaded = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        final int ink = Color.parseColor("#07080c");
        getWindow().setStatusBarColor(ink);
        getWindow().setNavigationBarColor(ink);
        // Skärmen hålls tänd medan appen visas, så att en överföring till klockan inte avbryts
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        wv = new WebView(this);
        wv.setBackgroundColor(ink);
        WebSettings st = wv.getSettings();
        st.setJavaScriptEnabled(true);
        // Sidan ritas klart även när den ligger dold bakom de inbyggda skärmarna, annars blir den tom när den visas
        st.setOffscreenPreRaster(true);
        st.setDomStorageEnabled(true);
        st.setMediaPlaybackRequiresUserGesture(false);
        st.setTextZoom(100);
        wv.addJavascriptInterface(new Bridge(), "MinKlockaNative");
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                trusted = url != null && url.startsWith(HOME);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                js("window.__mk&&__mk.state(" + WatchService.readyNow + ")");
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith(HOME)) return false;
                // Allt annat öppnas i den vanliga webbläsaren
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showOffline();
            }
        });
        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(Intent.createChooser(i, "Välj fil"), 9);
                } catch (Exception e) {
                    picking = null;
                    return false;
                }
                return true;
            }
        });
        // Ramen, menyn och skärmarna Klocka och Hälsa är riktig Android-kod. Sidan visas i de andra flikarna.
        se.minklocka.app.NativeUi.attach(this, wv, this::js);
        restoreCache();
        // Visar en gång vilket bygge som nu körs, så att det syns att uppdateringen gick in
        try {
            long v = getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode();
            if (prefs().getLong("visat_bygge", -1) != v) {
                prefs().edit().putLong("visat_bygge", v).apply();
                android.widget.Toast.makeText(this, "Min klocka, bygge " + v, android.widget.Toast.LENGTH_LONG).show();
            }
        } catch (Exception ignored) {
        }
        debug(getIntent());
        WatchService.web = this;
        begin();
    }

    /** Frågar om lov första gången, startar sedan tjänsten och visar sidan. */
    private void begin() {
        List<String> need = new ArrayList<>();
        for (String p : new String[]{Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_SCAN}) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
        }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            need.add(Manifest.permission.POST_NOTIFICATIONS);
        }
        if (!need.isEmpty() && !asked) {
            asked = true;
            requestPermissions(need.toArray(new String[0]), 7);
            return;
        }
        startWatch();
        askBattery(false);
        if (!loaded) {
            loaded = true;
            trusted = true;
            wv.loadUrl(HOME);
        }
    }

    private boolean asked = false;

    static boolean batteryFree(Context c) {
        android.os.PowerManager pm = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
        return pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName());
    }

    /** Ber Android en gång att inte spara batteri på Min klocka. Annars stänger telefonen kontakten med klockan i bakgrunden. */
    private void askBattery(boolean again) {
        if (batteryFree(this)) return;
        SharedPreferences p = prefs();
        if (!again && p.getBoolean("batteri_fragat", false)) return;
        p.edit().putBoolean("batteri_fragat", true).apply();
        try {
            startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
        } catch (Exception e) {
            try {
                startActivity(new Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
            } catch (Exception ignored) {
            }
        }
    }

    private void startWatch() {
        if (checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN) != PackageManager.PERMISSION_GRANTED) {
            Toast.makeText(this, "Appen behöver lov att använda Bluetooth (Enheter i närheten)", Toast.LENGTH_LONG).show();
            return;
        }
        prefs().edit().putBoolean("stoppad", false).apply();
        if (!WatchService.running) {
            try {
                startForegroundService(new Intent(this, WatchService.class));
            } catch (Exception e) {
                Toast.makeText(this, "Kunde inte starta kontakten med klockan", Toast.LENGTH_LONG).show();
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 7) begin();
        if (requestCode == 8) js("window.__mkPerms&&__mkPerms()");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != 9 || picking == null) return;
        Uri[] out = null;
        if (resultCode == RESULT_OK && data != null && data.getData() != null) out = new Uri[]{data.getData()};
        picking.onReceiveValue(out);
        picking = null;
    }

    @Override
    protected void onResume() {
        super.onResume();
        WatchService.chipNow();
        FindPhone.stop(this);   // öppnar du appen har du hittat telefonen
        WatchService.web = this;
        js("window.__mkPerms&&__mkPerms()");
        js("window.__mk&&__mk.state(" + WatchService.readyNow + ")");
        Updater.appVisible = true;
        Updater.check(this, false);
    }

    @Override
    protected void onPause() {
        Updater.appVisible = false;
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (WatchService.web == this) WatchService.web = null;
        try {
            wv.destroy();
        } catch (Exception ignored) {
        }
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        debug(i);
    }

    /** Visar det som sist var känt direkt, innan sidan hunnit ladda. */
    private void restoreCache() {
        String h = prefs().getString("cache_halsa", null);
        if (h != null) se.minklocka.app.WatchState.putHealth(h);
        int b = prefs().getInt("cache_batt", -1);
        if (b >= 0) se.minklocka.app.WatchState.putBattery(b);
        try {
            java.io.File f = new java.io.File(getFilesDir(), "urtavla.txt");
            if (f.exists()) {
                String all = new String(java.nio.file.Files.readAllBytes(f.toPath()), java.nio.charset.StandardCharsets.UTF_8);
                int i = all.indexOf('\n');
                if (i >= 0) se.minklocka.app.WatchState.putDial(all.substring(0, i), all.substring(i + 1));
            }
        } catch (Exception ignored) {
        }
    }

    /** Bara i provbyggen: stresstestet styr stil, flik och exempeldata utifrån. */
    private void debug(Intent i) {
        if (i == null || (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) == 0) return;
        String jb = i.getStringExtra("jsb64");
        if (jb != null) try { final String code = new String(android.util.Base64.decode(jb, android.util.Base64.DEFAULT), java.nio.charset.StandardCharsets.UTF_8); ui.postDelayed(() -> js(code), 500); } catch (Exception ignored) { }
        if (i.getBooleanExtra("notour", false)) { prefs().edit().putBoolean("genomgang6", true).apply(); se.minklocka.app.WatchState.INSTANCE.setTouring(false); }
        GeminiUiKt.setFxSlow(i.getFloatExtra("fxslow", 1f));
        WatchState.debug(i.getStringExtra("stil"), i.getIntExtra("tab", -1), i.getBooleanExtra("picker", false), i.getBooleanExtra("demo", false));
    }

    @Override
    public void onBackPressed() {
        // Stilväljaren stängs först
        if (WatchState.closePicker()) return;
        if (WatchState.closeGuide()) return;
        if (Immersiv.back()) return;
        // En fråga från sidan besvaras med Avbryt
        if (se.minklocka.app.AskData.back(c -> { js(c); return kotlin.Unit.INSTANCE; })) return;
        // Är ett verktyg öppet stänger tillbaka det. Annars läggs appen i bakgrunden; kontakten med klockan fortsätter.
        if (WatchState.webTab() && trusted && wv != null && wv.canGoBack()) {
            wv.goBack();
            return;
        }
        moveTaskToBack(true);
    }

    private void showOffline() {
        trusted = false;
        String html = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
                + "<body style='margin:0;background:#07080c;color:#f2f3f7;font:17px/1.5 system-ui;padding:48px 24px'>"
                + "<h1 style='font-size:26px;margin:0 0 12px'>Min klocka</h1>"
                + "<p style='color:#9aa0b4'>Sidan kunde inte hämtas. Första gången behövs internet. Musikknapparna på klockan fungerar ändå.</p>"
                + "<p><a href='" + HOME + "' style='display:block;text-align:center;padding:16px;border-radius:20px;background:#3ba0ff;color:#08090d;font-weight:700;text-decoration:none'>Försök igen</a></p></body>";
        wv.loadDataWithBaseURL("about:blank", html, "text/html", "utf-8", null);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(WatchService.PREFS, Context.MODE_PRIVATE);
    }

    private void js(final String code) {
        ui.post(() -> {
            try {
                if (trusted) wv.evaluateJavascript(code, null);
            } catch (Exception ignored) {
            }
        });
    }

    private static String quote(String s) {
        return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ").replace("\r", " ") + "'";
    }

    // ---------- från tjänsten till sidan ----------
    @Override
    public void rx(byte[] v) {
        js("window.__mk&&__mk.rx('" + Base64.encodeToString(v, Base64.NO_WRAP) + "')");
    }

    @Override
    public void state(boolean on) {
        js("window.__mk&&__mk.state(" + on + ")");
    }

    @Override
    public void line(String s) {
        js("window.__mk&&__mk.line(" + quote(s) + ")");
    }

    @Override
    public void done(int id, boolean ok) {
        js("window.__mk&&__mk.done(" + id + "," + ok + ")");
    }

    // ---------- från sidan till tjänsten ----------
    private final class Bridge {
        @JavascriptInterface
        public void openStil() {
            if (!trusted) return;
            ui.post(se.minklocka.app.WatchState::openPicker);
        }

        @JavascriptInterface
        public void putDials(String json) {
            if (!trusted || json == null) return;
            se.minklocka.app.DialData.put(json);
        }

        @JavascriptInterface
        public void putSel(String json) {
            if (!trusted || json == null) return;
            ui.post(() -> se.minklocka.app.DialData.putSel(json));
        }

        @JavascriptInterface
        public void putAsk(String json) {
            if (!trusted || json == null) return;
            ui.post(() -> se.minklocka.app.AskData.put(json));
        }

        @JavascriptInterface
        public void webOverlay(boolean on) {
            if (!trusted) return;
            ui.post(() -> se.minklocka.app.WatchState.overlay(on));
        }

        @JavascriptInterface
        public String webTokens() {
            return se.minklocka.app.WatchState.getWebTokens();
        }

        @JavascriptInterface
        public String webTheme() {
            return se.minklocka.app.WatchState.getWebTheme();
        }

        @JavascriptInterface
        public void putHealth(String json) {
            if (!trusted || json == null || json.length() > 20000) return;
            ui.post(() -> se.minklocka.app.WatchState.putHealth(json));
            prefs().edit().putString("cache_halsa", json).apply();
        }

        @JavascriptInterface
        public void putDial(String name, String png) {
            if (!trusted || png == null || png.length() > 1500000) return;
            ui.post(() -> se.minklocka.app.WatchState.putDial(name == null ? "" : name, png));
            // Sparas, så att Klocka visar urtavlan direkt nästa gång appen startar
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(getFilesDir(), "urtavla.txt"))) {
                o.write(((name == null ? "" : name) + "\n" + png).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void putNote(String json) {
            if (!trusted || json == null || json.length() > 20000) return;
            ui.post(() -> se.minklocka.app.WatchState.putNote(json));
        }

        @JavascriptInterface
        public boolean isReady() {
            return trusted && WatchService.readyNow;
        }

        @JavascriptInterface
        public void start() {
            if (!trusted) return;
            ui.post(MainActivity.this::startWatch);
        }

        @JavascriptInterface
        public void write(final int id, String b64) {
            if (!trusted) return;
            final byte[] data;
            try {
                data = Base64.decode(b64, Base64.DEFAULT);
            } catch (Exception e) {
                done(id, false);
                return;
            }
            ui.post(() -> {
                WatchService s = WatchService.instance;
                if (s == null) done(id, false);
                else s.webWrite(id, data);
            });
        }

        @JavascriptInterface
        public String getKey() {
            return trusted ? prefs().getString(WatchService.KEY, "") : "";
        }

        @JavascriptInterface
        public void setKey(String k) {
            if (!trusted || k == null) return;
            Matcher m = Pattern.compile("ba[0-9a-f]{50}").matcher(k.toLowerCase());
            if (m.find()) prefs().edit().putString(WatchService.KEY, m.group()).apply();
        }

        /** Sparar en fil i Nedladdningar, till exempel dina egna urtavlor. */
        @JavascriptInterface
        public boolean saveFile(String name, String b64) {
            if (!trusted || name == null) return false;
            try {
                byte[] data = Base64.decode(b64, Base64.DEFAULT);
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, name.replaceAll("[^A-Za-z0-9._-]", "_"));
                cv.put(MediaStore.Downloads.MIME_TYPE, name.endsWith(".json") ? "application/json" : "application/octet-stream");
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (uri == null) return false;
                try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                    if (out == null) return false;
                    out.write(data);
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Vad appen har lov till: aviseringar, sms och ljusstyrka. */
        @JavascriptInterface
        public String perms() {
            if (!trusted) return "{}";
            String flat = android.provider.Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
            boolean notif = flat != null && flat.contains(getPackageName());
            boolean sms = checkSelfPermission(Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED
                    && checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED;
            boolean contacts = checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED;
            SharedPreferences p = prefs();
            boolean overlay = android.provider.Settings.canDrawOverlays(MainActivity.this);
            return "{\"overlay\":" + overlay + ",\"notif\":" + notif + ",\"sms\":" + sms + ",\"contacts\":" + contacts + ",\"on\":" + p.getBoolean(Notifier.PREF_ON, true)
                    + ",\"bright\":" + p.getBoolean(WatchService.B_ON, false) + ",\"battery\":" + batteryFree(MainActivity.this) + "}";
        }

        @JavascriptInterface
        public void openBattery() {
            if (!trusted) return;
            ui.post(() -> askBattery(true));
        }

        @JavascriptInterface
        public void openNotifyAccess() {
            if (!trusted) return;
            ui.post(() -> {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Öppna Inställningar, Aviseringar, Åtkomst till aviseringar", Toast.LENGTH_LONG).show();
                }
            });
        }

        /** Sök ny version: kolla GitHub direkt och installera om det finns en nyare app. */
        @JavascriptInterface
        public void checkUpdate() {
            Updater.check(MainActivity.this, true);
        }

        /** Appens byggnummer, så att sidan kan visa vilken app som är installerad. */
        @JavascriptInterface
        public int appBuild() {
            try {
                return (int) getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode();
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public void openOverlay() {
            if (!trusted) return;
            ui.post(() -> {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Öppna Inställningar, Appar, Min klocka, Visa ovanpå andra appar", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void stopRing() {
            if (!trusted) return;
            ui.post(() -> FindPhone.stop(MainActivity.this));
        }

        @JavascriptInterface
        public void askSms() {
            if (!trusted) return;
            ui.post(() -> requestPermissions(new String[]{Manifest.permission.RECEIVE_SMS, Manifest.permission.SEND_SMS, Manifest.permission.READ_CONTACTS}, 8));
        }

        @JavascriptInterface
        public void setNotify(boolean on) {
            if (!trusted) return;
            prefs().edit().putBoolean(Notifier.PREF_ON, on).apply();
        }

        /** Ljusstyrka efter tid: två färdiga skrivningar (8 byte i hex) och när dagen börjar och slutar, i minuter. */
        @JavascriptInterface
        public void setBright(boolean on, String day, String night, int from, int to) {
            if (!trusted) return;
            SharedPreferences.Editor e = prefs().edit().putBoolean(WatchService.B_ON, on);
            if (day != null && day.matches("([0-9a-f]{2}){8}")) e.putString(WatchService.B_DAY, day);
            if (night != null && night.matches("([0-9a-f]{2}){8}")) e.putString(WatchService.B_NIGHT, night);
            if (from >= 0 && from < 1440) e.putInt(WatchService.B_FROM, from);
            if (to > 0 && to <= 1440) e.putInt(WatchService.B_TO, to);
            e.apply();
            WatchService.brightChanged();
        }

        /** Lappens påminnelser: [{t, at}] med tiden i millisekunder. */
        @JavascriptInterface
        public void setReminders(String json) {
            if (!trusted) return;
            Reminders.set(MainActivity.this, json);
        }

        /** Smarta inställningar (knappar, tysta timmar, viktiga personer, batteri). Bara kända nycklar. */
        @JavascriptInterface
        public void setPref(String k, String v) {
            if (!trusted || k == null || v == null || !Smart.allowedKey(k) || v.length() > 400) return;
            prefs().edit().putString("s_" + k, v).apply();
        }

        @JavascriptInterface
        public String getPrefs() {
            return trusted ? Smart.all(MainActivity.this) : "{}";
        }

        @JavascriptInterface
        public void share(final String text) {
            if (!trusted || text == null) return;
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "Dela"));
                } catch (Exception ignored) {
                }
            });
        }
    }
}
