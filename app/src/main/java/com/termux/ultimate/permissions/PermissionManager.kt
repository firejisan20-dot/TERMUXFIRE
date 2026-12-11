package com.termux.ultimate.permissions

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.ContextCompat
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

enum class FileAccessStatus {
    DENIED_OR_SCOPED,
    ALL_FILES_GRANTED
}

class PermissionManager(private val context: Context) {

    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val prefs = EncryptedSharedPreferences.create(
        context,
        "termux_ultimate_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun isFirstLaunchCompleted(): Boolean =
        prefs.getBoolean("first_launch_consent_done", false)

    fun markFirstLaunchCompleted() {
        prefs.edit().putBoolean("first_launch_consent_done", true).apply()
    }

    fun isPhoneAccessDenied(): Boolean =
        prefs.getBoolean("phone_access_denied", true)

    fun denyPhoneAccess() {
        prefs.edit().putBoolean("phone_access_denied", true).apply()
    }

    fun getTypingSoundEnabled(): Boolean =
        prefs.getBoolean("typing_sound_enabled", true)

    fun setTypingSoundEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("typing_sound_enabled", enabled).apply()
    }

    fun isAiGuardEnabled(): Boolean =
        prefs.getBoolean("ai_guard_enabled", true)

    fun setAiGuardEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("ai_guard_enabled", enabled).apply()
    }

    fun getWorkspacePath(): String =
        prefs.getString("workspace_path", "/sdcard/Download/my_bot")
            ?: "/sdcard/Download/my_bot"

    fun saveWorkspacePath(path: String) {
        prefs.edit().putString("workspace_path", path.trim().ifBlank { "/sdcard/Download/my_bot" }).apply()
    }

    fun getFileAccessStatus(): FileAccessStatus {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            if (Environment.isExternalStorageManager()) {
                FileAccessStatus.ALL_FILES_GRANTED
            } else {
                FileAccessStatus.DENIED_OR_SCOPED
            }
        } else {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.WRITE_EXTERNAL_STORAGE
            ) == PackageManager.PERMISSION_GRANTED
            if (granted) FileAccessStatus.ALL_FILES_GRANTED else FileAccessStatus.DENIED_OR_SCOPED
        }
    }

    fun buildManageFileAccessIntent(): Intent {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Intent(
                Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                Uri.parse("package:${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        } else {
            Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }
}
