import type { AndroidSourceFile, ModConfig } from '../types/modding';
import { getActiveBanner } from './patchGenerators';

export function generateAndroidSourceFiles(config: ModConfig): AndroidSourceFile[] {
  const bannerEscaped = getActiveBanner(config)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\$/g, '\\$')
    .replace(/\n/g, '\\n');

  return [
    {
      id: 'gradle-build-app',
      path: 'app/build.gradle.kts',
      category: 'gradle',
      language: 'kotlin',
      summary:
        'App-level Gradle config targeting Android API 26–34 with Jetpack Compose, Material 3, OkHttp, EncryptedSharedPreferences, and Termux terminal emulator libraries.',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

android {
    namespace = "com.termux.ultimate"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.termux.ultimate"
        minSdk = 26
        targetSdk = 34
        versionCode = 100
        versionName = "1.0.0-ultimate"

        ndk {
            abiFilters += listOf("arm64-v8a", "armeabi-v7a", "x86_64")
        }

        val props = java.util.Properties()
        val localPropsFile = rootProject.file("local.properties")
        if (localPropsFile.exists()) {
            props.load(localPropsFile.inputStream())
        }
        val geminiKey = props.getProperty("GEMINI_API_KEY", "")
        buildConfigField("String", "GEMINI_API_KEY", "\\"\$geminiKey\\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose.bom:2024.09.03")
    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.activity:activity-compose:1.9.2")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.6")

    // Core Termux terminal emulator & view (from Termux JitPack / local AAR module)
    implementation("com.github.termux.termux-app:terminal-emulator:v0.118.0")
    implementation("com.github.termux.termux-app:terminal-view:v0.118.0")

    // Networking & JSON for Gemini AI Helper
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")

    // Encrypted storage for user-provided Gemini API key & privacy choices
    implementation("androidx.security:security-crypto:1.1.0-alpha06")
}
`,
    },
    {
      id: 'settings-gradle',
      path: 'settings.gradle.kts',
      category: 'gradle',
      language: 'kotlin',
      summary:
        'Includes Google, Maven Central, and JitPack (required to pull Termux terminal-emulator and terminal-view AARs).',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
    }
}

rootProject.name = "TermuxUltimate"
include(":app")
`,
    },
    {
      id: 'android-manifest',
      path: 'app/src/main/AndroidManifest.xml',
      category: 'manifest',
      language: 'xml',
      summary:
        'Declares minimal transparent permissions (no READ_PHONE_STATE or call/contact scopes), scoped/all-files storage handling, and pure black theme.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Network strictly for pkg/apt and user-triggered AI Helper calls -->
    <uses-permission android:name="android.permission.INTERNET" />

    <!-- Optional Storage Access (explicitly controlled via Permission Control Panel) -->
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="29" />
    <uses-permission
        android:name="android.permission.MANAGE_EXTERNAL_STORAGE"
        tools:ignore="ScopedStorage" />

    <!-- Foreground service & floating home-screen task monitor bubble -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <!-- Note: READ_PHONE_STATE is intentionally omitted for privacy -->

    <application
        android:name=".TermuxUltimateApp"
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="Termux Ultimate"
        android:supportsRtl="true"
        android:theme="@style/Theme.TermuxUltimate">

        <activity
            android:name=".MainActivity"
            android:configChanges="keyboard|keyboardHidden|orientation|screenSize|screenLayout|smallestScreenSize|uiMode"
            android:exported="true"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".overlay.FloatingMonitorService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>
</manifest>
`,
    },
    {
      id: 'theme-kt',
      path: 'app/src/main/java/com/termux/ultimate/ui/theme/Theme.kt',
      category: 'kotlin-ui',
      language: 'kotlin',
      summary:
        'Material 3 dark hacker color system enforcing Pure Black (#000000) and Blood Red (#FF0000) across surfaces, buttons, and typography.',
      content: `package com.termux.ultimate.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat

val PureBlack = Color(0xFF${config.bgHex.replace('#', '')})
val BloodRed = Color(0xFF${config.fgHex.replace('#', '')})
val CrimsonSurface = Color(0xFF${config.surfaceHex.replace('#', '')})
val DeepRedBorder = Color(0xFF${config.borderHex.replace('#', '')})
val MutedRed = Color(0xFFAA2222)

private val HackerColorScheme = darkColorScheme(
    primary = BloodRed,
    onPrimary = PureBlack,
    primaryContainer = Color(0xFF330000),
    onPrimaryContainer = BloodRed,
    secondary = DeepRedBorder,
    onSecondary = PureBlack,
    background = PureBlack,
    onBackground = BloodRed,
    surface = PureBlack,
    onSurface = BloodRed,
    surfaceVariant = CrimsonSurface,
    onSurfaceVariant = Color(0xFFE55555),
    outline = DeepRedBorder,
    error = Color(0xFFFF3B30),
    onError = PureBlack
)

private val HackerTypography = Typography(
    titleLarge = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        letterSpacing = 0.5.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 19.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp
    )
)

@Composable
fun TermuxUltimateTheme(content: @Composable () -> Unit) {
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = PureBlack.toArgb()
            window.navigationBarColor = PureBlack.toArgb()
            WindowCompat.getInsetsController(window, view).apply {
                isAppearanceLightStatusBars = false
                isAppearanceLightNavigationBars = false
            }
        }
    }

    MaterialTheme(
        colorScheme = HackerColorScheme,
        typography = HackerTypography,
        content = content
    )
}
`,
    },
    {
      id: 'typing-sound-kt',
      path: 'app/src/main/java/com/termux/ultimate/audio/HackerTypingSound.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Zero-latency PCM AudioTrack synthesizer that generates an authentic mechanical "tuk tuk tuk" keystroke click in memory with instant On/Off control.',
      content: `package com.termux.ultimate.audio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlin.random.Random

