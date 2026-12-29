package com.example.os

import android.content.Context
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class OsFileSystem(context: Context) {
    val rootDir: File = File(context.filesDir, "WinOS").apply { mkdirs() }
    val desktopDir: File = File(rootDir, "Desktop").apply { mkdirs() }
    val documentsDir: File = File(rootDir, "Documents").apply { mkdirs() }
    val downloadsDir: File = File(rootDir, "Downloads").apply { mkdirs() }
    val picturesDir: File = File(rootDir, "Pictures").apply { mkdirs() }
    val musicDir: File = File(rootDir, "Music").apply { mkdirs() }
    val videosDir: File = File(rootDir, "Videos").apply { mkdirs() }
    val recycleBinDir: File = File(rootDir, "RecycleBin").apply { mkdirs() }

    init {
        seedInitialFiles()
    }

    private fun seedInitialFiles() {
        val welcome = File(documentsDir, "Welcome to WinOS 11.txt")
        if (!welcome.exists()) {
            welcome.writeText(
                buildString {
                    appendLine("Welcome to WinOS 11")
                    appendLine("====================")
                    appendLine()
                    appendLine("You are running a Windows 11-inspired desktop operating system environment on Android.")
                    appendLine()
                    appendLine("Built-in Apps:")
                    appendLine("- File Explorer: Browse folders, create files, delete/restore items in Recycle Bin.")
                    appendLine("- Chrome Browser: Browse the web with tabs and bookmarks, or launch Android Chrome.")
                    appendLine("- Notepad: Open and edit real text and code files saved here.")
                    appendLine("- Calculator: Standard desktop calculator with history.")
                    appendLine("- Terminal: Real command prompt (try: help, dir, sysinfo, apps, open chrome).")
                    appendLine("- Task Manager: Live RAM, storage, battery, and open window management.")
                    appendLine("- Settings: Customize wallpaper, Dark/Light mode, accent color, and taskbar alignment.")
                    appendLine()
                    appendLine("Tip: In Settings, you can also set WinOS 11 as your default Home Launcher!")
                }
            )
        }
        val notes = File(documentsDir, "Project Notes.md")
        if (!notes.exists()) {
            notes.writeText("# Desktop Workspace Notes\n\n- Organize files inside Documents, Downloads, and Pictures.\n- Create new folders right from the File Explorer toolbar.\n- Deleted items move to Recycle Bin until emptied.\n")
        }
        val sampleScript = File(documentsDir, "hello.kt")
        if (!sampleScript.exists()) {
            sampleScript.writeText("fun main() {\n    println(\"Hello from WinOS 11 Terminal & Notepad!\")\n}\n")
        }
    }

    fun listDirectory(dir: File): List<OsFileEntry> {
        val target = sanitizeDir(dir)
        val children = target.listFiles().orEmpty()
        return children
            .map { file ->
                OsFileEntry(
                    name = file.name,
                    path = file.absolutePath,
                    isDirectory = file.isDirectory,
                    sizeBytes = if (file.isFile) file.length() else 0L,
                    lastModifiedMs = file.lastModified(),
                    extension = file.extension.lowercase(),
                )
            }
            .sortedWith(compareByDescending<OsFileEntry> { it.isDirectory }.thenBy { it.name.lowercase() })
    }

    fun createFolder(parentDir: File, rawName: String): Result<File> = runCatching {
        val name = cleanName(rawName).ifBlank { "New Folder" }
        var target = File(sanitizeDir(parentDir), name)
        var counter = 2
        while (target.exists()) {
            target = File(sanitizeDir(parentDir), "$name ($counter)")
            counter++
        }
        check(target.mkdirs()) { "Could not create folder" }
        target
    }

    fun createFile(parentDir: File, rawName: String, content: String = ""): Result<File> = runCatching {
        val name = cleanName(rawName).ifBlank { "Untitled.txt" }
        var target = File(sanitizeDir(parentDir), name)
        if (content.isEmpty() && target.exists()) {
            val base = target.nameWithoutExtension
            val ext = target.extension.let { if (it.isNotEmpty()) ".$it" else "" }
            var counter = 2
            while (target.exists()) {
                target = File(sanitizeDir(parentDir), "$base ($counter)$ext")
                counter++
            }
        }
        target.writeText(content)
        target
    }

    fun readText(filePath: String): String = runCatching {
        val f = sanitizeFile(File(filePath))
        if (f.exists() && f.isFile) f.readText() else ""
    }.getOrDefault("")

    fun saveText(filePath: String, content: String): Result<File> = runCatching {
        val f = sanitizeFile(File(filePath))
        f.parentFile?.mkdirs()
        f.writeText(content)
        f
    }

    fun rename(filePath: String, newNameRaw: String): Result<File> = runCatching {
        val src = sanitizeFile(File(filePath))
        val newName = cleanName(newNameRaw)
        require(newName.isNotBlank()) { "Name cannot be empty" }
        val dst = File(src.parentFile ?: rootDir, newName)
        check(!dst.exists()) { "An item with that name already exists" }
        check(src.renameTo(dst)) { "Rename failed" }
        dst
    }

    fun moveToRecycleBin(filePath: String): Result<Unit> = runCatching {
        val src = sanitizeFile(File(filePath))
        if (!src.exists()) return@runCatching
        if (src.absolutePath.startsWith(recycleBinDir.absolutePath)) {
            src.deleteRecursively()
            return@runCatching
        }
        var dst = File(recycleBinDir, src.name)
        var counter = 2
        while (dst.exists()) {
            val base = src.nameWithoutExtension
            val ext = if (src.extension.isNotEmpty()) ".${src.extension}" else ""
            dst = File(recycleBinDir, "$base ($counter)$ext")
            counter++
        }
        if (!src.renameTo(dst)) {
            src.copyRecursively(dst, overwrite = true)
            src.deleteRecursively()
        }
    }

    fun restoreFromRecycleBin(filePath: String): Result<File> = runCatching {
        val src = sanitizeFile(File(filePath))
        var dst = File(documentsDir, src.name)
        var counter = 2
        while (dst.exists()) {
            val base = src.nameWithoutExtension
            val ext = if (src.extension.isNotEmpty()) ".${src.extension}" else ""
            dst = File(documentsDir, "$base ($counter)$ext")
            counter++
        }
        if (!src.renameTo(dst)) {
            src.copyRecursively(dst, overwrite = true)
            src.deleteRecursively()
        }
        dst
    }

    fun emptyRecycleBin() {
        recycleBinDir.listFiles().orEmpty().forEach { it.deleteRecursively() }
    }

    fun searchRecursive(query: String): List<OsFileEntry> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()
        return rootDir.walkTopDown()
            .filter { it != rootDir && !it.absolutePath.startsWith(recycleBinDir.absolutePath) }
            .filter { it.name.lowercase().contains(q) }
            .take(50)
            .map { file ->
                OsFileEntry(
                    name = file.name,
                    path = file.absolutePath,
                    isDirectory = file.isDirectory,
                    sizeBytes = if (file.isFile) file.length() else 0L,
                    lastModifiedMs = file.lastModified(),
                    extension = file.extension.lowercase(),
                )
            }
            .toList()
    }

    fun displayPath(dir: File): String {
        val rel = dir.absolutePath.removePrefix(rootDir.absolutePath).trimStart('/')
        return if (rel.isEmpty()) "This PC > Local Disk (C:)" else "This PC > " + rel.replace("/", " > ")
    }

    fun sanitizeDir(dir: File): File {
        val canonRoot = rootDir.canonicalPath
        val canonTarget = runCatching { dir.canonicalPath }.getOrDefault(canonRoot)
        return if (canonTarget.startsWith(canonRoot) && dir.isDirectory) dir else documentsDir
    }

    private fun sanitizeFile(file: File): File {
        val canonRoot = rootDir.canonicalPath
        val canonTarget = runCatching { file.canonicalPath }.getOrDefault(canonRoot)
        require(canonTarget.startsWith(canonRoot)) { "Access outside WinOS workspace blocked" }
        return file
    }

    private fun cleanName(raw: String): String =
        raw.trim().replace(Regex("[\\\\/:*?\"<>|]"), "").take(80)

    companion object {
        fun formatSize(bytes: Long): String = when {
            bytes < 1024L -> "$bytes B"
            bytes < 1024L * 1024L -> "${"%.1f".format(bytes / 1024.0)} KB"
            bytes < 1024L * 1024L * 1024L -> "${"%.1f".format(bytes / (1024.0 * 1024.0))} MB"
            else -> "${"%.2f".format(bytes / (1024.0 * 1024.0 * 1024.0))} GB"
        }

        fun formatDate(ms: Long): String =
            SimpleDateFormat("MMM d, yyyy HH:mm", Locale.getDefault()).format(Date(ms))
    }
}
