package se.minklocka.app

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.sin

/*
 * Norrsken – Next Gen startskärm.
 * Ett stort levande klot i mitten: det fylls som ett glas med dagens steg,
 * slår i takt med pulsen och skiftar färg från blått till grönt ju mer du rört dig.
 * Allt annat är lugnt runt det. Inget snurrar i cirklar: klotets kant gungar på stället.
 */

private val S = WatchState
private val N_BG = Color(0xFF050814)
private val N_TEAL = Color(0xFF1DE9B6)
private val N_BLUE = Color(0xFF2979FF)
private val N_VIO = Color(0xFF7C4DFF)
private val N_PINK = Color(0xFFFF6B9A)
private val N_TXT = Color(0xFFF4F7FF)
private val N_DIM = Color(0x99F4F7FF)

private fun stepFrac() = if (S.steps >= 0) (S.steps / S.stepGoal.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f) else 0f

private fun greeting(): String {
    val h = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
    return when (h) { in 5..9 -> "God morgon"; in 10..17 -> "Hej"; in 18..22 -> "God kväll"; else -> "God natt" }
}

/** Ett hjärtslag: först ett stort slag, sen ett litet (lubb-dubb). 0..1 */
private fun beat(ph: Float): Float {
    fun g(x: Float, m: Float) = exp(-((x - m) / .055f).let { it * it })
    return (g(ph, .06f) + .55f * g(ph, .24f)).coerceIn(0f, 1f)
}

/** Sekunder som räknas upp varje bildruta. Läses bara när det ritas, så skärmen byggs inte om hela tiden. */
@Composable
private fun frameClock(): MutableFloatState {
    val t = remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { val s = withFrameNanos { it }; while (true) withFrameNanos { t.floatValue = (it - s) / 1e9f } }
    return t
}