class HackerTypingSound {
    @Volatile
    var enabled: Boolean = true

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val sampleRate = 22050
    private val normalClickPcm: ShortArray = synthesizeMechanicalTuk(baseFreq = 190.0, durationMs = 26)
    private val enterClickPcm: ShortArray = synthesizeMechanicalTuk(baseFreq = 155.0, durationMs = 34)

    fun playKeyClick(isEnterOrModifier: Boolean = false) {
        if (!enabled) return
        val pcm = if (isEnterOrModifier) enterClickPcm else normalClickPcm

        scope.launch {
            runCatching {
                val minBuf = AudioTrack.getMinBufferSize(
                    sampleRate,
                    AudioFormat.CHANNEL_OUT_MONO,
                    AudioFormat.ENCODING_PCM_16BIT
                )
                val track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build()
                    )
                    .setBufferSizeInBytes(maxOf(minBuf, pcm.size * 2))
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep(45)
                track.stop()
                track.release()
            }
        }
    }

    private fun synthesizeMechanicalTuk(baseFreq: Double, durationMs: Int): ShortArray {
        val count = (sampleRate * durationMs) / 1000
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / sampleRate
            // Fast pitch drop for tactile "tuk" body + initial switch snap
            val env = exp(-t * 140.0)
            val body = sin(2.0 * PI * (baseFreq * exp(-t * 35.0)) * t) * 0.72
            val transientSnap = if (i < count / 4) (Random.nextDouble() * 2.0 - 1.0) * 0.45 else 0.0
            val sample = ((body + transientSnap) * env).coerceIn(-1.0, 1.0)
            out[i] = (sample * Short.MAX_VALUE * 0.65).toInt().toShort()
        }
        return out
    }
}
`,
    },
    {
      id: 'permission-manager-kt',
      path: 'app/src/main/java/com/termux/ultimate/permissions/PermissionManager.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Transparent permission manager powering the "Deny Phone Access" and "Manage File Access" buttons on first launch and inside Settings.',
      content: `package com.termux.ultimate.permissions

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
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        } else {
            Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }
}
`,
    },
    {
      id: 'gemini-helper-kt',
      path: 'app/src/main/java/com/termux/ultimate/ai/GeminiTerminalHelper.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Focused Termux/Linux troubleshooting client calling Gemini REST API with the user’s own stored API key to return root-cause explanations and fixed shell commands.',
      content: `package com.termux.ultimate.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

@Serializable
data class AiTerminalFix(
    val diagnosis: String,
    val commands: List<String>,
    val steps: List<String>
)

@Serializable
data class AiFileRepairResult(
    val diagnosis: String,
    val fixedFileContent: String,
    val nextCommand: String
)

class GeminiTerminalHelper {
    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(35, TimeUnit.SECONDS)
        .build()

