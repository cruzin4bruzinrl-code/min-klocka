package se.minklocka.app

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.composed
import kotlinx.coroutines.launch
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/*
 * Gemini-stilen, helt ombyggd: Material 3 Expressive-former (knappar som byter form när man trycker,
 * vågiga förloppsstaplar, "kakform"), Gemini-rörelser (skimrande text, sken som glider runt kanterna,
 * kort som glider in ett i taget) och Tripo-prickar: klockan byggs upp i 3D av svävande prickar
 * medan man väntar på sitt verk.
 */

private val W = WatchState
private fun gNr(v: Int) = if (v < 0) "–" else fmt(v)
private fun gStepF() = if (W.steps >= 0) (W.steps / W.stepGoal.toFloat()).coerceIn(0f, 1f) else 0f
private fun gPulseF() = if (W.pulse > 0) ((W.pulse - 40) / 140f).coerceIn(0f, 1f) else 0f
private fun gBattF() = if (W.battery >= 0) W.battery / 100f else 0f
private fun gLo() = W.pulseDay.filter { it > 0 }.minOrNull() ?: -1
private fun gHi() = W.pulseDay.maxOrNull() ?: -1

// ---------------------------------------------------------------------
// Rörelser
// ---------------------------------------------------------------------

/** Tid i sekunder som räknas upp varje bildruta, för rörelser som går hela tiden. */
@Composable
fun gemTime(): Float {
    var t by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { val s = withFrameNanos { it }; while (true) withFrameNanos { t = (it - s) / 1e9f } }
    return t
}

/** Glider in och tonar fram, en stund efter de föregående (index styr väntan). */
fun Modifier.gemEnter(index: Int): Modifier = composed {
    val a = remember { Animatable(0f) }
    LaunchedEffect(Unit) { delay(60L * index); a.animateTo(1f, spring(dampingRatio = .75f, stiffness = 260f)) }
    this.graphicsLayer { alpha = a.value.coerceIn(0f, 1f); translationY = (1f - a.value) * 60f; scaleX = .94f + .06f * a.value; scaleY = .94f + .06f * a.value }
}

/** Ett sken i blått, lila och rosa som glider runt kanten (som när Gemini lyssnar). */
fun Modifier.gemGlow(radius: Dp, on: Boolean = true, width: Dp = 2.dp): Modifier = composed {
    if (!on) return@composed this
    val ang by rememberInfiniteTransition(label = "sken").animateFloat(0f, 360f, infiniteRepeatable(tween(4200, easing = LinearEasing)), label = "v")
    val d = LocalDensity.current
    this.drawWithContent {
        drawContent()
        val r = with(d) { radius.toPx() }; val sw = with(d) { width.toPx() }
        val sh = android.graphics.SweepGradient(size.width / 2, size.height / 2,
            intArrayOf(G1.toArgb(), G2.toArgb(), G3.toArgb(), 0x00D96570, 0x004285F4, G1.toArgb()), floatArrayOf(0f, .16f, .32f, .5f, .9f, 1f))
        val mx = android.graphics.Matrix(); mx.setRotate(ang, size.width / 2, size.height / 2); sh.setLocalMatrix(mx)
        val br = ShaderBrush(sh)
        drawRoundRect(br, Offset(sw / 2, sw / 2), Size(size.width - sw, size.height - sw), CornerRadius(r), style = Stroke(sw))
        drawRoundRect(br, Offset(sw / 2, sw / 2), Size(size.width - sw, size.height - sw), CornerRadius(r), alpha = .22f, style = Stroke(sw * 4))
    }
}

/** Text som skimrar i Gemini-färgerna. */
@Composable
fun ShimmerText(text: String, size: TextUnit, weight: FontWeight = FontWeight.Medium, m: Modifier = Modifier, align: TextAlign = TextAlign.Start, lines: Int = 3) {
    val x by rememberInfiniteTransition(label = "skimmer").animateFloat(-400f, 1200f, infiniteRepeatable(tween(2600, easing = LinearEasing)), label = "x")
    val br = Brush.linearGradient(listOf(G_TXT, G_BLUE, Color(0xFFD7AEFB), G_PINK, G_TXT), start = Offset(x, 0f), end = Offset(x + 500f, 80f))
    androidx.compose.material3.Text(text, m, style = TextStyle(brush = br, fontSize = size, fontWeight = weight, lineHeight = size * 1.3f), textAlign = align, maxLines = lines, overflow = TextOverflow.Ellipsis)
}

@Composable
private fun T(text: String, c: Color = G_TXT, size: TextUnit = 14.sp, w: FontWeight = FontWeight.Normal, m: Modifier = Modifier, align: TextAlign? = null, lines: Int = 1) =
    androidx.compose.material3.Text(text, m, color = c, fontSize = size, fontWeight = w, textAlign = align, maxLines = lines, overflow = TextOverflow.Ellipsis)

