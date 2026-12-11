package com.termux.ultimate.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.termux.ultimate.ui.theme.BloodRed
import com.termux.ultimate.ui.theme.CrimsonSurface
import com.termux.ultimate.ui.theme.PureBlack

data class ExtraKeySpec(
    val label: String,
    val code: String,
    val isModifier: Boolean = false
)

private val RowOne = listOf(
    ExtraKeySpec("ESC", "ESC"),
    ExtraKeySpec("/", "/"),
    ExtraKeySpec("-", "-"),
    ExtraKeySpec("HOME", "HOME"),
    ExtraKeySpec("↑", "UP"),
    ExtraKeySpec("END", "END"),
    ExtraKeySpec("PGUP", "PGUP")
)

private val RowTwo = listOf(
    ExtraKeySpec("TAB", "TAB"),
    ExtraKeySpec("CTRL", "CTRL", isModifier = true),
    ExtraKeySpec("ALT", "ALT", isModifier = true),
    ExtraKeySpec("←", "LEFT"),
    ExtraKeySpec("↓", "DOWN"),
    ExtraKeySpec("→", "RIGHT"),
    ExtraKeySpec("PGDN", "PGDN")
)

@Composable
fun ExtraKeysBar(
    ctrlActive: Boolean,
    altActive: Boolean,
    onKeyPress: (ExtraKeySpec) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(PureBlack)
            .border(BorderStroke(1.dp, BloodRed.copy(alpha = 0.35f)))
            .padding(horizontal = 6.dp, vertical = 6.dp),
        verticalArrangement = Arrangement.spacedBy(5.dp)
    ) {
        listOf(RowOne, RowTwo).forEach { row ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                row.forEach { key ->
                    val isActive = (key.code == "CTRL" && ctrlActive) || (key.code == "ALT" && altActive)
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(34.dp)
                            .clip(RoundedCornerShape(4.dp))
                            .background(if (isActive) Color(0xFF450000) else CrimsonSurface)
                            .border(
                                width = 1.dp,
                                color = if (isActive) BloodRed else BloodRed.copy(alpha = 0.45f),
                                shape = RoundedCornerShape(4.dp)
                            )
                            .clickable { onKeyPress(key) },
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = key.label,
                            color = BloodRed,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 11.sp,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}
