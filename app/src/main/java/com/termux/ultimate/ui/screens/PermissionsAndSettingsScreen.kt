package com.termux.ultimate.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.termux.ultimate.permissions.FileAccessStatus
import com.termux.ultimate.permissions.PermissionManager
import com.termux.ultimate.ui.theme.BloodRed
import com.termux.ultimate.ui.theme.CrimsonSurface
import com.termux.ultimate.ui.theme.PureBlack

@Composable
fun FirstLaunchPermissionDialog(
    permissionManager: PermissionManager,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = CrimsonSurface,
        title = {
            Text("Permission Control", color = BloodRed, fontWeight = FontWeight.Bold)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    "Termux Ultimate gives you explicit control over device permissions. Phone state & call access are disabled by default.",
                    color = BloodRed.copy(alpha = 0.9f),
                    fontSize = 12.sp
                )
                Button(
                    onClick = {
                        permissionManager.denyPhoneAccess()
                        permissionManager.markFirstLaunchCompleted()
                        onDismiss()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Deny Phone Access")
                }
                OutlinedButton(
                    onClick = {
                        context.startActivity(permissionManager.buildManageFileAccessIntent())
                    },
                    border = BorderStroke(1.dp, BloodRed),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Manage File Access", color = BloodRed)
                }
            }
        },
        confirmButton = {
            OutlinedButton(
                onClick = {
                    permissionManager.markFirstLaunchCompleted()
                    onDismiss()
                },
                border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.6f))
            ) {
                Text("Continue to Terminal", color = BloodRed)
            }
        }
    )
}

@Composable
fun SettingsScreen(
    permissionManager: PermissionManager,
    typingSoundEnabled: Boolean,
    onToggleTypingSound: (Boolean) -> Unit,
    advancedMode: Boolean,
    onToggleAdvancedMode: (Boolean) -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val fileStatus = permissionManager.getFileAccessStatus()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PureBlack)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Settings & Permissions", color = BloodRed, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            OutlinedButton(onClick = onBack, border = BorderStroke(1.dp, BloodRed)) {
                Text("Done", color = BloodRed)
            }
        }

        // Permission Control Panel
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, BloodRed.copy(alpha = 0.45f), RoundedCornerShape(8.dp))
                .background(CrimsonSurface, RoundedCornerShape(8.dp))
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text("Permission Control Panel", color = BloodRed, fontWeight = FontWeight.Bold)
            Text(
                "Phone Access: ${if (permissionManager.isPhoneAccessDenied()) "DENIED (Locked)" else "Default"}\nFile Access: ${if (fileStatus == FileAccessStatus.ALL_FILES_GRANTED) "All Files Granted" else "Scoped / Denied"}",
                color = BloodRed.copy(alpha = 0.85f),
                fontSize = 12.sp
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = { permissionManager.denyPhoneAccess() },
                    colors = ButtonDefaults.buttonColors(containerColor = BloodRed, contentColor = PureBlack),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Deny Phone Access", fontSize = 11.sp)
                }
                OutlinedButton(
                    onClick = { context.startActivity(permissionManager.buildManageFileAccessIntent()) },
                    border = BorderStroke(1.dp, BloodRed),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Manage File Access", color = BloodRed, fontSize = 11.sp)
                }
            }
        }

        // Hacker Typing Sound Toggle
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, BloodRed.copy(alpha = 0.35f), RoundedCornerShape(8.dp))
                .padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text("Hacker Typing Sound", color = BloodRed, fontWeight = FontWeight.SemiBold)
                Text("Mechanical tuk-tuk-tuk key clicks", color = BloodRed.copy(alpha = 0.7f), fontSize = 11.sp)
            }
            Switch(
                checked = typingSoundEnabled,
                onCheckedChange = onToggleTypingSound,
                colors = SwitchDefaults.colors(checkedThumbColor = PureBlack, checkedTrackColor = BloodRed)
            )
        }

        // CLI / Advanced Mode Toggle
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, BloodRed.copy(alpha = 0.35f), RoundedCornerShape(8.dp))
                .padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text("Advanced Modding Tools", color = BloodRed, fontWeight = FontWeight.SemiBold)
                Text("Show XML, Smali & APK patch exporter", color = BloodRed.copy(alpha = 0.7f), fontSize = 11.sp)
            }
            Switch(
                checked = advancedMode,
                onCheckedChange = onToggleAdvancedMode,
                colors = SwitchDefaults.colors(checkedThumbColor = PureBlack, checkedTrackColor = BloodRed)
            )
        }
    }
}
