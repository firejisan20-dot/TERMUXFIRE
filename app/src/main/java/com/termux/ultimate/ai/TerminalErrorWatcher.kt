package com.termux.ultimate.ai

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
        val tail = recentOutput.lines().takeLast(8).joinToString("\n")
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
