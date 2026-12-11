package com.termux.ultimate.workspace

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
                    command = "cd \"$folderPath\" && python3 $name",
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
                label = "Run ${file.name}",
                command = "cd \"${dir.absolutePath}\" && $runner ${file.name}",
                priority = rank
            )
        }.sortedWith(compareBy<RunnableEntry> { it.priority }.thenBy { it.fileName })
    }
}