/** Knapp som byter form när man trycker: rund pille blir en mjuk fyrkant och studsar tillbaka. */
@Composable
fun ExprButton(text: String, m: Modifier = Modifier, grad: Boolean = false, icon: Int = -1, tall: Dp = 52.dp, click: () -> Unit) {
    val src = remember { MutableInteractionSource() }; val pressed by src.collectIsPressedAsState()
    val r by animateDpAsState(if (pressed) 14.dp else tall / 2, spring(dampingRatio = .45f, stiffness = 600f), label = "form")
    val sc by animateFloatAsState(if (pressed) .96f else 1f, spring(dampingRatio = .45f, stiffness = 600f), label = "skala")
    val shape = RoundedCornerShape(r)
    Row(m.graphicsLayer { scaleX = sc; scaleY = sc }.height(tall).clip(shape).then(if (grad) Modifier.background(G_GRAD) else Modifier.background(G_CARD2))
        .clickable(src, null, role = Role.Button, onClick = click).padding(horizontal = 18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
        if (icon >= 0) { DockIconPub(icon, if (grad) Color.White else G_TXT, Modifier); Spacer(Modifier.width(8.dp)) }
        T(text, if (grad) Color.White else G_TXT, 15.sp, FontWeight.SemiBold)
    }
}

/** Vågig förloppsstapel (Material 3 Expressive). Vågen rör sig långsamt. */
@Composable
fun WavyBar(f: Float, m: Modifier, brush: Brush = G_GRAD, thick: Dp = 6.dp) {
    val a = remember { Animatable(0f) }
    LaunchedEffect(f) { a.animateTo(f, spring(dampingRatio = .8f, stiffness = 120f)) }
    val ph by rememberInfiniteTransition(label = "våg").animateFloat(0f, (2 * PI).toFloat(), infiniteRepeatable(tween(1600, easing = LinearEasing)), label = "fas")
    Canvas(m.height(thick * 3)) {
        val sw = thick.toPx(); val mid = size.height / 2; val end = size.width * a.value.coerceIn(0f, 1f)
        drawLine(Color.White.copy(alpha = .10f), Offset(end + sw * 1.5f, mid), Offset(size.width, mid), sw, StrokeCap.Round)
        if (end > sw) {
            val p = Path(); var x = 0f; p.moveTo(0f, mid)
            val wl = sw * 5f; val amp = sw * .55f
            while (x <= end) { p.lineTo(x, mid + sin(x / wl * 2 * PI.toFloat() + ph) * amp); x += 2f }
            drawPath(p, brush, style = Stroke(sw, cap = StrokeCap.Round))
        }
    }
}

/** Kakform (Material 3 Expressive): en rund form med mjuka bucklor som andas. */
private fun cookie(c: Offset, r: Float, n: Int, amp: Float): Path {
    val p = Path()
    for (i in 0..180) { val t = i / 180f * 2 * PI.toFloat(); val rr = r * (1f + amp * cos(n * t)); val x = c.x + cos(t) * rr; val y = c.y + sin(t) * rr; if (i == 0) p.moveTo(x, y) else p.lineTo(x, y) }
    p.close(); return p
}

// ---------------------------------------------------------------------
// Tripo-prickar: klockan byggs upp i 3D av prickar
// ---------------------------------------------------------------------

private class Pt(val tx: Float, val ty: Float, val tz: Float, val sx: Float, val sy: Float, val sz: Float, val d: Float, val ph: Float)

private val CLOUD: List<Pt> by lazy {
    val r = java.util.Random(7); val out = ArrayList<Pt>()
    fun add(x: Float, y: Float, z: Float) {
        // startar i ett moln runt omkring
        var u: Float; var v: Float; var w: Float
        do { u = r.nextFloat() * 2 - 1; v = r.nextFloat() * 2 - 1; w = r.nextFloat() * 2 - 1 } while (u * u + v * v + w * w > 1f)
        out.add(Pt(x, y, z, u * 1.7f, v * 1.7f, w * 1.7f, r.nextFloat() * .45f, r.nextFloat() * 6.28f))
    }
    val hw = .5f; val hh = .6f; val rad = .16f
    fun inside(x: Float, y: Float): Boolean { val dx = maxOf(abs(x) - (hw - rad), 0f); val dy = maxOf(abs(y) - (hh - rad), 0f); return dx * dx + dy * dy <= rad * rad }
    // skärmen (framsidan)
    var y = -hh; while (y <= hh) { var x = -hw; while (x <= hw) { if (inside(x, y)) add(x, y, .11f); x += .055f }; y += .055f }
    // kanten runt höljet, fram och bak
    for (i in 0 until 150) { val t = i / 150f * 2 * PI.toFloat(); var x = cos(t) * hw * 1.4f; var yy = sin(t) * hh * 1.4f
        x = x.coerceIn(-hw, hw); yy = yy.coerceIn(-hh, hh); val s = if (inside(x, yy)) 1f else .97f
        add(x * s, yy * s, -.11f); add(x * s, yy * s, 0f) }
    // armbanden upp och ner, böjda bakåt
    for (k in 0 until 2) { val sg = if (k == 0) -1f else 1f
        var t = 0f; while (t <= 1f) { var x = -.31f; while (x <= .31f) { add(x, sg * (hh + t * .55f), -.05f - t * t * .45f); x += .07f }; t += .09f } }
    // kronan
    for (i in 0 until 14) { val t = i / 14f * 2 * PI.toFloat(); add(hw + .05f, -.12f + cos(t) * .07f, sin(t) * .07f) }
    out
}

/**
 * Prickmoln som bygger upp klockan. progress 0..1 när man vet hur långt det kommit,
 * null när man bara väntar (då byggs den upp av sig själv och andas).
 */
@Composable
fun TripoCloud(progress: Float?, m: Modifier) {
    val t = gemTime()
    val shown = remember { Animatable(0f) }
    LaunchedEffect(progress) { if (progress != null) shown.animateTo(progress.coerceIn(0f, 1f), tween(500, easing = FastOutSlowInEasing)) }
    val p = progress?.let { shown.value } ?: ((t / 7f).coerceAtMost(.92f) + sin(t * 1.3f) * .04f)
    val pts = CLOUD
    Canvas(m.semantics { contentDescription = "Klockan byggs upp av prickar" }) {
        val cx = size.width / 2; val cy = size.height / 2; val sc = minOf(size.width, size.height) * .42f
        val yaw = sin(t * .55f) * .7f; val pitch = .28f + sin(t * .37f) * .08f
        val cyw = cos(yaw); val syw = sin(yaw); val cp = cos(pitch); val spt = sin(pitch)
        // mjukt sken bakom
        drawCircle(Brush.radialGradient(listOf(G2.copy(alpha = .30f * p + .08f), Color.Transparent), Offset(cx, cy), sc * 1.5f), sc * 1.5f, Offset(cx, cy))
        for (q in pts) {
            var e = ((p - q.d) / .55f).coerceIn(0f, 1f); e = e * e * (3 - 2 * e)
            val drift = (1f - e) * .06f + .008f
            val x = q.sx + (q.tx - q.sx) * e + sin(t * 1.7f + q.ph) * drift
            val y = q.sy + (q.ty - q.sy) * e + cos(t * 1.3f + q.ph) * drift
            val z = q.sz + (q.tz - q.sz) * e
            val x1 = x * cyw + z * syw; val z1 = -x * syw + z * cyw
            val y2 = y * cp - z1 * spt; val z2 = y * spt + z1 * cp
            val f = 3.2f / (3.2f + z2)
            val px = cx + x1 * sc * f; val py = cy + y2 * sc * f
            val k = ((q.ty + .9f) / 1.8f).coerceIn(0f, 1f)
            val col = if (k < .5f) lerp(G1, G2, k * 2) else lerp(G2, G3, (k - .5f) * 2)
            val near = ((1.2f - z2) / 2.4f).coerceIn(.25f, 1f)
            val rad = (1.1f + 1.6f * near) * density * (.7f + .3f * e)
            drawCircle(col.copy(alpha = (.35f + .65f * near) * (.4f + .6f * e)), rad * 2.2f, Offset(px, py), alpha = .18f)
            drawCircle(col.copy(alpha = (.45f + .55f * near)), rad, Offset(px, py))
        }
    }
}

// ---------------------------------------------------------------------
// Klocka
// ---------------------------------------------------------------------

@Composable
private fun greetG(): String { val h = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY); return when (h) { in 5..9 -> "God morgon"; in 10..17 -> "Hej"; in 18..22 -> "God kväll"; else -> "God natt" } }

