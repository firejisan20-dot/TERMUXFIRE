package com.termux.ultimate.ai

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
            return Result.failure(IllegalStateException("Target file not found: $filePath"))
        }

        var currentError = initialError
        for (cycle in 1..maxRetries) {
            onStatusUpdate("Cycle $cycle/$maxRetries: Reading $filePath...")
            val sourceContent = targetFile.readText()

            onStatusUpdate("Cycle $cycle/$maxRetries: Patching error with AI...")
            val repair = geminiHelper.repairFileForRerun(
                filename = targetFile.name,
                fileContent = sourceContent,
                command = command,
                errorOutput = currentError
            ).getOrElse { return Result.failure(it) }

            targetFile.writeText(repair.fixedFileContent)
            onStatusUpdate("Cycle $cycle/$maxRetries: Patched (${repair.diagnosis}). Re-running '${repair.nextCommand}'...")
            onExecuteRerun(repair.nextCommand)
            return Result.success(repair.diagnosis)
        }
        return Result.failure(IllegalStateException("Exceeded max auto-fix cycles."))
    }
}
