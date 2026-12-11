package com.termux.ultimate

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.KeyEvent
import android.view.MotionEvent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.termux.terminal.TerminalSession
import com.termux.terminal.TerminalSessionClient
import com.termux.ultimate.ai.DetectedTerminalError
import com.termux.ultimate.ai.TerminalErrorWatcher
import com.termux.ultimate.audio.HackerTypingSound
import com.termux.ultimate.overlay.FloatingMonitorService
import com.termux.ultimate.permissions.PermissionManager
import com.termux.ultimate.workspace.ProjectWorkspaceScanner
import com.termux.ultimate.ui.components.ExtraKeysBar
import com.termux.ultimate.ui.screens.AiHelperScreen
import com.termux.ultimate.ui.screens.FirstLaunchPermissionDialog
import com.termux.ultimate.ui.screens.SettingsScreen
import com.termux.ultimate.ui.screens.SplashScreen
import com.termux.ultimate.ui.theme.BloodRed
import com.termux.ultimate.ui.theme.CrimsonSurface
import com.termux.ultimate.ui.theme.PureBlack
import com.termux.ultimate.ui.theme.TermuxUltimateTheme
import com.termux.view.TerminalView
import com.termux.view.TerminalViewClient

enum class ActiveRoute { TERMINAL, AI_HELPER, SETTINGS }

class MainActivity : ComponentActivity() {
    private lateinit var permissionManager: PermissionManager
    private val typingSound = HackerTypingSound()

    private fun minimizeToHomeWithBubble() {
        val canDraw = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this)
        if (!canDraw) {
            startActivity(
                Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName"))
            )
            return
        }
        val svcIntent = Intent(this, FloatingMonitorService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(svcIntent)
        } else {
            startService(svcIntent)
        }
        moveTaskToBack(true)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        permissionManager = PermissionManager(this)
        typingSound.enabled = permissionManager.getTypingSoundEnabled()

        setContent {
            TermuxUltimateTheme {
                var showSplash by remember { mutableStateOf(true) }
                var showFirstLaunchPerm by remember { mutableStateOf(!permissionManager.isFirstLaunchCompleted()) }
                var route by remember { mutableStateOf(ActiveRoute.TERMINAL) }
                var soundOn by remember { mutableStateOf(typingSound.enabled) }
                var aiGuardOn by remember { mutableStateOf(permissionManager.isAiGuardEnabled()) }
                var showAiBubbleCard by remember { mutableStateOf(false) }
                var workspacePath by remember { mutableStateOf(permissionManager.getWorkspacePath()) }
                var showPathDialog by remember { mutableStateOf(false) }
                var pathDraft by remember { mutableStateOf(workspacePath) }
                val scannedEntries = remember(workspacePath) {
                    ProjectWorkspaceScanner.scanEntryFiles(workspacePath)
                }
                var advancedMode by remember { mutableStateOf(true) }
                var ctrlActive by remember { mutableStateOf(false) }
                var altActive by remember { mutableStateOf(false) }
                var activeSession by remember { mutableStateOf<TerminalSession?>(null) }
                var detectedError by remember { mutableStateOf<DetectedTerminalError?>(null) }
                var prefilledAiIssue by remember { mutableStateOf("") }

                if (showSplash) {
                    SplashScreen(onFinished = { showSplash = false })
                    return@TermuxUltimateTheme
                }

                if (showFirstLaunchPerm) {
                    FirstLaunchPermissionDialog(
                        permissionManager = permissionManager,
                        onDismiss = { showFirstLaunchPerm = false }
                    )
                }

                if (showPathDialog) {
                    AlertDialog(
                        onDismissRequest = { showPathDialog = false },
                        containerColor = CrimsonSurface,
                        title = {
                            Text("Set MT Manager Project Path", color = BloodRed, fontWeight = FontWeight.Bold)
                        },
                        text = {
                            OutlinedTextField(
                                value = pathDraft,
                                onValueChange = { pathDraft = it },
                                label = { Text("Folder Path", color = BloodRed) },
                                singleLine = true
                            )
                        },
                        confirmButton = {
                            Button(
                                onClick = {
                                    workspacePath = pathDraft.trim().ifBlank { "/sdcard/Download/my_bot" }
                                    permissionManager.saveWorkspacePath(workspacePath)
                                    showPathDialog = false
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack)
                            ) { Text("Load Main Files") }
                        },
                        dismissButton = {
                            OutlinedButton(
                                onClick = { showPathDialog = false },
                                border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.6f))
                            ) { Text("Cancel", color = BloodRed) }
                        }
                    )
                }

