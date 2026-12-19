package se.minklocka.app

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.viewinterop.AndroidView
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

/**
 * Norrskens startskärm: klockan i 3D (Three.js, inpackad i appen så att den fungerar utan nät).
 * En enda webbvy som återanvänds, så scenen inte laddas om varje gång du går tillbaka till Klocka.
 */
object Immersiv {
    private var wv: WebView? = null
    private var ready = false
    private var away = false
    private var sentDial: ImageBitmap? = null
    private val main = Handler(Looper.getMainLooper())
    var onOpen: ((String) -> Unit)? = null

    @SuppressLint("SetJavaScriptEnabled")
    fun view(ctx: Context): WebView {
        wv?.let { (it.parent as? ViewGroup)?.removeView(it); return it }
        val v = WebView(ctx.applicationContext)
        v.setBackgroundColor(0xFF03050B.toInt())
        v.settings.javaScriptEnabled = true
        v.settings.domStorageEnabled = true
        v.isVerticalScrollBarEnabled = false
        v.isHorizontalScrollBarEnabled = false
        v.overScrollMode = WebView.OVER_SCROLL_NEVER
        v.webViewClient = WebViewClient()
        v.addJavascriptInterface(Bridge(), "Hem")
        v.loadUrl("file:///android_asset/immersiv.html")
        wv = v
        return v
    }

    private class Bridge {
        @JavascriptInterface fun ready() = main.post { ready = true; sentDial = null; push(); pushDial(); pushNote(); setWorld(world) }.let { }
        @JavascriptInterface fun open(what: String) = main.post { onOpen?.invoke(what) }.let { }
        @JavascriptInterface fun away(on: Boolean) = main.post { away = on }.let { }
        @JavascriptInterface fun note(): String = WatchState.noteJson
        /** Lappen ändrad på Klocka-skärmen: skickas vidare till webbsidan, som sparar, påminner och skickar till klockan. */
        @JavascriptInterface fun noteSave(json: String?, send: Boolean) {
            val safe = try {
                val o = JSONObject(json ?: return)
                val rem = JSONArray()
                o.optJSONArray("rem")?.let { a -> for (i in 0 until minOf(a.length(), 40)) a.optJSONObject(i)?.let { r ->
                    val t = r.optString("t", ""); val at = r.optLong("at", 0)
                    if (t.isNotEmpty() && at > 0) rem.put(JSONObject().put("t", t.take(60)).put("at", at)) } }
                JSONObject().put("text", o.optString("text", "").take(800)).put("rem", rem).toString()
            } catch (_: Exception) { return }
            main.post {
                WatchState.noteJson = safe
                WatchState.webJs?.invoke("window.nativeNoteSet&&nativeNoteSet($safe,$send)")
            }
        }
    }

    private fun js(code: String) { if (ready) wv?.evaluateJavascript(code, null) }

    fun push() {
        val d = WatchState
        val o = JSONObject()
            .put("steps", d.steps).put("goal", d.stepGoal).put("pulse", d.pulse).put("batt", d.battery)
            .put("ready", d.ready).put("dialName", d.dialName)
            .put("hours", JSONArray(d.hours.let { if (it.size == 24) it else List(24) { 0 } }))
            .put("pday", JSONArray(d.pulseDay))
        js("window.MK&&MK.set($o)")
    }

    fun pushDial() {
        val img = WatchState.dial
        if (!ready || img === sentDial) return
        sentDial = img
        if (img == null) { js("window.MK&&MK.dial(null)"); return }
        Thread {
            try {
                val out = ByteArrayOutputStream()
                img.asAndroidBitmap().compress(Bitmap.CompressFormat.PNG, 100, out)
                val url = "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
                main.post { js("window.MK&&MK.dial('$url'," + JSONObject.quote(WatchState.dialName) + ")") }
            } catch (_: Exception) { }
        }.start()
    }

    private var world = "norrsken"
    fun setWorld(w: String) { world = w; js("window.MK&&MK.world&&MK.world('$w')") }

    fun pause(on: Boolean) = js("window.MK&&MK.pause($on)")

    fun pushNote() {
        val j = WatchState.noteJson
        if (j.isEmpty()) return
        try { JSONObject(j) } catch (_: Exception) { return }
        js("window.MK&&MK.note&&MK.note($j)")
    }

    /** Tillbaka-knappen: lämnar en undervy i 3D-scenen först. */
    @JvmStatic fun back(): Boolean {
        val v = wv ?: return false
        if (!away || v.parent == null) return false
        js("window.MK&&MK.back()"); away = false
        return true
    }
}

@Composable
fun ImmersiveHome(a: Acts, world: String = "norrsken") {
    val d = WatchState
    Immersiv.onOpen = { if (it == "dials") a.dials() }
    LaunchedEffect(d.steps, d.pulse, d.battery, d.stepGoal, d.hours, d.pulseDay, d.ready, d.dialName) { Immersiv.push() }
    LaunchedEffect(d.dial) { Immersiv.pushDial() }
    LaunchedEffect(world) { Immersiv.setWorld(world) }
    DisposableEffect(Unit) {
        Immersiv.pause(false)
        onDispose { Immersiv.pause(true) }
    }
    AndroidView(factory = { Immersiv.view(it) }, modifier = Modifier.fillMaxSize())
}
