package se.minklocka.app

import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.selection.selectable
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Hälsoguiden: förklarar hur klockan mäter, och vad som är bra, okej och för lite/för högt.
 * Färgskala med en markör där du ligger just nu. Samma utseende som vald stil.
 */

private val GREEN = Color(0xFF2FB36E)
private val YELLOW = Color(0xFFE8B931)
private val RED = Color(0xFFE5484D)
private val BLUE = Color(0xFF4C8DF0)

private class Zone(val from: Float, val to: Float, val col: Color, val label: String)

private val PARTS = listOf("Så mäter klockan", "Steg", "Vilopuls", "Träningspuls")

/** Knappen under hälsobilden. */
@Composable
fun GuideButton(s: Stil, open: () -> Unit) {
    val p = pal(s)
    val ink = if (s == Stil.LCD) Color(0xFFE5E7EA) else p.ink
    Row(Modifier.padding(top = 8.dp).fillMaxWidth().clip(CircleShape).border(1.dp, ink.copy(alpha = .35f), CircleShape).clickable(role = Role.Button, onClick = open).padding(vertical = 11.dp),
        horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(22.dp).clip(CircleShape).background(p.acc), contentAlignment = Alignment.Center) { Text("?", color = p.onAcc, fontWeight = FontWeight.Bold, fontSize = 14.sp) }
        Spacer(Modifier.width(10.dp))
        Text("Vad betyder siffrorna?", color = ink, fontFamily = p.font, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun HealthGuide(s: Stil, js: (String) -> Unit) {
    val open = WatchState.guide >= 0
    AnimatedVisibility(open, enter = fadeIn() + slideInVertically { it / 6 }, exit = fadeOut()) {
        val p = pal(s)
        val bg = if (p.card.alpha < .9f) Color(0xFF111729) else p.card
        var part by remember { mutableIntStateOf(0) }
        LaunchedEffect(WatchState.guide) { if (WatchState.guide >= 0) part = WatchState.guide }
        Column(Modifier.fillMaxSize().background(bg).clickable(remember { androidx.compose.foundation.interaction.MutableInteractionSource() }, null) {}.statusBarsPadding().navigationBarsPadding().padding(horizontal = 18.dp, vertical = 10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Så fungerar hälsan", Modifier.weight(1f), color = p.ink, fontFamily = p.font, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                Text("Stäng", Modifier.clip(CircleShape).background(p.acc).clickable(role = Role.Button) { WatchState.guide = -1 }.padding(horizontal = 16.dp, vertical = 9.dp), color = p.onAcc, fontFamily = p.font, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            }
            Row(Modifier.padding(vertical = 12.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PARTS.forEachIndexed { i, t ->
                    Text(t, Modifier.minimumInteractiveComponentSize().clip(CircleShape).background(if (part == i) p.acc else p.dim.copy(alpha = .16f)).clickable(role = Role.Button) { part = i }.padding(horizontal = 14.dp, vertical = 8.dp),
                        color = if (part == i) p.onAcc else p.ink, fontFamily = p.font, fontSize = 14.sp, fontWeight = if (part == i) FontWeight.Bold else FontWeight.Medium, maxLines = 1)
                }
            }
            key(part) { val k = part
                Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState())) {
                    when (k) {
                        0 -> HowItWorks(p)
                        1 -> StepsPart(p)
                        2 -> RestPart(p)
                        else -> TrainPart(p, js)
                    }
                    Spacer(Modifier.height(14.dp))
                    Text("Klockan är ingen sjukvårdsutrustning. Siffrorna är ungefärliga och kan inte ställa diagnos. Mår du dåligt: ring 1177 eller prata med vårdcentralen.",
                        color = p.dim, fontSize = 12.sp, lineHeight = 16.sp)
                }
            }
        }
    }
}

// ---------- delarna ----------

@Composable
private fun HowItWorks(p: Pal) {
    Big(p, "Klockan mäter två saker hela dagen. Appen hämtar dem och visar dem här.")
    How(p, 0, "Steg", "En liten rörelsesensor känner när armen svänger fram och tillbaka när du går. Varje sväng räknas som ett steg.")
    How(p, 1, "Puls", "På baksidan lyser ett grönt ljus in i huden. Blodet pulserar för varje hjärtslag, och klockan räknar slagen per minut. Den mäter av sig själv flera gånger om dagen, eller när du startar en mätning.")
    How(p, 2, "Hämtning", "Appen hämtar siffrorna från klockan ungefär var 20:e minut, även när appen är stängd. Klockan sparar ungefär en vecka bakåt.")
    How(p, 3, "Tips", "Ha klockan lagom tight, ett finger ovanför handledsknölen. Sitter den löst blir pulsen fel.")
}

@Composable
private fun StepsPart(p: Pal) {
    val st = WatchState.steps
    Big(p, if (st < 0) "Steg i dag är inte hämtade än." else "I dag har du gått ${fmtN(st)} steg.")
    Scale(p, listOf(Zone(0f, 4000f, RED, "För lite"), Zone(4000f, 7000f, YELLOW, "Okej"), Zone(7000f, 12000f, GREEN, "Bra")), 0f, 12000f,
        if (st >= 0) st.toFloat() else null, listOf(0, 4000, 7000, 10000), "steg")
    Fact(p, GREEN, "Bra", "7 000–10 000 steg om dagen. Det är kopplat till friskare hjärta och längre liv för de flesta vuxna.")
    Fact(p, YELLOW, "Okej", "4 000–7 000 steg. Bättre än att sitta still, men varje extra promenad hjälper.")
    Fact(p, RED, "För lite", "Under 4 000 steg. Försök gå en kort runda, ta trapporna eller gå av en hållplats tidigare.")
    Fact(p, p.acc, "Ditt mål", "${fmtN(WatchState.stepGoal)} steg. Ringen på Hälsa fylls upp mot målet.")
}

@Composable
private fun RestPart(p: Pal) {
    val hr = WatchState.pulseDay.filter { it in 30..220 }
    val rest = hr.minOrNull()
    Big(p, if (rest == null) "Ingen puls mätt i dag än." else "Din lägsta puls i dag: $rest slag per minut. Den är nära din vilopuls.")
    Scale(p, listOf(Zone(35f, 50f, BLUE, "Låg"), Zone(50f, 80f, GREEN, "Bra"), Zone(80f, 100f, YELLOW, "Okej"), Zone(100f, 120f, RED, "För hög")), 35f, 120f,
        rest?.toFloat(), listOf(40, 50, 60, 80, 100, 120), "slag/min")
    Fact(p, p.ink.copy(alpha = .0f), "Vad är vilopuls?", "Pulsen när du sitter eller ligger helt still, till exempel på morgonen. Lägre vilopuls betyder oftast att hjärtat är i bra form.")
    Fact(p, GREEN, "Bra", "50–80 slag per minut. Normalt för vuxna är 60–100.")
    Fact(p, BLUE, "Låg", "Under 50. Vanligt hos vältränade och under sömn. Prata med vården om du samtidigt känner yrsel eller svimmar.")
    Fact(p, YELLOW, "Okej", "80–100. Inom det normala, men kan bero på stress, kaffe, värme eller lite sömn.")
    Fact(p, RED, "För hög", "Över 100 i vila. Kan bero på feber eller oro. Håller det i sig flera dagar, kontakta vårdcentralen.")
}

@Composable
private fun TrainPart(p: Pal, js: (String) -> Unit) {
    val age = WatchState.age
    val max = if (age in 10..100) (208 - 0.7 * age).toInt() else null
    val now = WatchState.pulseDay.filter { it in 30..220 }.lastOrNull()
    if (max == null) Big(p, "Träningspuls räknas från din ålder. Fyll i den, så visas dina egna siffror här.")
    else Big(p, "Din maxpuls är ungefär $max slag per minut (räknat från din ålder, $age år).")
    Text(if (max == null) "Fyll i din ålder" else "Ändra ålder", Modifier.padding(bottom = 12.dp).clip(CircleShape).background(p.acc).clickable(role = Role.Button) { WatchState.guide = -1; js("hlInfo('me')") }.padding(horizontal = 18.dp, vertical = 10.dp),
        color = p.onAcc, fontFamily = p.font, fontWeight = FontWeight.Bold, fontSize = 15.sp)
    val m = (max ?: 185).toFloat()
    Scale(p, listOf(Zone(m * .3f, m * .5f, BLUE, "Vila"), Zone(m * .5f, m * .7f, GREEN, "Lätt"), Zone(m * .7f, m * .85f, YELLOW, "Hård"), Zone(m * .85f, m, RED, "Max")), m * .3f, m,
        now?.toFloat(), listOf((m * .5f).toInt(), (m * .7f).toInt(), (m * .85f).toInt(), m.toInt()), "slag/min", if (now != null) "Senast: $now" else null)
    Fact(p, GREEN, "Lätt (50–70 %)", "Rask promenad eller lugn cykling. Du kan prata i hela meningar. Bra för hälsan och kan göras varje dag.")
    Fact(p, YELLOW, "Hård (70–85 %)", "Jogging eller tung träning. Du blir andfådd och kan bara säga korta meningar. Bygger kondition.")
    Fact(p, RED, "Max (över 85 %)", "Spurt. Bara korta stunder. Känner du tryck över bröstet eller yrsel: sluta direkt.")
    Fact(p, p.ink.copy(alpha = .0f), "Hur mycket?", "Vuxna mår bra av minst 150 minuter lätt eller 75 minuter hård träning i veckan, enligt Folkhälsomyndigheten och WHO.")
}

// ---------- byggstenar ----------

@Composable
private fun Big(p: Pal, t: String) {
    Text(t, color = p.ink, fontFamily = p.font, fontSize = 19.sp, fontWeight = FontWeight.SemiBold, lineHeight = 25.sp, modifier = Modifier.padding(bottom = 12.dp))
}

@Composable
private fun How(p: Pal, icon: Int, t: String, d: String) {
    Row(Modifier.padding(bottom = 12.dp).fillMaxWidth().clip(RoundedCornerShape(maxOf(p.r, 12.dp))).background(p.dim.copy(alpha = .1f)).padding(14.dp)) {
        Box(Modifier.padding(end = 12.dp).size(40.dp).clip(CircleShape).background(p.acc.copy(alpha = .18f)), contentAlignment = Alignment.Center) { GIcon(icon, p.ink) }
        Column { Text(t, color = p.ink, fontFamily = p.font, fontWeight = FontWeight.Bold, fontSize = 16.sp); Text(d, color = p.ink.copy(alpha = .85f), fontSize = 14.sp, lineHeight = 19.sp) }
    }
}

@Composable
private fun Fact(p: Pal, c: Color, t: String, d: String) {
    Row(Modifier.padding(top = 10.dp), verticalAlignment = Alignment.Top) {
        if (c.alpha > 0f) Box(Modifier.padding(top = 4.dp, end = 10.dp).size(12.dp).clip(CircleShape).background(c))
        Column { Text(t, color = p.ink, fontWeight = FontWeight.Bold, fontSize = 15.sp); Text(d, color = p.ink.copy(alpha = .85f), fontSize = 14.sp, lineHeight = 19.sp) }
    }
}

/** Färgskala med zoner och en markör som glider in till ditt värde. */
@Composable
private fun Scale(p: Pal, zones: List<Zone>, lo: Float, hi: Float, v: Float?, ticks: List<Int>, unit: String, note: String? = null) {
    val target = v?.let { ((it.coerceIn(lo, hi) - lo) / (hi - lo)) } ?: -1f
    val anim = remember { Animatable(0f) }
    LaunchedEffect(target) { if (target >= 0) anim.animateTo(target, spring(dampingRatio = .7f, stiffness = 120f)) }
    val zone = v?.let { x -> zones.lastOrNull { x >= it.from } ?: zones.first() }
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(maxOf(p.r, 12.dp))).background(p.dim.copy(alpha = .1f)).padding(14.dp)) {
        if (zone != null) Row(verticalAlignment = Alignment.CenterVertically) {
            Text(fmtN(v.toInt()), color = p.ink, fontFamily = p.font, fontSize = 30.sp, fontWeight = FontWeight.Bold)
            Text(" $unit", color = p.dim, fontSize = 14.sp, modifier = Modifier.padding(end = 10.dp))
            Text(zone.label, Modifier.clip(CircleShape).background(zone.col).padding(horizontal = 10.dp, vertical = 3.dp), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        }
        if (note != null) Text(note, color = p.dim, fontSize = 12.sp)
        Spacer(Modifier.height(10.dp))
        val ink = p.ink
        Canvas(Modifier.fillMaxWidth().height(46.dp)) {
            val w = size.width; val barY = 18.dp.toPx(); val bh = 14.dp.toPx(); val gap = 3.dp.toPx()
            zones.forEach { z ->
                val x0 = (z.from - lo) / (hi - lo) * w; val x1 = (z.to - lo) / (hi - lo) * w
                drawRoundRect(z.col, Offset(x0 + gap / 2, barY), Size((x1 - x0 - gap).coerceAtLeast(1f), bh), CornerRadius(bh / 2))
            }
            if (target >= 0) {
                val x = anim.value * w
                val path = Path().apply { moveTo(x, barY - 2.dp.toPx()); lineTo(x - 8.dp.toPx(), barY - 14.dp.toPx()); lineTo(x + 8.dp.toPx(), barY - 14.dp.toPx()); close() }
                drawPath(path, ink)
                drawCircle(Color.White, 6.dp.toPx(), Offset(x, barY + bh / 2)); drawCircle(ink, 6.dp.toPx(), Offset(x, barY + bh / 2), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx()))
            }
        }
        BoxWithConstraints(Modifier.fillMaxWidth().height(18.dp)) {
            ticks.forEach { t ->
                val f = ((t - lo) / (hi - lo)).coerceIn(0f, 1f)
                Text(fmtN(t), Modifier.offset(x = (maxWidth * f - 24.dp).coerceIn(0.dp, maxWidth - 48.dp)).width(48.dp), color = p.dim, fontSize = 11.sp, textAlign = TextAlign.Center)
            }
        }
        Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            zones.forEach { z -> Row(verticalAlignment = Alignment.CenterVertically) { Box(Modifier.size(9.dp).clip(CircleShape).background(z.col)); Text(" " + z.label, color = p.ink, fontSize = 12.sp) } }
        }
    }
}