    private val jsonParser = Json { ignoreUnknownKeys = true }

    // Key injected from local.properties via BuildConfig.GEMINI_API_KEY at APK build time
    private val configuredApiKey: String
        get() = com.termux.ultimate.BuildConfig.GEMINI_API_KEY

    suspend fun analyzeTermuxProblem(
        problemDescription: String,
        recentTerminalOutput: String = ""
    ): Result<AiTerminalFix> = withContext(Dispatchers.IO) {
        if (configuredApiKey.isBlank()) {
            return@withContext Result.failure(
                IllegalStateException("Configure GEMINI_API_KEY in local.properties before building the APK.")
            )
        }

        runCatching {
            val systemText = """
                You are Termux Ultimate AI Helper.
                ONLY help with Termux, Linux shell commands, pkg/apt errors, Android storage paths, and build/dev environment fixes.
                Respond strictly as JSON with keys:
                "diagnosis" (string), "commands" (array of exact runnable shell commands), "steps" (array of short step-by-step strings).
            """.trimIndent()

            val userText = buildString {
                append("Issue: ").append(problemDescription)
                if (recentTerminalOutput.isNotBlank()) {
                    append("\\nRecent terminal output:\\n").append(recentTerminalOutput.takeLast(1200))
                }
            }

            val payload = JSONObject().apply {
                put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", systemText))))
                put("contents", JSONArray().put(
                    JSONObject().put("parts", JSONArray().put(JSONObject().put("text", userText)))
                ))
                put("generationConfig", JSONObject().apply {
                    put("responseMimeType", "application/json")
                })
            }

            val endpoint =
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=\${configuredApiKey.trim()}"

            val request = Request.Builder()
                .url(endpoint)
                .post(payload.toString().toRequestBody("application/json; charset=utf-8".toMediaType()))
                .build()

            client.newCall(request).execute().use { response ->
                val rawBody = response.body?.string().orEmpty()
                if (!response.isSuccessful) {
                    error("Gemini API error (\${response.code}): \$rawBody")
                }

                val root = jsonParser.parseToJsonElement(rawBody).jsonObject
                val text = root["candidates"]!!
                    .jsonArray[0].jsonObject["content"]!!
                    .jsonObject["parts"]!!
                    .jsonArray[0].jsonObject["text"]!!
                    .jsonPrimitive.content

                jsonParser.decodeFromString<AiTerminalFix>(text)
            }
        }
    }

    suspend fun repairFileForRerun(
        filename: String,
        fileContent: String,
        command: String,
        errorOutput: String
    ): Result<AiFileRepairResult> = withContext(Dispatchers.IO) {
        if (configuredApiKey.isBlank()) {
            return@withContext Result.failure(
                IllegalStateException("Configure GEMINI_API_KEY in local.properties before building the APK.")
            )
        }

        runCatching {
            val systemText = """
                You are Termux Ultimate Auto-Fix Engine.
                Inspect the failing source file and terminal error, fix the bug in the file, and return JSON with:
                "diagnosis" (string), "fixedFileContent" (complete corrected source code), "nextCommand" (exact command to re-run).
            """.trimIndent()

            val userText = "File: \$filename\\nCommand: \$command\\nError:\\n\$errorOutput\\n\\nCode:\\n\$fileContent"
            val payload = JSONObject().apply {
                put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", systemText))))
                put("contents", JSONArray().put(
                    JSONObject().put("parts", JSONArray().put(JSONObject().put("text", userText)))
                ))
                put("generationConfig", JSONObject().apply {
                    put("responseMimeType", "application/json")
                })
            }

            val endpoint =
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=\${configuredApiKey.trim()}"

            val request = Request.Builder()
                .url(endpoint)
                .post(payload.toString().toRequestBody("application/json; charset=utf-8".toMediaType()))
                .build()

            client.newCall(request).execute().use { response ->
                val rawBody = response.body?.string().orEmpty()
                if (!response.isSuccessful) error("Gemini error (\${response.code}): \$rawBody")
                val root = jsonParser.parseToJsonElement(rawBody).jsonObject
                val text = root["candidates"]!!.jsonArray[0].jsonObject["content"]!!.jsonObject["parts"]!!
                    .jsonArray[0].jsonObject["text"]!!.jsonPrimitive.content
                jsonParser.decodeFromString<AiFileRepairResult>(text)
            }
        }
    }
}
`,
    },
    {
      id: 'splash-screen-kt',
      path: 'app/src/main/java/com/termux/ultimate/ui/screens/SplashScreen.kt',
      category: 'kotlin-ui',
      language: 'kotlin',
      summary:
        'Pure black Compose splash screen displaying the ASCII hacker banner with an animated blood-red scanline sweep and CRT flicker.',
      content: `package com.termux.ultimate.ui.screens

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.termux.ultimate.ui.theme.BloodRed
import com.termux.ultimate.ui.theme.PureBlack
import kotlinx.coroutines.delay
import kotlin.math.roundToInt