@Composable
fun ColumnScope.GxHome(a: Acts) {
    val t = gemTime()
    // rubrik i One UI-stil
    Row(Modifier.fillMaxWidth().padding(top = 4.dp).gemEnter(0), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            T(greetG(), G_DIM, 15.sp)
            ShimmerText("Min klocka", 36.sp, FontWeight.Medium, lines = 1)
        }
        Box(Modifier.size(48.dp).clip(CircleShape).background(G_CARD).clickable(role = Role.Button, onClickLabel = "Byt stil", onClick = a.stil), contentAlignment = Alignment.Center) {
            Canvas(Modifier.size(24.dp)) { val w = size.width; val k = 1f + .08f * sin(t * 2f)
                val p = Path().apply { moveTo(w / 2, w / 2 - w / 2 * k); quadraticBezierTo(w / 2, w / 2, w / 2 + w / 2 * k, w / 2); quadraticBezierTo(w / 2, w / 2, w / 2, w / 2 + w / 2 * k); quadraticBezierTo(w / 2, w / 2, w / 2 - w / 2 * k, w / 2); quadraticBezierTo(w / 2, w / 2, w / 2, w / 2 - w / 2 * k); close() }
                drawPath(p, G_GRAD) }
        }
    }
    // status
    Row(Modifier.padding(top = 6.dp).gemEnter(1).clip(CircleShape).background(G_CARD).padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        if (W.ready) { val pl = .6f + .4f * sin(t * 3f); Box(Modifier.size(8.dp).graphicsLayer { scaleX = pl; scaleY = pl }.clip(CircleShape).background(G_GREEN)); Spacer(Modifier.width(8.dp)); T("Ansluten till klockan", G_TXT, 13.sp) }
        else { T("Söker klockan", G_TXT, 13.sp); Spacer(Modifier.width(10.dp)); GmDots(dot = 6.dp) }
    }
    Spacer(Modifier.height(10.dp))
    // klockan i mitten med sken som glider runt
    Box(Modifier.weight(1f).fillMaxWidth().gemEnter(2), contentAlignment = Alignment.Center) {
        val br = .85f + .15f * sin(t * 1.2f)
        Canvas(Modifier.fillMaxSize()) {
            val c = center; val r = size.minDimension * .5f * br
            drawCircle(Brush.radialGradient(listOf(G2.copy(alpha = .35f), G1.copy(alpha = .12f), Color.Transparent), c, r), r, c)
            drawPath(cookie(c, size.minDimension * .40f, 9, .045f + .01f * sin(t)), Color.White.copy(alpha = .035f))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.fillMaxHeight(.80f).aspectRatio(240f / 286f).gemGlow(34.dp).padding(5.dp).clip(RoundedCornerShape(30.dp)).background(Color.Black)
                .clickable(role = Role.Button, onClickLabel = "Urtavlor", onClick = a.dials)) {
                W.dial?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
            }
            Spacer(Modifier.height(10.dp))
            Row(Modifier.clip(CircleShape).background(G_CARD).clickable(role = Role.Button, onClick = a.dials).padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                T(W.dialName.ifEmpty { "Välj urtavla" }, G_TXT, 14.sp, FontWeight.Medium); Spacer(Modifier.width(6.dp)); T("›", G_BLUE, 16.sp, FontWeight.Bold)
            }
        }
    }
    Spacer(Modifier.height(10.dp))
    // steg i kakform, puls och batteri som piller
    Row(Modifier.height(132.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.weight(1f).fillMaxHeight().gemEnter(3).clip(RoundedCornerShape(32.dp)).background(G_CARD).clickable(role = Role.Button, onClick = a.health).padding(14.dp)) {
            Column(Modifier.fillMaxSize()) {
                T("Steg", G_DIM, 13.sp)
                T(gNr(W.steps), G_BLUE, 30.sp, FontWeight.Medium)
                T(stepWord(), G_TXT, 12.sp)
                Spacer(Modifier.weight(1f))
                WavyBar(gStepF(), Modifier.fillMaxWidth())
            }
        }
        Column(Modifier.weight(1f).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val beat = if (W.pulse > 0) 1f + .12f * maxOf(0f, sin(t * W.pulse / 60f * 2 * PI.toFloat())).let { it * it * it } else 1f
            Row(Modifier.weight(1f).fillMaxWidth().gemEnter(4).clip(CircleShape).background(G_CARD).clickable(role = Role.Button, onClick = a.health).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                Canvas(Modifier.size(20.dp).graphicsLayer { scaleX = beat; scaleY = beat }) { val w = size.width
                    val p = Path().apply { moveTo(w / 2, w * .9f); cubicTo(-w * .2f, w * .45f, w * .2f, -w * .1f, w / 2, w * .25f); cubicTo(w * .8f, -w * .1f, w * 1.2f, w * .45f, w / 2, w * .9f); close() }
                    drawPath(p, Brush.verticalGradient(listOf(G_PINK, G3))) }
                Spacer(Modifier.width(10.dp))
                Column { T(gNr(W.pulse), G_TXT, 20.sp, FontWeight.Medium); T("Puls · " + pulseWord(), G_DIM, 11.sp) }
            }
            Box(Modifier.weight(1f).fillMaxWidth().gemEnter(5).clip(CircleShape).background(G_CARD)) {
                val g = remember { Animatable(0f) }; LaunchedEffect(W.battery) { g.animateTo(gBattF(), spring(dampingRatio = .8f, stiffness = 90f)) }
                Box(Modifier.fillMaxHeight().fillMaxWidth(g.value.coerceAtLeast(.001f)).background(Brush.horizontalGradient(listOf(Color(0xFF0F5223), Color(0xFF1E8E3E).copy(alpha = .7f)))))
                Column(Modifier.align(Alignment.CenterStart).padding(horizontal = 16.dp)) { T(if (W.battery >= 0) "${W.battery} %" else "–", G_TXT, 20.sp, FontWeight.Medium); T("Batteri · " + battWord(), G_DIM, 11.sp) }
            }
        }
    }
    Spacer(Modifier.height(10.dp))
    // verktygsrad
    Row(Modifier.fillMaxWidth().gemEnter(6), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        ExprButton("Urtavlor", Modifier.weight(1.3f), grad = true, click = a.dials)
        ExprButton("Hitta", Modifier.weight(1f), click = a.find)
        ExprButton("Tiden", Modifier.weight(1f), click = a.time)
    }
}