@Composable
fun ColumnScope.NsHomeNext(a: Acts) {
    // Rubrik
    Row(Modifier.fillMaxWidth().padding(top = 6.dp).gemEnter(0), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(greeting().uppercase(), color = N_DIM, fontSize = 11.sp, letterSpacing = 2.sp, fontWeight = FontWeight.Medium)
            Text("Min klocka", color = N_TXT, fontSize = 30.sp, fontWeight = FontWeight.Light, letterSpacing = (-.5).sp)
        }
        LinkPill()
        Spacer(Modifier.width(10.dp))
        // Urtavlan som liten rund knapp – öppnar Urtavlor
        Box(
            Modifier.size(48.dp).clip(CircleShape).background(Color.Black)
                .border(1.dp, Color.White.copy(alpha = .22f), CircleShape)
                .clickable(role = Role.Button, onClick = a.dials)
        ) { S.dial?.let { Image(it, "Urtavla", Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
    }

    // Klotet
    Box(Modifier.weight(1f).fillMaxWidth().gemEnter(1).clickable(remember { MutableInteractionSource() }, null, onClick = a.health), contentAlignment = Alignment.Center) {
        PulseOrb(Modifier.fillMaxSize())
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            val shown by animateIntAsState(maxOf(0, S.steps), tween(1600, easing = FastOutSlowInEasing), label = "steg")
            Text(if (S.steps < 0) "–" else fmt(shown), color = Color.White, fontSize = 58.sp, fontWeight = FontWeight.Light, letterSpacing = (-2).sp)
            Text(if (S.steps < 0) "Väntar på klockan" else "av ${fmt(S.stepGoal)} steg", color = Color.White.copy(alpha = .75f), fontSize = 14.sp)
            Spacer(Modifier.height(10.dp))
            Box(Modifier.clip(CircleShape).background(Color.White.copy(alpha = .14f)).padding(horizontal = 14.dp, vertical = 6.dp)) {
                Text(stepWord(), color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }

    // Två stora värden
    Row(Modifier.fillMaxWidth().gemEnter(2), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        BigGlass(Modifier.weight(1f).clickable(role = Role.Button, onClick = a.health)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                HeartDot()
                Spacer(Modifier.width(8.dp))
                Text("PULS", color = N_DIM, fontSize = 11.sp, letterSpacing = 1.5.sp)
            }
            Row(verticalAlignment = Alignment.Bottom) {
                Text(if (S.pulse > 0) "${S.pulse}" else "–", color = N_TXT, fontSize = 44.sp, fontWeight = FontWeight.Light, letterSpacing = (-1).sp)
                Text(" slag/min", color = N_DIM, fontSize = 12.sp, modifier = Modifier.padding(bottom = 10.dp))
            }
            Text(pulseWord(), color = N_PINK, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
        }
        BigGlass(Modifier.weight(1f)) {
            Text("BATTERI", color = N_DIM, fontSize = 11.sp, letterSpacing = 1.5.sp)
            Text(if (S.battery >= 0) "${S.battery}%" else "–", color = N_TXT, fontSize = 44.sp, fontWeight = FontWeight.Light, letterSpacing = (-1).sp)
            val f by animateFloatAsState(if (S.battery >= 0) S.battery / 100f else 0f, tween(1400, easing = FastOutSlowInEasing), label = "batt")
            Box(Modifier.fillMaxWidth().height(10.dp).clip(CircleShape).background(Color.White.copy(alpha = .10f))) {
                Box(Modifier.fillMaxWidth(f).fillMaxHeight().clip(CircleShape)
                    .background(Brush.horizontalGradient(if (S.battery in 0..19) listOf(N_PINK, Color(0xFFFFB020)) else listOf(N_BLUE, N_TEAL))))
            }
            Spacer(Modifier.height(6.dp))
            Text(battWord(), color = if (S.battery in 0..19) N_PINK else N_TEAL, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
        }
    }

    Spacer(Modifier.height(12.dp))
    // Snabbknappar, nära tummen
    Row(Modifier.fillMaxWidth().gemEnter(3), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        PressPill("Hitta", Modifier.weight(1f), a.find)
        PressPill("Ställ tid", Modifier.weight(1f), a.time)
        PressPill("Stil", Modifier.weight(1f), a.stil)
    }
    Spacer(Modifier.height(4.dp))
}

/** Det levande klotet. */
@Composable
private fun PulseOrb(m: Modifier) {
    val clock = frameClock()
    val fill by animateFloatAsState(stepFrac(), tween(2200, easing = FastOutSlowInEasing), label = "fyll")
    val pulse = S.pulse
    Canvas(m) {
        if (size.minDimension <= 1f) return@Canvas
        val t = clock.floatValue
        val period = if (pulse > 0) 60f / pulse.coerceIn(35, 200) else 4.5f
        val ph = (t % period) / period
        val b = if (pulse > 0) beat(ph) else (.5f - .5f * cos(ph * 2f * PI.toFloat()))
        val c = center
        val base = size.minDimension * .40f
        val r0 = base * (1f + .035f * b)
        // Färgen följer stegen: blått i början, grönt när målet närmar sig
        val liquid = lerp(N_BLUE, N_TEAL, fill)
        val deep = lerp(N_VIO, N_BLUE, fill)

        // Sken runt klotet
        drawCircle(Brush.radialGradient(listOf(liquid.copy(alpha = .30f + .15f * b), Color.Transparent), c, base * 1.75f), base * 1.75f, c)

        // Vågor som sprids utåt vid varje slag
        if (pulse > 0) {
            for (k in 0..1) {
                val p = ((ph + k * .5f) % 1f)
                drawCircle(liquid.copy(alpha = (1f - p) * .28f), base * (1.04f + .55f * p), c, style = Stroke(1.6.dp.toPx()))
            }
        }

        // Klotets form: kanten gungar på stället (stående vågor, inget som snurrar)
        val path = Path()
        val n = 120
        for (i in 0..n) {
            val th = i / n.toFloat() * 2f * PI.toFloat()
            val w = 1f + .020f * sin(3 * th) * sin(t * 1.1f) + .016f * sin(5 * th + 1f) * sin(t * .7f + 2f) + .012f * sin(2 * th + .5f) * cos(t * .5f)
            val x = c.x + cos(th) * r0 * w; val y = c.y + sin(th) * r0 * w
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()

        // Glaskropp
        drawPath(path, Brush.radialGradient(listOf(Color.White.copy(alpha = .10f), Color.White.copy(alpha = .03f)), Offset(c.x - r0 * .3f, c.y - r0 * .4f), r0 * 1.4f))

        // Vätskan inuti, nivån = dagens steg
        clipPath(path) {
            val top = c.y + r0 - 2f * r0 * (.04f + .92f * fill)
            val amp = r0 * .045f
            fun wave(shift: Float, speed: Float, a2: Float): Path {
                val p = Path()
                p.moveTo(0f, size.height)
                p.lineTo(0f, top)
                for (i in 0..48) {
                    val u = i / 48f
                    val x = u * size.width
                    val y = top + amp * a2 * sin(u * 2f * PI.toFloat() * 1.3f + t * speed + shift) + amp * .5f * a2 * sin(u * 2f * PI.toFloat() * 2.4f - t * speed * .7f)
                    p.lineTo(x, y)
                }
                p.lineTo(size.width, size.height); p.close()
                return p
            }
            drawPath(wave(2f, 1.1f, 1.2f), deep.copy(alpha = .55f))
            drawPath(wave(0f, 1.6f, 1f), Brush.verticalGradient(listOf(liquid.copy(alpha = .95f), deep.copy(alpha = .9f)), top - amp, c.y + r0))
            // Ljus yta på vätskan
            drawRect(Brush.verticalGradient(listOf(Color.White.copy(alpha = .22f), Color.Transparent), top - amp, top + r0 * .25f), Offset(0f, top - amp), Size(size.width, r0 * .3f))
        }

        // Kant och glans
        drawPath(path, liquid.copy(alpha = .10f), style = Stroke(10.dp.toPx()))
        drawPath(path, Color.White.copy(alpha = .28f), style = Stroke(1.4.dp.toPx()))
        drawOval(Brush.radialGradient(listOf(Color.White.copy(alpha = .30f), Color.Transparent), Offset(c.x - r0 * .38f, c.y - r0 * .5f), r0 * .45f),
            Offset(c.x - r0 * .72f, c.y - r0 * .78f), Size(r0 * .7f, r0 * .45f))
    }
}

/** Liten prick som slår i pulsens takt. */
@Composable
private fun HeartDot() {
    val clock = frameClock()
    val p = S.pulse
    Box(Modifier.size(10.dp).graphicsLayer {
        val period = if (p > 0) 60f / p.coerceIn(35, 200) else 4.5f
        val b = if (p > 0) beat((clock.floatValue % period) / period) else 0f
        scaleX = 1f + .5f * b; scaleY = 1f + .5f * b }.clip(CircleShape).background(N_PINK))
}

/** Ansluten / söker, med en prick som lyser. */
@Composable
private fun LinkPill() {
    val on = S.ready
    val glow by rememberInfiniteTransition(label = "länk").animateFloat(.35f, 1f, infiniteRepeatable(tween(900, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "g")
    Row(
        Modifier.clip(CircleShape).background(Color.White.copy(alpha = .08f)).border(1.dp, Color.White.copy(alpha = .14f), CircleShape).padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val col = if (on) N_TEAL else Color(0xFFFFB020)
        Box(Modifier.size(8.dp).graphicsLayer { alpha = if (on) 1f else glow }.clip(CircleShape).background(col))
        Spacer(Modifier.width(7.dp))
        Text(if (on) "Ansluten" else "Söker", color = N_TXT, fontSize = 12.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun BigGlass(m: Modifier, content: @Composable ColumnScope.() -> Unit) {
    val sh = RoundedCornerShape(28.dp)
    Column(
        m.clip(sh)
            .background(Brush.verticalGradient(listOf(Color.White.copy(alpha = .11f), Color.White.copy(alpha = .04f))))
            .border(1.dp, Brush.verticalGradient(listOf(Color.White.copy(alpha = .26f), Color.White.copy(alpha = .06f))), sh)
            .padding(horizontal = 18.dp, vertical = 16.dp),
        content = content
    )
}

@Composable
private fun PressPill(text: String, m: Modifier, click: () -> Unit) {
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    val sc by animateFloatAsState(if (pressed) .94f else 1f, spring(dampingRatio = .45f, stiffness = 500f), label = "tryck")
    Box(
        m.graphicsLayer { scaleX = sc; scaleY = sc }.height(52.dp).clip(CircleShape)
            .background(Color.White.copy(alpha = if (pressed) .18f else .10f))
            .border(1.dp, Color.White.copy(alpha = .18f), CircleShape)
            .clickable(src, null, role = Role.Button, onClick = click),
        contentAlignment = Alignment.Center
    ) { Text(text, color = N_TXT, fontSize = 14.sp, fontWeight = FontWeight.SemiBold) }
}