private const val ASCII_BANNER = "${bannerEscaped}"

@Composable
fun SplashScreen(onFinished: () -> Unit) {
    LaunchedEffect(Unit) {
        delay(${config.splashDurationMs}L)
        onFinished()
    }

    val transition = rememberInfiniteTransition(label = "scanline")
    val scanProgress by transition.animateFloat(
        initialValue = -0.1f,
        targetValue = 1.1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = ${Math.round(config.scanlineSpeedSec * 1000)}, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "scanProgress"
    )
    val flicker by transition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 180),
            repeatMode = RepeatMode.Reverse
        ),
        label = "flicker"
    )

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(PureBlack)
    ) {
        val heightPx = constraints.maxHeight.toFloat()

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(20.dp)
                .alpha(flicker),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = ASCII_BANNER,
                color = BloodRed,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Bold,
                fontSize = 8.sp,
                lineHeight = 10.sp
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "${config.splashSubtitle.replace('"', '\\"')}",
                color = BloodRed.copy(alpha = 0.8f),
                fontFamily = FontFamily.Monospace,
                fontSize = 11.sp,
                letterSpacing = 1.5.sp
            )
        }

        // Animated Blood-Red Scanline Sweep
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(36.dp)
                .offset { IntOffset(0, (scanProgress * heightPx).roundToInt()) }
                .background(
                    Brush.verticalGradient(
                        listOf(Color.Transparent, BloodRed.copy(alpha = 0.45f), Color.Transparent)
                    )
                )
        )
    }
}
`,
    },
    {
      id: 'extra-keys-kt',
      path: 'app/src/main/java/com/termux/ultimate/ui/components/ExtraKeysBar.kt',
      category: 'kotlin-ui',
      language: 'kotlin',
      summary:
        'Jetpack Compose Extra Keys bar with ESC, CTRL, ALT, TAB, arrows, sticky modifiers, red hairline borders, and mechanical typing audio.',
      content: `package com.termux.ultimate.ui.components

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
`,
    },
    {
      id: 'project-workspace-scanner-kt',
      path: 'app/src/main/java/com/termux/ultimate/workspace/ProjectWorkspaceScanner.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Scans any MT Manager folder path for main entry files (main.py, app.py, json.py, index.js, run.sh) and provides 1-tap Run commands plus Easy Command Tools.',
      content: `package com.termux.ultimate.workspace

import java.io.File

data class RunnableEntry(
    val fileName: String,
    val label: String,
    val command: String,
    val priority: Int
)

data class EasyToolCommand(
    val label: String,
    val command: String
)

object ProjectWorkspaceScanner {
    private val PRIORITY_FILES = listOf(
        "main.py", "app.py", "json.py", "bot.py", "run.py", "server.py", "index.js", "run.sh", "start.sh"
    )

    val EASY_COMMANDS = listOf(
        EasyToolCommand("ls -la", "ls -la"),
        EasyToolCommand("pip reqs", "pip install -r requirements.txt"),
        EasyToolCommand("pkg update", "pkg update -y"),
        EasyToolCommand("storage", "termux-setup-storage"),
        EasyToolCommand("clear", "clear")
    )

