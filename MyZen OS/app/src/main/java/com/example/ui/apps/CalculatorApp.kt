package com.example.ui.apps

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.LocalWinOsPalette
import java.text.DecimalFormat
import kotlin.math.sqrt

@Composable
fun CalculatorApp() {
    val palette = LocalWinOsPalette.current
    var display by remember { mutableStateOf("0") }
    var expression by remember { mutableStateOf("") }
    var pendingOp by remember { mutableStateOf<String?>(null) }
    var accumulator by remember { mutableStateOf<Double?>(null) }
    var resetOnNextDigit by remember { mutableStateOf(false) }

    fun formatNum(value: Double): String {
        if (value.isNaN() || value.isInfinite()) return "Error"
        val df = DecimalFormat("0.##########")
        return df.format(value)
    }

    fun applyOp(a: Double, b: Double, op: String): Double = when (op) {
        "+" -> a + b
        "−" -> a - b
        "×" -> a * b
        "÷" -> if (b == 0.0) Double.NaN else a / b
        else -> b
    }

    fun onDigit(d: String) {
        if (display == "Error") display = "0"
        if (resetOnNextDigit) {
            display = if (d == ".") "0." else d
            resetOnNextDigit = false
        } else if (d == ".") {
            if (!display.contains(".")) display += "."
        } else {
            display = if (display == "0") d else (display + d).take(14)
        }
    }

    fun onOperator(op: String) {
        val current = display.toDoubleOrNull() ?: 0.0
        val acc = accumulator
        if (acc != null && pendingOp != null && !resetOnNextDigit) {
            val res = applyOp(acc, current, pendingOp!!)
            accumulator = res
            display = formatNum(res)
        } else {
            accumulator = current
        }
        pendingOp = op
        expression = "${formatNum(accumulator ?: 0.0)} $op"
        resetOnNextDigit = true
    }

    fun onEquals() {
        val current = display.toDoubleOrNull() ?: return
        val acc = accumulator ?: return
        val op = pendingOp ?: return
        val res = applyOp(acc, current, op)
        expression = "${formatNum(acc)} $op ${formatNum(current)} ="
        display = formatNum(res)
        accumulator = null
        pendingOp = null
        resetOnNextDigit = true
    }

    val rows = listOf(
        listOf("%", "CE", "C", "⌫"),
        listOf("1/x", "x²", "√x", "÷"),
        listOf("7", "8", "9", "×"),
        listOf("4", "5", "6", "−"),
        listOf("1", "2", "3", "+"),
        listOf("±", "0", ".", "="),
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.windowBg)
            .padding(12.dp),
    ) {
        Text("Standard", color = palette.textSecondary, fontSize = 13.sp, fontWeight = FontWeight.Medium)
        Spacer(Modifier.height(10.dp))

        // Display area
        Column(
            horizontalAlignment = Alignment.End,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 6.dp, vertical = 12.dp),
        ) {
            Text(
                expression,
                color = palette.textSecondary,
                fontSize = 13.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                display,
                color = palette.textPrimary,
                fontSize = 40.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.End,
                modifier = Modifier.fillMaxWidth().testTag("calc_display"),
            )
        }

        Spacer(Modifier.height(8.dp))

        Column(verticalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.weight(1f)) {
            rows.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.weight(1f).fillMaxWidth()) {
                    row.forEach { key ->
                        val isEquals = key == "="
                        val isDigit = key.all { it.isDigit() } || key == "." || key == "±"
                        val bg = when {
                            isEquals -> palette.accent
                            isDigit -> palette.windowCard
                            else -> palette.windowSidebar
                        }
                        val fg = if (isEquals) palette.onAccent else palette.textPrimary
                        Surface(
                            onClick = {
                                when (key) {
                                    "C" -> {
                                        display = "0"
                                        expression = ""
                                        accumulator = null
                                        pendingOp = null
                                        resetOnNextDigit = false
                                    }
                                    "CE" -> display = "0"
                                    "⌫" -> display = if (display.length > 1) display.dropLast(1) else "0"
                                    "±" -> display = formatNum((display.toDoubleOrNull() ?: 0.0) * -1)
                                    "%" -> display = formatNum((display.toDoubleOrNull() ?: 0.0) / 100.0)
                                    "1/x" -> {
                                        val v = display.toDoubleOrNull() ?: 0.0
                                        display = if (v == 0.0) "Error" else formatNum(1.0 / v)
                                    }
                                    "x²" -> {
                                        val v = display.toDoubleOrNull() ?: 0.0
                                        display = formatNum(v * v)
                                    }
                                    "√x" -> {
                                        val v = display.toDoubleOrNull() ?: 0.0
                                        display = if (v < 0.0) "Error" else formatNum(sqrt(v))
                                    }
                                    "+", "−", "×", "÷" -> onOperator(key)
                                    "=" -> onEquals()
                                    else -> onDigit(key)
                                }
                            },
                            shape = RoundedCornerShape(6.dp),
                            color = bg,
                            border = BorderStroke(0.5.dp, if (isEquals) palette.accent else palette.windowStroke),
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxSize()
                                .pointerHoverIcon(PointerIcon.Hand),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    key,
                                    color = fg,
                                    fontSize = if (isDigit) 18.sp else 15.sp,
                                    fontWeight = if (isEquals || isDigit) FontWeight.SemiBold else FontWeight.Normal,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