                // Automatic Error Popup (only shown when AI Guard is ON): Allow or Deny
                detectedError?.let { err ->
                    AlertDialog(
                        onDismissRequest = { detectedError = null },
                        containerColor = CrimsonSurface,
                        title = {
                            Text("Error Detected — AI Fix?", color = BloodRed, fontWeight = FontWeight.Bold)
                        },
                        text = {
                            Text(
                                "Command failed: ${err.command}\n\nShould AI fix this file and re-run it automatically, or will you fix it yourself?",
                                color = BloodRed.copy(alpha = 0.9f),
                                fontSize = 12.sp
                            )
                        },
                        confirmButton = {
                            Button(
                                onClick = {
                                    prefilledAiIssue = "Command '${err.command}' failed:\n${err.errorSnippet}"
                                    detectedError = null
                                    route = ActiveRoute.AI_HELPER
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack)
                            ) {
                                Text("Allow")
                            }
                        },
                        dismissButton = {
                            OutlinedButton(
                                onClick = { detectedError = null },
                                border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.6f))
                            ) {
                                Text("Deny", color = BloodRed)
                            }
                        }
                    )
                }

                when (route) {
                    ActiveRoute.AI_HELPER -> AiHelperScreen(
                        lastTerminalOutput = prefilledAiIssue.ifBlank {
                            activeSession?.emulator?.screen?.transcriptText ?: ""
                        },
                        targetFilePath = "$workspacePath/app.py",
                        failedCommand = "python3 app.py",
                        onInjectCommand = { cmd ->
                            activeSession?.write("$cmd\n")
                            route = ActiveRoute.TERMINAL
                        },
                        onBack = { route = ActiveRoute.TERMINAL }
                    )

                    ActiveRoute.SETTINGS -> SettingsScreen(
                        permissionManager = permissionManager,
                        typingSoundEnabled = soundOn,
                        onToggleTypingSound = { enabled ->
                            soundOn = enabled
                            typingSound.enabled = enabled
                            permissionManager.setTypingSoundEnabled(enabled)
                        },
                        advancedMode = advancedMode,
                        onToggleAdvancedMode = { advancedMode = it },
                        onBack = { route = ActiveRoute.TERMINAL }
                    )

                    ActiveRoute.TERMINAL -> Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(PureBlack)
                    ) {
                        Column(modifier = Modifier.fillMaxSize()) {
                            // On-Screen Quick Tools Strip (AI Helper Floating Toggle, Folder, Minimize Bubble, Perms, Settings)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                OutlinedButton(
                                    onClick = { showAiBubbleCard = !showAiBubbleCard },
                                    border = BorderStroke(1.dp, if (aiGuardOn) BloodRed else BloodRed.copy(alpha = 0.45f))
                                ) {
                                    Text(
                                        text = if (aiGuardOn) "AI: ON" else "AI: OFF",
                                        color = BloodRed,
                                        fontSize = 11.sp
                                    )
                                }

                                OutlinedButton(
                                    onClick = {
                                        pathDraft = workspacePath
                                        showPathDialog = true
                                    },
                                    border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.7f))
                                ) { Text("MT Path", color = BloodRed, fontSize = 11.sp) }

                                OutlinedButton(
                                    onClick = { minimizeToHomeWithBubble() },
                                    border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.7f))
                                ) { Text("Minimize", color = BloodRed, fontSize = 11.sp) }

                                OutlinedButton(
                                    onClick = { showFirstLaunchPerm = true },
                                    border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.5f))
                                ) { Text("Perms", color = BloodRed, fontSize = 11.sp) }

                                OutlinedButton(
                                    onClick = { route = ActiveRoute.SETTINGS },
                                    border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.5f))
                                ) { Text("Settings", color = BloodRed, fontSize = 11.sp) }
                            }

                            // Floating 1-Tap Main Files & Easy Command Tools Bar
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(rememberScrollState())
                                    .background(CrimsonSurface)
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                scannedEntries.forEach { entry ->
                                    Button(
                                        onClick = { activeSession?.write("${entry.command}\n") },
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = BloodRed,
                                            contentColor = PureBlack
                                        )
                                    ) {
                                        Text(entry.label, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                                ProjectWorkspaceScanner.EASY_COMMANDS.forEach { tool ->
                                    OutlinedButton(
                                        onClick = { activeSession?.write("${tool.command}\n") },
                                        border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.55f))
                                    ) {
                                        Text(tool.label, color = BloodRed, fontSize = 10.sp)
                                    }
                                }
                            }

                            // Native Termux TerminalView Host wired with live shell session
                            AndroidView(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxWidth()
                                    .background(PureBlack),
                                factory = { ctx ->
                                    lateinit var termView: TerminalView
                                    val sessionClient = object : TerminalSessionClient {
                                        override fun onTextChanged(changedSession: TerminalSession) {
                                            termView.onScreenUpdated()
                                        }
                                        override fun onTitleChanged(changedSession: TerminalSession) {}
                                        override fun onSessionFinished(finishedSession: TerminalSession) {}
                                        override fun onCopyTextToClipboard(session: TerminalSession, text: String?) {}
                                        override fun onPasteTextFromClipboard(session: TerminalSession?) {}
                                        override fun onBell(session: TerminalSession) {}
                                        override fun onColorsChanged(session: TerminalSession) {
                                            termView.onScreenUpdated()
                                        }
                                        override fun onTerminalCursorStateChange(state: Boolean) {}
                                        override fun getTerminalCursorStyle(): Int = 0
                                        override fun logError(tag: String?, message: String?) {}
                                        override fun logWarn(tag: String?, message: String?) {}
                                        override fun logInfo(tag: String?, message: String?) {}
                                        override fun logDebug(tag: String?, message: String?) {}
                                        override fun logVerbose(tag: String?, message: String?) {}
                                        override fun logStackTraceWithMessage(tag: String?, message: String?, e: Exception?) {}
                                        override fun logStackTrace(tag: String?, e: Exception?) {}
                                    }

                                    val session = TerminalSession(
                                        "/system/bin/sh",
                                        ctx.filesDir.absolutePath,
                                        emptyArray(),
                                        arrayOf("TERM=xterm-256color", "HOME=${ctx.filesDir.absolutePath}"),
                                        2000,
                                        sessionClient
                                    )
                                    activeSession = session

                                    termView = TerminalView(ctx, null).apply {
                                        setBackgroundColor(android.graphics.Color.BLACK)
                                        setTextSize(32)
                                        attachSession(session)
                                        setTerminalViewClient(object : TerminalViewClient {
                                            override fun onScale(scale: Float): Float = scale
                                            override fun onSingleTapUp(e: MotionEvent) {
                                                requestFocus()
                                            }
                                            override fun shouldBackButtonBeMappedToEscape(): Boolean = false
                                            override fun shouldEnforceCharBasedInput(): Boolean = false
                                            override fun shouldUseCtrlSpaceWorkaround(): Boolean = false
                                            override fun isTerminalViewSelected(): Boolean = true
                                            override fun copyModeChanged(copyMode: Boolean) {}
                                            override fun onKeyDown(keyCode: Int, e: KeyEvent, s: TerminalSession?): Boolean {
                                                typingSound.playKeyClick(keyCode == KeyEvent.KEYCODE_ENTER)
                                                if (keyCode == KeyEvent.KEYCODE_ENTER && aiGuardOn) {
                                                    val transcript = s?.emulator?.screen?.transcriptText.orEmpty()
                                                    TerminalErrorWatcher.inspectOutput("terminal command", transcript)?.let {
                                                        detectedError = it
                                                    }
                                                }
                                                return false
                                            }
                                            override fun onKeyUp(keyCode: Int, e: KeyEvent): Boolean = false
                                            override fun onLongPress(event: MotionEvent): Boolean = false
                                            override fun readControlKey(): Boolean = ctrlActive
                                            override fun readAltKey(): Boolean = altActive
                                            override fun readShiftKey(): Boolean = false
                                            override fun readFnKey(): Boolean = false
                                            override fun onCodePoint(codePoint: Int, ctrlDown: Boolean, s: TerminalSession?): Boolean {
                                                typingSound.playKeyClick(false)
                                                return false
                                            }
                                            override fun onEmulatorSet() {}
                                            override fun logError(tag: String?, message: String?) {}
                                            override fun logWarn(tag: String?, message: String?) {}
                                            override fun logInfo(tag: String?, message: String?) {}
                                            override fun logDebug(tag: String?, message: String?) {}
                                            override fun logVerbose(tag: String?, message: String?) {}
                                            override fun logStackTraceWithMessage(tag: String?, message: String?, e: Exception?) {}
                                            override fun logStackTrace(tag: String?, e: Exception?) {}
                                        })
                                    }
                                    termView
                                }
                            )

                            // Always-accessible Red-Black Extra Keys Bar
                            ExtraKeysBar(
                                ctrlActive = ctrlActive,
                                altActive = altActive,
                                onKeyPress = { spec ->
                                    typingSound.playKeyClick(spec.isModifier)
                                    when (spec.code) {
                                        "CTRL" -> ctrlActive = !ctrlActive
                                        "ALT" -> altActive = !altActive
                                        "ESC" -> activeSession?.write("\u001B")
                                        "TAB" -> activeSession?.write("\t")
                                        "UP" -> activeSession?.write("\u001B[A")
                                        "DOWN" -> activeSession?.write("\u001B[B")
                                        "RIGHT" -> activeSession?.write("\u001B[C")
                                        "LEFT" -> activeSession?.write("\u001B[D")
                                        else -> activeSession?.write(spec.code)
                                    }
                                }
                            )
                        }

                        // Circular Floating AI Helper Bubble Card right on the Terminal screen
                        if (showAiBubbleCard) {
                            Column(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(top = 52.dp, end = 12.dp)
                                    .widthIn(max = 270.dp),
                                horizontalAlignment = Alignment.End,
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(48.dp)
                                        .background(PureBlack, CircleShape)
                                        .border(2.dp, BloodRed, CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = if (aiGuardOn) "AI ON" else "OFF",
                                        color = BloodRed,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                }

                                Column(
                                    modifier = Modifier
                                        .background(CrimsonSurface, RoundedCornerShape(14.dp))
                                        .border(1.5.dp, BloodRed, RoundedCornerShape(14.dp))
                                        .padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "AI Auto-Guard",
                                            color = BloodRed,
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Switch(
                                            checked = aiGuardOn,
                                            onCheckedChange = { enabled ->
                                                aiGuardOn = enabled
                                                permissionManager.setAiGuardEnabled(enabled)
                                            },
                                            colors = SwitchDefaults.colors(
                                                checkedThumbColor = PureBlack,
                                                checkedTrackColor = BloodRed
                                            )
                                        )
                                    }

                                    Text(
                                        text = if (aiGuardOn) {
                                            "Active: Errors will trigger an Allow / Deny popup to auto-fix & re-run."
                                        } else {
                                            "Paused: Errors stay manual in the terminal."
                                        },
                                        color = BloodRed.copy(alpha = 0.85f),
                                        fontSize = 11.sp
                                    )

                                    Text(
                                        text = "Gemini Engine: Connected via BuildConfig",
                                        color = BloodRed.copy(alpha = 0.7f),
                                        fontSize = 10.sp
                                    )

                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(
                                            onClick = {
                                                showAiBubbleCard = false
                                                route = ActiveRoute.AI_HELPER
                                            },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = BloodRed,
                                                contentColor = PureBlack
                                            )
                                        ) { Text("AI Log", fontSize = 11.sp) }

                                        OutlinedButton(
                                            onClick = { showAiBubbleCard = false },
                                            border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.6f))
                                        ) { Text("Close", color = BloodRed, fontSize = 11.sp) }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