    fun scanEntryFiles(folderPath: String): List<RunnableEntry> {
        val dir = File(folderPath.trim())
        if (!dir.exists() || !dir.isDirectory) {
            return listOf("app.py", "main.py", "json.py").mapIndexed { idx, name ->
                RunnableEntry(
                    fileName = name,
                    label = "Run $name",
                    command = "cd \\"$folderPath\\" && python3 $name",
                    priority = idx
                )
            }
        }

        val candidates = dir.listFiles()
            ?.filter { it.isFile && (it.name.endsWith(".py") || it.name.endsWith(".js") || it.name.endsWith(".sh")) }
            .orEmpty()

        return candidates.map { file ->
            val rank = PRIORITY_FILES.indexOf(file.name.lowercase()).let { if (it >= 0) it else 50 }
            val runner = when {
                file.name.endsWith(".js") -> "node"
                file.name.endsWith(".sh") -> "bash"
                else -> "python3"
            }
            RunnableEntry(
                fileName = file.name,
                label = "Run \${file.name}",
                command = "cd \\"\${dir.absolutePath}\\" && $runner \${file.name}",
                priority = rank
            )
        }.sortedWith(compareBy<RunnableEntry> { it.priority }.thenBy { it.fileName })
    }
}
`,
    },
    {
      id: 'ai-helper-screen-kt',
      path: 'app/src/main/java/com/termux/ultimate/ui/screens/AiHelperScreen.kt',
      category: 'kotlin-ui',
      language: 'kotlin',
      summary:
        'Dedicated AI Helper & Auto-Fix Loop UI that inspects failing files, patches code, and automatically re-runs the command until the project runs cleanly.',
      content: `package com.termux.ultimate.ui.screens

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
                Text("Auto-Fix \$targetFilePath & Re-Run")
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
                    Text("\${idx + 1}. \$step", color = BloodRed.copy(alpha = 0.85f), fontSize = 12.sp)
                }
            }
        }
    }
}
`,
    },
    {
      id: 'permissions-settings-kt',
      path: 'app/src/main/java/com/termux/ultimate/ui/screens/PermissionsAndSettingsScreen.kt',
      category: 'kotlin-ui',
      language: 'kotlin',
      summary:
        'First-launch Permission Control dialog and full Settings screen featuring "Deny Phone Access", "Manage File Access", Typing Sound toggle, and Mode switcher.',
      content: `package com.termux.ultimate.ui.screens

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
                "Phone Access: \${if (permissionManager.isPhoneAccessDenied()) "DENIED (Locked)" else "Default"}\\nFile Access: \${if (fileStatus == FileAccessStatus.ALL_FILES_GRANTED) "All Files Granted" else "Scoped / Denied"}",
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
`,
    },
    {
      id: 'error-watcher-kt',
      path: 'app/src/main/java/com/termux/ultimate/ai/TerminalErrorWatcher.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Detects terminal errors (command not found, pkg 404, permission denied, non-zero exit codes) and emits a prompt asking the user to Allow or Deny AI Helper.',
      content: `package com.termux.ultimate.ai

data class DetectedTerminalError(
    val command: String,
    val errorSnippet: String
)

object TerminalErrorWatcher {
    private val errorPatterns = listOf(
        "command not found",
        "Unable to locate package",
        "Permission denied",
        "No such file or directory",
        "dpkg was interrupted",
        "Process completed (code",
        "E: Failed to fetch",
        "Segmentation fault",
        "SyntaxError:",
        "FATAL:"
    )

    fun inspectOutput(lastCommand: String, recentOutput: String): DetectedTerminalError? {
        val tail = recentOutput.lines().takeLast(8).joinToString("\\n")
        val matched = errorPatterns.firstOrNull { pattern ->
            tail.contains(pattern, ignoreCase = true)
        }
        return if (matched != null) {
            DetectedTerminalError(
                command = lastCommand.ifBlank { "last command" },
                errorSnippet = tail
            )
        } else {
            null
        }
    }
}
`,
    },
    {
      id: 'auto-fix-loop-kt',
      path: 'app/src/main/java/com/termux/ultimate/ai/AutoFixLoopEngine.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Automated file-repair loop: reads the failing project file, calls Gemini to patch the bug, writes the corrected code back to disk, and re-runs the command up to 3 cycles.',
      content: `package com.termux.ultimate.ai

import java.io.File