// ---------------------------------------------------------------------
// Hälsa
// ---------------------------------------------------------------------

@Composable
private fun GxBars(v: List<Int>, goal: Int, m: Modifier, key: Int) {
    val n = v.size.coerceAtLeast(1)
    val anims = remember(key, n) { List(n) { Animatable(0f) } }
    LaunchedEffect(key, n) { anims.forEachIndexed { i, a -> launch { delay(18L * i); a.animateTo(1f, spring(dampingRatio = .6f, stiffness = 220f)) } } }
    Canvas(m) {
        val mx = (v.maxOrNull() ?: 0).coerceAtLeast(1).toFloat(); val gap = size.width / n * .3f; val bw = size.width / n - gap
        v.forEachIndexed { i, x -> val g = anims.getOrNull(i)?.value ?: 1f; val h = (x.coerceAtLeast(0) / mx) * size.height * g; val left = i * (bw + gap) + gap / 2
            drawRoundRect(Color.White.copy(alpha = .05f), Offset(left, 0f), Size(bw, size.height), CornerRadius(bw / 2))
            if (h > 1f) drawRoundRect(if (goal > 0 && x >= goal) Brush.verticalGradient(listOf(Color(0xFF9CF0B0), Color(0xFF1E8E3E)), size.height - h, size.height) else Brush.verticalGradient(listOf(G3, G2, G1), size.height - h, size.height), Offset(left, size.height - h), Size(bw, h), CornerRadius(bw / 2)) }
    }
}


