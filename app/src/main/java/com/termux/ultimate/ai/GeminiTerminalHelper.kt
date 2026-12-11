package com.termux.ultimate.ai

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
                    append("\nRecent terminal output:\n").append(recentTerminalOutput.takeLast(1200))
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
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=${configuredApiKey.trim()}"

            val request = Request.Builder()
                .url(endpoint)
                .post(payload.toString().toRequestBody("application/json; charset=utf-8".toMediaType()))
                .build()

            client.newCall(request).execute().use { response ->
                val rawBody = response.body?.string().orEmpty()
                if (!response.isSuccessful) {
                    error("Gemini API error (${response.code}): $rawBody")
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

            val userText = "File: $filename\nCommand: $command\nError:\n$errorOutput\n\nCode:\n$fileContent"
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
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=${configuredApiKey.trim()}"

            val request = Request.Builder()
                .url(endpoint)
                .post(payload.toString().toRequestBody("application/json; charset=utf-8".toMediaType()))
                .build()

            client.newCall(request).execute().use { response ->
                val rawBody = response.body?.string().orEmpty()
                if (!response.isSuccessful) error("Gemini error (${response.code}): $rawBody")
                val root = jsonParser.parseToJsonElement(rawBody).jsonObject
                val text = root["candidates"]!!.jsonArray[0].jsonObject["content"]!!.jsonObject["parts"]!!
                    .jsonArray[0].jsonObject["text"]!!.jsonPrimitive.content
                jsonParser.decodeFromString<AiFileRepairResult>(text)
            }
        }
    }
}