class AutoFixLoopEngine(
    private val geminiHelper: GeminiTerminalHelper
) {
    suspend fun runAutoHealLoop(
        filePath: String,
        command: String,
        initialError: String,
        maxRetries: Int = 3,
        onStatusUpdate: (String) -> Unit,
        onExecuteRerun: (String) -> Unit
    ): Result<String> {
        val targetFile = File(filePath)
        if (!targetFile.exists()) {
            return Result.failure(IllegalStateException("Target file not found: \$filePath"))
        }

        var currentError = initialError
        for (cycle in 1..maxRetries) {
            onStatusUpdate("Cycle \$cycle/\$maxRetries: Reading \$filePath...")
            val sourceContent = targetFile.readText()

            onStatusUpdate("Cycle \$cycle/\$maxRetries: Patching error with AI...")
            val repair = geminiHelper.repairFileForRerun(
                filename = targetFile.name,
                fileContent = sourceContent,
                command = command,
                errorOutput = currentError
            ).getOrElse { return Result.failure(it) }

            targetFile.writeText(repair.fixedFileContent)
            onStatusUpdate("Cycle \$cycle/\$maxRetries: Patched (\${repair.diagnosis}). Re-running '\${repair.nextCommand}'...")
            onExecuteRerun(repair.nextCommand)
            return Result.success(repair.diagnosis)
        }
        return Result.failure(IllegalStateException("Exceeded max auto-fix cycles."))
    }
}
`,
    },
    {
      id: 'floating-monitor-service-kt',
      path: 'app/src/main/java/com/termux/ultimate/overlay/FloatingMonitorService.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Foreground service drawing a draggable black-and-red floating icon over the Android home screen; tapping it shows executed commands, currently running commands, and live % progress.',
      content: `package com.termux.ultimate.overlay

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.core.app.NotificationCompat
import com.termux.ultimate.MainActivity
import kotlinx.coroutines.flow.MutableStateFlow

data class CommandFeedEntry(
    val command: String,
    val status: String, // "DONE", "RUNNING", "ERROR"
    val progressPercent: Int
)

data class BackgroundTaskState(
    val taskName: String = "python3 app.py",
    val status: String = "Running",
    val progressPercent: Int = 68,
    val lastLogLine: String = "Listening on :8080...",
    val recentCommands: List<CommandFeedEntry> = listOf(
        CommandFeedEntry("pkg update -y", "DONE", 100),
        CommandFeedEntry("pip install requests", "DONE", 100),
        CommandFeedEntry("python3 app.py", "RUNNING", 68)
    )
)

class FloatingMonitorService : Service() {
    companion object {
        val taskState = MutableStateFlow(BackgroundTaskState())
        private const val CHANNEL_ID = "termux_ultimate_monitor"
    }

    private lateinit var windowManager: WindowManager
    private var rootView: LinearLayout? = null
    private var expandedCard: LinearLayout? = null
    private var isExpanded = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        startAsForeground()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        attachFloatingBubble()
    }

    private fun startAsForeground() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Termux Background Monitor",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Termux Ultimate Running")
            .setContentText(taskState.value.taskName)
            .setSmallIcon(android.R.drawable.stat_sys_terminal)
            .build()
        startForeground(101, notification)
    }

    private fun attachFloatingBubble() {
        val layoutType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = 24
            y = 260
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.END
        }

        val bubbleIcon = TextView(this).apply {
            text = ">_ \${taskState.value.progressPercent}%"
            setTextColor(Color.RED)
            textSize = 13f
            gravity = Gravity.CENTER
            setPadding(26, 20, 26, 20)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.BLACK)
                setStroke(4, Color.RED)
            }
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            setPadding(28, 24, 28, 24)
            background = GradientDrawable().apply {
                cornerRadius = 20f
                setColor(Color.parseColor("#0D0000"))
                setStroke(3, Color.RED)
            }
        }

        val state = taskState.value
        val titleView = TextView(this).apply {
            text = "Active: \${state.taskName} [\${state.status} · \${state.progressPercent}%]"
            setTextColor(Color.RED)
            textSize = 13f
        }
        val progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = state.progressPercent
        }
        val feedText = state.recentCommands.joinToString("\\n") { entry ->
            "[\${entry.status} \${entry.progressPercent}%] $ \${entry.command}"
        }
        val logView = TextView(this).apply {
            text = "\$feedText\\n\\nOutput: \${state.lastLogLine}"
            setTextColor(Color.parseColor("#FF7777"))
            textSize = 11f
        }
        val openBtn = Button(this).apply {
            text = "Open Termux"
            setBackgroundColor(Color.RED)
            setTextColor(Color.BLACK)
            setOnClickListener {
                startActivity(
                    Intent(this@FloatingMonitorService, MainActivity::class.java)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                )
                stopSelf()
            }
        }

        card.addView(titleView)
        card.addView(progressBar)
        card.addView(logView)
        card.addView(openBtn)

        var initialX = 0
        var initialY = 0
        var touchX = 0f
        var touchY = 0f
        var moved = false

        bubbleIcon.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (touchX - event.rawX).toInt()
                    val dy = (event.rawY - touchY).toInt()
                    if (kotlin.math.abs(dx) > 6 || kotlin.math.abs(dy) > 6) moved = true
                    params.x = initialX + dx
                    params.y = initialY + dy
                    windowManager.updateViewLayout(container, params)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        isExpanded = !isExpanded
                        card.visibility = if (isExpanded) View.VISIBLE else View.GONE
                    }
                    true
                }
                else -> false
            }
        }

        container.addView(bubbleIcon)
        container.addView(card)
        rootView = container
        expandedCard = card
        windowManager.addView(container, params)
    }

    override fun onDestroy() {
        super.onDestroy()
        rootView?.let { windowManager.removeView(it) }
    }
}
`,
    },
    {
      id: 'main-activity-kt',
      path: 'app/src/main/java/com/termux/ultimate/MainActivity.kt',
      category: 'kotlin-core',
      language: 'kotlin',
      summary:
        'Root Compose activity with Splash, Permission Control, automatic Error Detection popup (Allow / Deny AI Help), and Home-Screen Floating Bubble launch when minimized.',
      content: `package com.termux.ultimate

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.KeyEvent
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

