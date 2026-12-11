package com.termux.ultimate.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.termux.ultimate.ai.AiTerminalFix
import com.termux.ultimate.ai.AutoFixLoopEngine
import com.termux.ultimate.ai.GeminiTerminalHelper
import com.termux.ultimate.ui.theme.BloodRed
import com.termux.ultimate.ui.theme.CrimsonSurface
import com.termux.ultimate.ui.theme.PureBlack
import kotlinx.coroutines.launch

@Composable
fun AiHelperScreen(
    lastTerminalOutput: String,
    targetFilePath: String?,
    failedCommand: String?,
    onInjectCommand: (String) -> Unit,
    onBack: () -> Unit
) {
    val helper = remember { GeminiTerminalHelper() }
    val autoFixEngine = remember { AutoFixLoopEngine(helper) }
    val scope = rememberCoroutineScope()

    var issueInput by remember { mutableStateOf(lastTerminalOutput) }
    var isLoading by remember { mutableStateOf(false) }
    var loopStatus by remember { mutableStateOf<String?>(null) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var fixResult by remember { mutableStateOf<AiTerminalFix?>(null) }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedBorderColor = BloodRed,
        unfocusedBorderColor = BloodRed.copy(alpha = 0.4f),
        focusedTextColor = BloodRed,
        unfocusedTextColor = BloodRed,
        cursorColor = BloodRed
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PureBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("AI Helper · Auto-Fix & Re-Run", color = BloodRed, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            OutlinedButton(
                onClick = onBack,
                border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.5f))
            ) {
                Text("Terminal", color = BloodRed)
            }
        }

        if (!targetFilePath.isNullOrBlank() && !failedCommand.isNullOrBlank()) {
            Button(
                onClick = {
                    isLoading = true
                    errorMsg = null
                    scope.launch {
                        val outcome = autoFixEngine.runAutoHealLoop(
                            filePath = targetFilePath,
                            command = failedCommand,
                            initialError = lastTerminalOutput,
                            onStatusUpdate = { status -> loopStatus = status },
                            onExecuteRerun = { cmd -> onInjectCommand(cmd) }
                        )
                        isLoading = false
                        outcome.onFailure { errorMsg = it.message }
                    }
                },
                enabled = !isLoading,
                colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Auto-Fix $targetFilePath & Re-Run")
            }
        }

        loopStatus?.let {
            Text(it, color = BloodRed, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        }

        OutlinedTextField(
            value = issueInput,
            onValueChange = { issueInput = it },
            label = { Text("Paste command error, pkg failure, or config problem", color = BloodRed.copy(alpha = 0.7f)) },
            minLines = 3,
            colors = fieldColors,
            modifier = Modifier.fillMaxWidth()
        )

        Button(
            onClick = {
                if (issueInput.isBlank()) return@Button
                isLoading = true
                errorMsg = null
                scope.launch {
                    val result = helper.analyzeTermuxProblem(issueInput, lastTerminalOutput)
                    isLoading = false
                    result.onSuccess { fixResult = it }
                        .onFailure { errorMsg = it.message }
                }
            },
            enabled = !isLoading,
            colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (isLoading) "Analyzing & Patching..." else "Analyze & Generate Fix")
        }

        errorMsg?.let {
            Text(it, color = BloodRed, fontSize = 12.sp)
        }

        fixResult?.let { fix ->
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, BloodRed.copy(alpha = 0.5f), RoundedCornerShape(8.dp))
                    .background(CrimsonSurface, RoundedCornerShape(8.dp))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("Diagnosis", color = BloodRed, fontWeight = FontWeight.Bold)
                Text(fix.diagnosis, color = BloodRed.copy(alpha = 0.9f), fontSize = 12.sp)

                Spacer(Modifier.height(4.dp))
                Text("Fixed Commands (Tap to Run)", color = BloodRed, fontWeight = FontWeight.Bold)
                fix.commands.forEach { cmd ->
                    OutlinedButton(
                        onClick = { onInjectCommand(cmd) },
                        border = BorderStroke(1.dp, BloodRed),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("$ $cmd", color = BloodRed, fontSize = 12.sp)
                    }
                }

                Text("Step-by-Step Fix", color = BloodRed, fontWeight = FontWeight.Bold)
                fix.steps.forEachIndexed { idx, step ->
                    Text("${idx + 1}. $step", color = BloodRed.copy(alpha = 0.85f), fontSize = 12.sp)
                }
            }
        }
    }
}