private fun fmtN(n: Int): String = String.format(java.util.Locale.ROOT, "%,d", n).replace(',', ' ')

/** Ritade ikoner i samma linjestil som menyn (2 px linje, runda ändar). */
@Composable
private fun GIcon(k: Int, c: Color) {
    Canvas(Modifier.size(22.dp)) {
        val u = size.width / 24f
        val st = androidx.compose.ui.graphics.drawscope.Stroke(2f * u, cap = StrokeCap.Round, join = StrokeJoin.Round)
        when (k) {
            0 -> { // två fotavtryck
                drawOval(c, Offset(4f * u, 3f * u), Size(6f * u, 9f * u), style = st)
                drawCircle(c, 1.8f * u, Offset(7f * u, 15.5f * u), style = st)
                drawOval(c, Offset(14f * u, 7f * u), Size(6f * u, 9f * u), style = st)
                drawCircle(c, 1.8f * u, Offset(17f * u, 19.5f * u), style = st)
            }
            1 -> { // hjärta med pulslinje
                val h = Path().apply { moveTo(12f * u, 20f * u); cubicTo(3f * u, 14f * u, 2f * u, 8f * u, 6f * u, 5f * u); cubicTo(9f * u, 3f * u, 11f * u, 5f * u, 12f * u, 7f * u); cubicTo(13f * u, 5f * u, 15f * u, 3f * u, 18f * u, 5f * u); cubicTo(22f * u, 8f * u, 21f * u, 14f * u, 12f * u, 20f * u); close() }
                drawPath(h, c, style = st)
                val l = Path().apply { moveTo(6f * u, 12f * u); lineTo(9f * u, 12f * u); lineTo(11f * u, 9f * u); lineTo(13f * u, 15f * u); lineTo(15f * u, 12f * u); lineTo(18f * u, 12f * u) }
                drawPath(l, c, style = st)
            }
            2 -> { // två pilar i en ring: hämtning
                drawArc(c, 200f, 140f, false, Offset(4f * u, 4f * u), Size(16f * u, 16f * u), style = st)
                drawArc(c, 20f, 140f, false, Offset(4f * u, 4f * u), Size(16f * u, 16f * u), style = st)
                val a1 = Path().apply { moveTo(19.5f * u, 4.5f * u); lineTo(19.8f * u, 9f * u); lineTo(15.5f * u, 8.5f * u) }
                val a2 = Path().apply { moveTo(4.5f * u, 19.5f * u); lineTo(4.2f * u, 15f * u); lineTo(8.5f * u, 15.5f * u) }
                drawPath(a1, c, style = st); drawPath(a2, c, style = st)
            }
            else -> { // glödlampa: tips
                drawCircle(c, 6.5f * u, Offset(12f * u, 9.5f * u), style = st)
                drawLine(c, Offset(9.5f * u, 18f * u), Offset(14.5f * u, 18f * u), 2f * u, StrokeCap.Round)
                drawLine(c, Offset(10.5f * u, 21f * u), Offset(13.5f * u, 21f * u), 2f * u, StrokeCap.Round)
                drawLine(c, Offset(12f * u, 16f * u), Offset(12f * u, 12f * u), 2f * u, StrokeCap.Round)
            }
        }
    }
}