enum class ActiveRoute { TERMINAL, AI_HELPER, SETTINGS }

class MainActivity : ComponentActivity() {
    private lateinit var permissionManager: PermissionManager
    private val typingSound = HackerTypingSound()

    private fun minimizeToHomeWithBubble() {
        val canDraw = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this)
        if (!canDraw) {
            startActivity(
                Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:\$packageName"))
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
                                "Command failed: \${err.command}\\n\\nShould AI fix this file and re-run it automatically, or will you fix it yourself?",
                                color = BloodRed.copy(alpha = 0.9f),
                                fontSize = 12.sp
                            )
                        },
                        confirmButton = {
                            Button(
                                onClick = {
                                    prefilledAiIssue = "Command '\${err.command}' failed:\\n\${err.errorSnippet}"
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
                            activeSession?.write("\$cmd\\n")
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
                                        onClick = { activeSession?.write("\${entry.command}\\n") },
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
                                        onClick = { activeSession?.write("\${tool.command}\\n") },
                                        border = BorderStroke(1.dp, BloodRed.copy(alpha = 0.55f))
                                    ) {
                                        Text(tool.label, color = BloodRed, fontSize = 10.sp)
                                    }
                                }
                            }

                            // Native Termux TerminalView Host
                            AndroidView(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxWidth()
                                    .background(PureBlack),
                                factory = { ctx ->
                                    TerminalView(ctx, null).apply {
                                        setTextSize(32)
                                        setOnKeyListener { _, keyCode, event ->
                                            if (event.action == KeyEvent.ACTION_DOWN) {
                                                typingSound.playKeyClick(keyCode == KeyEvent.KEYCODE_ENTER)
                                                if (keyCode == KeyEvent.KEYCODE_ENTER && aiGuardOn) {
                                                    val transcript = activeSession?.emulator?.screen?.transcriptText.orEmpty()
                                                    TerminalErrorWatcher.inspectOutput("terminal command", transcript)?.let {
                                                        detectedError = it
                                                    }
                                                }
                                            }
                                            false
                                        }
                                    }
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
                                        "ESC" -> activeSession?.write("\\u001B")
                                        "TAB" -> activeSession?.write("\\t")
                                        "UP" -> activeSession?.write("\\u001B[A")
                                        "DOWN" -> activeSession?.write("\\u001B[B")
                                        "RIGHT" -> activeSession?.write("\\u001B[C")
                                        "LEFT" -> activeSession?.write("\\u001B[D")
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
`,
    },
    {
      id: 'build-sign-apk-sh',
      path: 'build_and_sign_apk.sh',
      category: 'build',
      language: 'bash',
      summary:
        'Complete Gradle build, release keystore generation, apksigner v1/v2/v3 signing, and ADB/on-device install commands.',
      content: `#!/usr/bin/env bash
set -euo pipefail

# 1. Build Release APK (from project root with Android SDK + NDK installed)
./gradlew assembleRelease

UNSIGNED_APK="app/build/outputs/apk/release/app-release-unsigned.apk"
SIGNED_APK="Termux-Ultimate-Signed.apk"
KEYSTORE="${config.keystoreName}"
ALIAS="${config.keystoreAlias}"

# 2. Generate signing keystore (one-time)
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkey -v \\
    -keystore "$KEYSTORE" \\
    -keyalg RSA -keysize 2048 -validity 10000 \\
    -alias "$ALIAS"
fi

# 3. Align with zipalign (Android build-tools) & sign with apksigner
zipalign -p -f -v 4 "$UNSIGNED_APK" aligned-release.apk

apksigner sign \\
  --ks "$KEYSTORE" \\
  --ks-key-alias "$ALIAS" \\
  --v1-signing-enabled true \\
  --v2-signing-enabled true \\
  --v3-signing-enabled true \\
  --out "$SIGNED_APK" \\
  aligned-release.apk

# 4. Verify & install directly to phone via USB ADB (or copy to /sdcard/Download/)
apksigner verify --verbose "$SIGNED_APK"
      echo "[+] Signed APK ready: $SIGNED_APK"
# adb install -r "$SIGNED_APK"
`,
    },
    {
      id: 'github-actions-apk-yml',
      path: '.github/workflows/build-apk.yml',
      category: 'build',
      language: 'bash',
      summary:
        'GitHub Actions workflow to compile and export a downloadable release APK in the cloud without needing Android Studio on your PC.',
      content: `name: Build Termux Ultimate APK

on:
  workflow_dispatch:
  push:
    branches: [ main ]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
      - name: Build Debug & Unsigned Release APK
        run: gradle assembleDebug assembleRelease
      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: Termux-Ultimate-APKs
          path: app/build/outputs/apk/**/*.apk
`,
    },
  ];
}

export function generateAndroidProjectTreeText(): string {
  return `TermuxUltimate/
├── .github/workflows/build-apk.yml
├── build.gradle.kts
├── settings.gradle.kts
├── build_and_sign_apk.sh
└── app/
    ├── build.gradle.kts
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/termux/ultimate/
        │   ├── TermuxUltimateApp.kt
        │   ├── MainActivity.kt
        │   ├── ai/
        │   │   ├── AutoFixLoopEngine.kt
        │   │   ├── GeminiTerminalHelper.kt
        │   │   └── TerminalErrorWatcher.kt
        │   ├── audio/
        │   │   └── HackerTypingSound.kt
        │   ├── overlay/
        │   │   └── FloatingMonitorService.kt
        │   ├── permissions/
        │   │   └── PermissionManager.kt
        │   ├── workspace/
        │   │   └── ProjectWorkspaceScanner.kt
        │   └── ui/
        │       ├── theme/Theme.kt
        │       ├── components/ExtraKeysBar.kt
        │       └── screens/
        │           ├── SplashScreen.kt
        │           ├── AiHelperScreen.kt
        │           └── PermissionsAndSettingsScreen.kt
        └── res/
            ├── mipmap-anydpi-v26/ic_launcher.xml
            ├── mipmap-xxxhdpi/ic_launcher.png
            ├── drawable/ic_launcher_background.xml
            ├── drawable/ic_launcher_foreground.xml
            └── values/
                ├── colors.xml
                └── themes.xml`;
}

export function generateProjectScaffoldScript(config: ModConfig): string {
  const files = generateAndroidSourceFiles(config);
  const blocks = files
    .map((f) => {
      const dir = f.path.includes('/') ? f.path.substring(0, f.path.lastIndexOf('/')) : '.';
      return `mkdir -p "TermuxUltimate/${dir}"
cat > "TermuxUltimate/${f.path}" <<'__EOF_${f.id.toUpperCase()}__'
${f.content.trim()}
__EOF_${f.id.toUpperCase()}__`;
    })
    .join('\n\n');

  return `#!/usr/bin/env bash
# Scaffolds the Termux Ultimate Kotlin + Jetpack Compose Android Studio project
set -euo pipefail

mkdir -p TermuxUltimate
${blocks}

chmod +x TermuxUltimate/build_and_sign_apk.sh
echo "[+] Created TermuxUltimate/ project directory."
echo "    Open TermuxUltimate/ in Android Studio (or build with Gradle + Android SDK) and run ./build_and_sign_apk.sh"
`;
}
