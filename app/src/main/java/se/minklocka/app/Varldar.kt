package se.minklocka.app

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb

/*
 * Immersiva stilar: Norrsken, Djuphav, Neonstad och Studio har samma 3D-klocka på Klocka-sidan men i olika världar.
 * Djuphav och Neonstad använder Norrskens skärmar i övrigt, med egna färger. Studio är ljus och använder Material i ljust läge.
 */
val Stil.world: String? get() = when (this) { Stil.NORRSKEN -> "norrsken"; Stil.HAV -> "hav"; Stil.NEON -> "neon"; Stil.STUDIO -> "studio"; else -> null }
val Stil.base: Stil get() = when (this) { Stil.HAV, Stil.NEON -> Stil.NORRSKEN; Stil.STUDIO -> Stil.MATERIAL; else -> this }

/** Färgerna som Norrskens skärmar ritas med just nu. */
object Varld {
    var bg by mutableStateOf(Color(0xFF050814))
    var a1 by mutableStateOf(Color(0xFF1DE9B6))
    var a2 by mutableStateOf(Color(0xFF7C4DFF))
    var a3 by mutableStateOf(Color(0xFF2979FF))
    fun set(s: Stil) {
        when (s) {
            Stil.HAV -> { bg = Color(0xFF02223D); a1 = Color(0xFF2EF2C9); a2 = Color(0xFF2A7FFF); a3 = Color(0xFF7FD8FF) }
            Stil.NEON -> { bg = Color(0xFF14002C); a1 = Color(0xFFFF2FD0); a2 = Color(0xFF2EF2FF); a3 = Color(0xFFFFB43C) }
            else -> { bg = Color(0xFF050814); a1 = Color(0xFF1DE9B6); a2 = Color(0xFF7C4DFF); a3 = Color(0xFF2979FF) }
        }
    }
    fun hex(c: Color) = "#%06X".format(c.toArgb() and 0xFFFFFF)
}