@Composable
private fun GxPulse(v: List<Int>, m: Modifier) {
    val a = remember { Animatable(0f) }; LaunchedEffect(v) { a.snapTo(0f); a.animateTo(1f, tween(1200, easing = FastOutSlowInEasing)) }
    Canvas(m) {
        val pts = v.filter { it > 0 }; if (pts.size < 2) return@Canvas
        val lo = pts.min() - 5f; val hi = pts.max() + 5f; val n = pts.size
        val p = Path(); val fill = Path()
        pts.forEachIndexed { i, x -> val px = i / (n - 1f) * size.width; val py = size.height - (x - lo) / (hi - lo) * size.height
            if (i == 0) { p.moveTo(px, py); fill.moveTo(px, size.height); fill.lineTo(px, py) } else { p.lineTo(px, py); fill.lineTo(px, py) } }
        fill.lineTo(size.width, size.height); fill.close()
        clipRect(right = size.width * a.value) {
            drawPath(fill, Brush.verticalGradient(listOf(G3.copy(alpha = .35f), Color.Transparent)))
            drawPath(p, Brush.horizontalGradient(listOf(G2, G3, G_PINK)), style = Stroke(3.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}

private val GMODES = listOf("Idag", "Puls", "Veckan")

@Composable
fun ColumnScope.GxHealth(a: Acts, mode: Int, set: (Int) -> Unit) {
    Row(Modifier.fillMaxWidth().padding(top = 4.dp).gemEnter(0), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) { T(greetG(), G_DIM, 15.sp); ShimmerText("Hälsa", 36.sp, lines = 1) }
        ExprButton("Hämta", grad = true, tall = 46.dp, click = a.sync)
    }
    Spacer(Modifier.height(12.dp))
    // knappgrupp: vald knapp blir rund och större, de andra mjuka fyrkanter
    Row(Modifier.fillMaxWidth().gemEnter(1), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        GMODES.forEachIndexed { i, s -> val on = mode == i
            val wgt by animateFloatAsState(if (on) 1.35f else 1f, spring(dampingRatio = .6f, stiffness = 400f), label = "bredd")
            val r by animateDpAsState(if (on) 24.dp else 12.dp, spring(dampingRatio = .6f, stiffness = 400f), label = "hörn")
            val bg by animateColorAsState(if (on) G_IND else G_CARD, tween(220), label = "färg")
            Box(Modifier.weight(wgt).height(48.dp).clip(RoundedCornerShape(r)).background(bg).selectable(selected = on, role = Role.Tab) { set(i) }, contentAlignment = Alignment.Center) {
                T(s, if (on) G_ONIND else G_DIM, 15.sp, if (on) FontWeight.SemiBold else FontWeight.Normal)
            } }
    }
    Spacer(Modifier.height(12.dp))
    Column(Modifier.weight(1f).fillMaxWidth().gemEnter(2).clip(RoundedCornerShape(32.dp)).background(G_CARD).gemGlow(32.dp, width = 1.5.dp).padding(18.dp)) {
        AnimatedContent(mode, transitionSpec = { (fadeIn(tween(220)) + slideInVertically(spring(dampingRatio = .8f, stiffness = 300f)) { it / 10 }) togetherWith fadeOut(tween(90)) }, label = "hälsa") { md ->
            Column(Modifier.fillMaxSize()) {
                ShimmerText(healthLine(md), 18.sp, FontWeight.Normal)
                Spacer(Modifier.height(12.dp))
                when (md) {
                    0 -> {
                        Row(verticalAlignment = Alignment.Bottom) { T(gNr(W.steps), G_BLUE, 28.sp, FontWeight.Medium); Spacer(Modifier.width(6.dp)); T("av " + fmt(W.stepGoal) + " steg", G_DIM, 13.sp, m = Modifier.padding(bottom = 5.dp)) }
                        WavyBar(gStepF(), Modifier.fillMaxWidth().padding(vertical = 6.dp))
                        GxBars(W.hours, 0, Modifier.fillMaxWidth().weight(1f), md); HourAxisG()
                    }
                    1 -> {
                        GxPulse(W.pulseDay, Modifier.fillMaxWidth().weight(1f)); Spacer(Modifier.height(10.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { listOf("Nu" to W.pulse, "Lägst" to gLo(), "Högst" to gHi()).forEachIndexed { i, (k, v) ->
                            Column(Modifier.weight(1f).gemEnter(i + 2).clip(RoundedCornerShape(20.dp)).background(G_CARD2).padding(12.dp)) { T(k, G_DIM, 12.sp); T(gNr(v), G_TXT, 22.sp, FontWeight.Medium) } } }
                    }
                    else -> {
                        GxBars(W.week.map { maxOf(0, it) }, W.stepGoal, Modifier.fillMaxWidth().weight(1f), 10 + md)
                        Row(Modifier.fillMaxWidth().padding(top = 6.dp)) { W.week.forEachIndexed { i, v -> T((if (v >= W.stepGoal) "✓ " else "") + W.weekDays.getOrElse(i) { "" }, if (v >= W.stepGoal) G_GREEN else G_DIM, 11.sp, m = Modifier.weight(1f), align = TextAlign.Center) } }
                    }
                }
            }
        }
    }
}

@Composable
private fun HourAxisG() = Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) { listOf("00", "06", "12", "18", "24").forEach { T(it, G_DIM, 10.sp) } }

// ---------------------------------------------------------------------
// Meny: svävande list där markeringen sträcker sig och studsar
// ---------------------------------------------------------------------

private val GXNAV = listOf("Klocka", "Hälsa", "Urtavlor", "Verktyg", "Mer")

@Composable
fun GxNav(tab: Int, onTab: (Int) -> Unit) {
    Row(Modifier.padding(horizontal = 12.dp, vertical = 10.dp).fillMaxWidth().clip(RoundedCornerShape(36.dp)).background(G_CARD).gemGlow(36.dp, width = 1.dp).padding(horizontal = 6.dp, vertical = 8.dp)) {
        GXNAV.forEachIndexed { i, l -> val on = i == tab
            val w by animateDpAsState(if (on) 60.dp else 34.dp, spring(dampingRatio = .45f, stiffness = 380f), label = "ind")
            val ic by animateFloatAsState(if (on) 1.12f else 1f, spring(dampingRatio = .4f, stiffness = 500f), label = "ikon")
            Column(Modifier.weight(1f).selectable(selected = on, role = Role.Tab) { onTab(i) }, horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.width(w).height(34.dp).clip(CircleShape).then(if (on) Modifier.background(Brush.horizontalGradient(listOf(G1.copy(alpha = .55f), G2.copy(alpha = .55f), G3.copy(alpha = .45f)))) else Modifier), contentAlignment = Alignment.Center) {
                    Box(Modifier.graphicsLayer { scaleX = ic; scaleY = ic }) { DockIconPub(i, if (on) Color.White else G_DIM, Modifier) }
                }
                T(l, if (on) G_TXT else G_DIM, 12.sp, if (on) FontWeight.SemiBold else FontWeight.Normal, m = Modifier.padding(top = 3.dp))
            } }
    }
}

// ---------------------------------------------------------------------
// Urtavlor
// ---------------------------------------------------------------------

private val GCATS = listOf("Alla", "Favoriter", "Digitala", "Analoga", "Mina")

private fun sendPct(prog: String): Float? {
    if (!(prog.startsWith("Skickar") || prog.startsWith("Förbereder") || prog.startsWith("Väntar"))) return null
    val m = Regex("(\\d{1,3}) ?%").find(prog) ?: return 0f
    return (m.groupValues[1].toIntOrNull() ?: 0) / 100f
}

@Composable
fun GxDials(js: (String) -> Unit) {
    val sel = DialData.sel; val all = DialData.items
    var cat by rememberSaveable { mutableIntStateOf(0) }
    val list = when (cat) { 1 -> all.filter { it.fav }; 2 -> all.filter { !it.analog && it.kind != "m" }; 3 -> all.filter { it.analog }; 4 -> all.filter { it.kind == "m" }; else -> all }
    val pct = sendPct(sel?.prog ?: "")
    Box(Modifier.fillMaxSize()) {
        GmBackdrop()
        Column(Modifier.fillMaxSize().padding(horizontal = 14.dp)) {
            // vald urtavla
            Row(Modifier.padding(top = 10.dp).fillMaxWidth().gemEnter(0).clip(RoundedCornerShape(32.dp)).background(G_CARD).gemGlow(32.dp, on = pct != null, width = 2.dp).padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(104.dp, 124.dp), contentAlignment = Alignment.Center) {
                    AnimatedContent(pct != null, transitionSpec = { (fadeIn(tween(300)) + scaleIn(initialScale = .8f)) togetherWith (fadeOut(tween(200)) + scaleOut(targetScale = 1.1f)) }, label = "moln") { sending ->
                        if (sending) TripoCloud(pct, Modifier.fillMaxSize())
                        else Box(Modifier.fillMaxSize().clip(RoundedCornerShape(22.dp)).background(Color.Black)) { WatchState.dial?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
                    }
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    T(sel?.name ?: "Välj en urtavla", G_TXT, 19.sp, FontWeight.Medium)
                    if (pct != null) { ShimmerText(sel?.prog ?: "", 13.sp, FontWeight.Normal, lines = 2); WavyBar(pct, Modifier.fillMaxWidth().padding(top = 4.dp), thick = 5.dp) }
                    else {
                        T(sel?.desc ?: "", G_DIM, 12.sp, lines = 2)
                        Spacer(Modifier.height(8.dp))
                        val can = sel?.canSend == true
                        if (can) ExprButton(if (sel?.btn.isNullOrBlank()) "Skicka till klockan" else sel!!.btn, Modifier.fillMaxWidth(), grad = true, tall = 46.dp) { js("document.getElementById('btnSend').click()") }
                        else T(if (sel?.prog.isNullOrBlank()) "Anslut klockan för att skicka" else sel!!.prog, G_DIM, 12.sp, lines = 2)
                    }
                }
            }
            // snabbval
            Row(Modifier.padding(top = 10.dp).gemEnter(1), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GChip(if (sel?.fav == true) "★ Favorit" else "☆ Favorit", sel?.fav == true) { js("document.getElementById('btnFav').click()") }
                if (sel?.canEdit == true) GChip("Ändra", false) { js("document.getElementById('btnEdit').click()") }
                GChip("Slumpa", false) { js("document.getElementById('btnRand').click()") }
            }
            Row(Modifier.padding(vertical = 10.dp).gemEnter(2).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GCATS.forEachIndexed { i, s -> GChip(s, cat == i) { cat = i } }
            }
            if (all.isEmpty()) Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Column(horizontalAlignment = Alignment.CenterHorizontally) { TripoCloud(null, Modifier.size(160.dp)); ShimmerText("Ritar urtavlorna", 15.sp) } }
            else LazyVerticalGrid(GridCells.Fixed(3), Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(12.dp), contentPadding = PaddingValues(bottom = 16.dp)) {
                if (cat == 0 || cat == 4) {
                    item { GNew("+", "Skapa egen") { js("openEditor(null)") } }
                    item { GNew("✦", "Skapa med AI") { js("window.openAI&&openAI()") } }
                }
                itemsIndexed(list, key = { _, d -> d.gk }) { i, d ->
                    val on = d.gk == sel?.gk
                    val sc by animateFloatAsState(if (on) 1.05f else 1f, spring(dampingRatio = .5f, stiffness = 400f), label = "vald")
                    Column(Modifier.gemEnter(minOf(i, 9)).graphicsLayer { scaleX = sc; scaleY = sc }.clickable(role = Role.Button) { js("nativePick('" + d.gk.replace("'", "\\'") + "')") }, horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(Modifier.fillMaxWidth().aspectRatio(240f / 286f).gemGlow(20.dp, on = on, width = 2.5.dp).padding(if (on) 3.dp else 0.dp).clip(RoundedCornerShape(18.dp)).background(Color.Black)) {
                            d.img?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                            if (d.fav) T("★", Color(0xFFFDD663), 14.sp, m = Modifier.align(Alignment.TopEnd).padding(6.dp))
                            if (d.st == "ny") T("ny", G_ONIND, 10.sp, FontWeight.Bold, m = Modifier.align(Alignment.TopStart).padding(6.dp).clip(CircleShape).background(G_IND).padding(horizontal = 6.dp, vertical = 1.dp))
                        }
                        T(d.name, if (on) G_TXT else G_DIM, 12.sp, if (on) FontWeight.SemiBold else FontWeight.Normal, m = Modifier.padding(top = 4.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun GChip(t: String, on: Boolean, click: () -> Unit) {
    val r by animateDpAsState(if (on) 20.dp else 12.dp, spring(dampingRatio = .6f, stiffness = 400f), label = "chip")
    val bg by animateColorAsState(if (on) G_IND else G_CARD, tween(200), label = "chipbg")
    Box(Modifier.height(40.dp).clip(RoundedCornerShape(r)).background(bg).clickable(role = Role.Button, onClick = click).padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
        T(t, if (on) G_ONIND else G_TXT, 14.sp, if (on) FontWeight.SemiBold else FontWeight.Normal)
    }
}

@Composable
private fun GNew(sym: String, label: String, click: () -> Unit) {
    Column(Modifier.clickable(role = Role.Button, onClick = click), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth().aspectRatio(240f / 286f).clip(RoundedCornerShape(18.dp)).background(G_CARD).border(1.dp, Brush.linearGradient(listOf(G1, G2, G3)), RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
            androidx.compose.material3.Text(sym, style = TextStyle(brush = G_GRAD, fontSize = 34.sp))
        }
        T(label, G_DIM, 12.sp, m = Modifier.padding(top = 4.dp))
    }
}

// ---------------------------------------------------------------------
// Flikbyte: skärmen splittras i prickar som sedan går ihop till nästa skärm
// ---------------------------------------------------------------------

/** Gör flikbytet långsammare (bara för prov i emulatorn). */
var fxSlow = 1f

class DotFx {
    var t by mutableFloatStateOf(-1f)
    var busy = false
    var img: ImageBitmap? = null
    var cell = 22f; var nx = 0; var ny = 0
    var hx = FloatArray(0); var hy = FloatArray(0); var col = IntArray(0)
    var ox = FloatArray(0); var oy = FloatArray(0); var ph = FloatArray(0); var tg = IntArray(0); var dl = FloatArray(0)

    private fun build(b: android.graphics.Bitmap, w: Int, h: Int, dens: Float) {
        cell = (8f * dens).coerceAtLeast(14f)
        nx = maxOf(1, (w / cell).toInt()); ny = maxOf(1, (h / cell).toInt()); val n = nx * ny
        hx = FloatArray(n); hy = FloatArray(n); col = IntArray(n); ox = FloatArray(n); oy = FloatArray(n); ph = FloatArray(n); dl = FloatArray(n)
        val r = java.util.Random()
        val cx = w / 2f; val cy = h / 2f
        for (j in 0 until ny) for (i in 0 until nx) { val k = j * nx + i
            val x = (i + .5f) * cell; val y = (j + .5f) * cell; hx[k] = x; hy[k] = y
            col[k] = b.getPixel(x.toInt().coerceIn(0, w - 1), y.toInt().coerceIn(0, h - 1))
            var dx = x - cx; var dy = y - cy; val l = sqrt(dx * dx + dy * dy).coerceAtLeast(1f); dx /= l; dy /= l
            val a = (r.nextFloat() - .5f) * 1.6f; val ca = cos(a); val sa = sin(a)
            val dist = (60f + r.nextFloat() * 260f) * dens / 2.6f * (.6f + l / maxOf(cx, cy))
            ox[k] = (dx * ca - dy * sa) * dist; oy[k] = (dx * sa + dy * ca) * dist
            ph[k] = r.nextFloat() * 6.28f
            // nya skärmen: prickarna växer fram uppifrån och ner, med lite slump
            dl[k] = (.32f * (j / ny.toFloat()) + .18f * r.nextFloat())
        }
        tg = IntArray(n) { it }; for (i in n - 1 downTo 1) { val j = r.nextInt(i + 1); val tmp = tg[i]; tg[i] = tg[j]; tg[j] = tmp }
        img = b.asImageBitmap()
    }

    fun run(act: android.app.Activity, view: android.view.View, slot: androidx.compose.ui.geometry.Rect, scope: kotlinx.coroutines.CoroutineScope, go: () -> Unit) {
        if (busy) { go(); return }
        val loc = IntArray(2); view.getLocationInWindow(loc)
        val src = android.graphics.Rect(loc[0] + slot.left.toInt(), loc[1] + slot.top.toInt(), loc[0] + slot.right.toInt(), loc[1] + slot.bottom.toInt())
        val w = src.width(); val h = src.height()
        if (w <= 0 || h <= 0) { go(); return }
        busy = true
        val b = try { android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888) } catch (e: Throwable) { busy = false; go(); return }
        try {
            android.view.PixelCopy.request(act.window, src, b, { res ->
                if (res == android.view.PixelCopy.SUCCESS) {
                    try { build(b, w, h, view.resources.displayMetrics.density) } catch (e: Throwable) { busy = false; go(); return@request }
                    t = 0f; go()
                    scope.launch {
                        val s0 = withFrameNanos { it }
                        while (true) { val now = withFrameNanos { it }; val x = (now - s0) / (1.05e9f * fxSlow); if (x >= 1f) break; t = x }
                        t = -1f; img = null; busy = false
                    }
                } else { busy = false; go() }
            }, android.os.Handler(android.os.Looper.getMainLooper()))
        } catch (e: Throwable) { busy = false; go() }
    }
}

private fun sm(x: Float): Float { val c = x.coerceIn(0f, 1f); return c * c * (3 - 2 * c) }

@Composable
fun DotOverlay(fx: DotFx, m: Modifier) {
    val T = fx.t; if (T < 0f) return
    Canvas(m.graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }) {
        val n = fx.hx.size; val cell = fx.cell
        val s = sm(T / .42f)                 // hur långt prickarna splittrats
        val p = ((T - .30f) / .70f).coerceIn(0f, 1f)   // hur långt nya skärmen byggts
        drawRect(G_BG)
        drawCircle(Brush.radialGradient(listOf(G1.copy(alpha = .22f), Color.Transparent), Offset.Zero, size.width * .9f), size.width * .9f, Offset.Zero)
        drawCircle(Brush.radialGradient(listOf(G3.copy(alpha = .16f), Color.Transparent), Offset(size.width, size.height), size.width), size.width, Offset(size.width, size.height))
        fx.img?.let { if (T < .16f) drawImage(it, alpha = 1f - T / .16f) }
        // hål där nya skärmen syns igenom, prick för prick
        if (p > 0f) for (k in 0 until n) { val e = sm((p - fx.dl[k]) / .45f); if (e > 0f) drawCircle(Color.Black, e * cell * .78f, Offset(fx.hx[k], fx.hy[k]), blendMode = BlendMode.Clear) }
        // prickarna från förra skärmen
        val appear = (T / .08f).coerceIn(0f, 1f)
        for (k in 0 until n) {
            val tk = fx.tg[k]; val d = fx.dl[tk]
            val g = sm((p - d + .22f) / .42f)
            val fade = 1f - sm((g - .75f) / .25f); if (fade <= 0f) continue
            val sw = sin(T * 7f + fx.ph[k]) * cell * .5f * s * (1f - g)
            val sx = fx.hx[k] + fx.ox[k] * s + sw; val sy = fx.hy[k] + fx.oy[k] * s + cos(T * 6f + fx.ph[k]) * cell * .5f * s * (1f - g)
            val x = sx + (fx.hx[tk] - sx) * g; val y = sy + (fx.hy[tk] - sy) * g
            val base = Color(fx.col[k])
            val kk = (y / size.height).coerceIn(0f, 1f)
            val gem = if (kk < .5f) lerp(G1, G2, kk * 2) else lerp(G2, G3, (kk - .5f) * 2)
            val c = lerp(base, gem, .45f * s * (1f - g) + .25f * g)
            val rad = cell * (.48f - .2f * s + .1f * g)
            drawCircle(c, rad, Offset(x, y), alpha = appear * fade)
        }
    }
}
