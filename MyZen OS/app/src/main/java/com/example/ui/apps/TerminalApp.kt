package com.example.ui.apps

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.os.InstalledAndroidApp
import com.example.os.OsAppId
import com.example.os.OsFileSystem
import com.example.os.OsSystemHelper
import com.example.os.SystemTelemetry
import com.example.ui.theme.JetBrainsMonoFontFamily
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun TerminalApp(
    fs: OsFileSystem,
    telemetry: SystemTelemetry,
    installedApps: List<InstalledAndroidApp>,
    onFsChanged: () -> Unit,
    onOpenOsApp: (OsAppId, String?) -> Unit,
) {
    val context = LocalContext.current
    var cwd by remember { mutableStateOf(fs.documentsDir) }
    var lines by remember {
        mutableStateOf(
            listOf(
                "WinOS PowerShell [Version 11.0.26100]",
                "Type 'help' to see available commands.",
                "",
            )
        )
    }
    var command by remember { mutableStateOf("") }
    val listState = rememberLazyListState()

    val promptPrefix = remember(cwd) {
        val rel = cwd.absolutePath.removePrefix(fs.rootDir.absolutePath).trimStart('/')
        if (rel.isEmpty()) "PS C:\\>" else "PS C:\\${rel.replace("/", "\\")}>"
    }

    LaunchedEffect(lines.size) {
        if (lines.isNotEmpty()) runCatching { listState.animateScrollToItem(lines.lastIndex) }
    }

    fun execute(raw: String) {
        val input = raw.trim()
        val out = mutableListOf("$promptPrefix $input")
        if (input.isNotEmpty()) {
            val cmd = input.substringBefore(" ").lowercase()
            val arg = if (input.contains(" ")) input.substringAfter(" ").trim() else ""
            when (cmd) {
                "help" -> out += listOf(
                    "Available commands:",
                    "  dir / ls          List files in current directory",
                    "  cd <folder>       Change directory (supports .. and /)",
                    "  pwd               Print working directory",
                    "  mkdir <name>      Create a folder",
                    "  touch <file>      Create an empty file",
                    "  cat / type <file> Display text file contents",
                    "  rm / del <name>   Move file or folder to Recycle Bin",
                    "  apps              List installed Android apps",
                    "  open <app>        Launch built-in or Android app",
                    "  sysinfo / ver     Show OS & hardware info",
                    "  date              Show current date and time",
                    "  cls / clear       Clear terminal output",
                )
                "cls", "clear" -> {
                    lines = emptyList()
                    return
                }
                "pwd" -> out += promptPrefix.removePrefix("PS ").removeSuffix(">")
                "date" -> out += SimpleDateFormat("EEE MMM d HH:mm:ss z yyyy", Locale.getDefault()).format(Date())
                "ver" -> out += "WinOS 11 (Desktop Environment on Android ${telemetry.androidVersion} API ${telemetry.apiLevel})"
                "sysinfo" -> out += listOf(
                    "Device:   ${telemetry.deviceModel}",
                    "OS:       WinOS 11 / Android ${telemetry.androidVersion} (API ${telemetry.apiLevel})",
                    "Memory:   ${telemetry.ramUsedMb} MB / ${telemetry.ramTotalMb} MB",
                    "Storage:  ${"%.1f".format(telemetry.storageUsedGb)} GB / ${"%.1f".format(telemetry.storageTotalGb)} GB",
                    "Battery:  ${if (telemetry.batteryPercent >= 0) "${telemetry.batteryPercent}%" else "N/A"}",
                    "Network:  ${if (telemetry.isWifiConnected) "Wi-Fi Connected" else "Offline / Mobile"}",
                )
                "dir", "ls" -> {
                    val items = fs.listDirectory(cwd)
                    if (items.isEmpty()) out += "(empty directory)"
                    else items.forEach { entry ->
                        val kind = if (entry.isDirectory) "<DIR> " else "      "
                        val size = if (entry.isDirectory) "" else " (${OsFileSystem.formatSize(entry.sizeBytes)})"
                        out += "$kind${entry.name}$size"
                    }
                }
                "cd" -> {
                    val target = when {
                        arg.isBlank() || arg == "~" -> fs.rootDir
                        arg == ".." -> cwd.parentFile ?: fs.rootDir
                        arg == "\\" || arg == "/" -> fs.rootDir
                        else -> File(cwd, arg)
                    }
                    val safe = fs.sanitizeDir(target)
                    if (safe.exists() && safe.isDirectory) cwd = safe
                    else out += "Directory not found: $arg"
                }
                "mkdir" -> {
                    if (arg.isBlank()) out += "Usage: mkdir <folder_name>"
                    else fs.createFolder(cwd, arg)
                        .onSuccess {
                            onFsChanged()
                            out += "Created directory: ${it.name}"
                        }
                        .onFailure { out += "Error: ${it.localizedMessage}" }
                }
                "touch" -> {
                    if (arg.isBlank()) out += "Usage: touch <filename>"
                    else fs.createFile(cwd, arg)
                        .onSuccess {
                            onFsChanged()
                            out += "Created file: ${it.name}"
                        }
                        .onFailure { out += "Error: ${it.localizedMessage}" }
                }
                "cat", "type" -> {
                    if (arg.isBlank()) out += "Usage: cat <filename>"
                    else {
                        val f = File(cwd, arg)
                        if (f.exists() && f.isFile) out += fs.readText(f.absolutePath).lines()
                        else out += "File not found: $arg"
                    }
                }
                "rm", "del" -> {
                    if (arg.isBlank()) out += "Usage: rm <name>"
                    else {
                        val f = File(cwd, arg)
                        if (f.exists()) {
                            fs.moveToRecycleBin(f.absolutePath)
                            onFsChanged()
                            out += "Moved to Recycle Bin: ${f.name}"
                        } else out += "Item not found: $arg"
                    }
                }
                "apps" -> {
                    out += "Built-in: explorer, chrome, play store, notepad, calc, terminal, settings, taskmgr, recycle"
                    if (installedApps.isNotEmpty()) {
                        out += "Installed Android apps (${installedApps.size}):"
                        out += installedApps.take(25).joinToString(", ") { it.label }
                    }
                }
                "open" -> {
                    val lower = arg.lowercase()
                    when (lower) {
                        "explorer", "files" -> {
                            onOpenOsApp(OsAppId.FILE_EXPLORER, null)
                            out += "Launching File Explorer..."
                        }
                        "browser", "web", "chrome" -> {
                            onOpenOsApp(OsAppId.BROWSER, null)
                            out += "Launching Chrome..."
                        }
                        "play store", "playstore", "store" -> {
                            onOpenOsApp(OsAppId.PLAY_STORE, null)
                            out += "Launching Play Store..."
                        }
                        "gmail", "mail" -> {
                            val ok = OsSystemHelper.launchGmail(context)
                            out += if (ok) "Opening Gmail..." else "Could not launch Gmail"
                        }
                        "notepad" -> {
                            onOpenOsApp(OsAppId.NOTEPAD, null)
                            out += "Launching Notepad..."
                        }
                        "calc", "calculator" -> {
                            onOpenOsApp(OsAppId.CALCULATOR, null)
                            out += "Launching Calculator..."
                        }
                        "settings" -> {
                            onOpenOsApp(OsAppId.SETTINGS, null)
                            out += "Launching Settings..."
                        }
                        "taskmgr", "task manager" -> {
                            onOpenOsApp(OsAppId.TASK_MANAGER, null)
                            out += "Launching Task Manager..."
                        }
                        "recycle", "bin" -> {
                            onOpenOsApp(OsAppId.RECYCLE_BIN, null)
                            out += "Launching Recycle Bin..."
                        }
                        else -> if (arg.isBlank()) out += "Usage: open <app_name>"
                        else out += OsSystemHelper.launchAppByNameOrUrl(context, arg)
                    }
                }
                else -> out += "'$cmd' is not recognized. Type 'help' for commands."
            }
        }
        lines = lines + out + ""
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0C0F14))
            .padding(12.dp),
    ) {
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f).fillMaxWidth(),
        ) {
            items(lines) { line ->
                Text(
                    text = line,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 12.5.sp,
                    lineHeight = 18.sp,
                    color = if (line.startsWith("PS ")) Color(0xFF60CDFF) else Color(0xFFE4E9F2),
                )
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
        ) {
            Text(
                promptPrefix,
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 12.5.sp,
                color = Color(0xFF6CCB5F),
            )
            Spacer(Modifier.width(6.dp))
            BasicTextField(
                value = command,
                onValueChange = { command = it },
                singleLine = true,
                cursorBrush = SolidColor(Color(0xFF60CDFF)),
                textStyle = TextStyle(
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 12.5.sp,
                    color = Color.White,
                ),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = {
                    val cmd = command
                    command = ""
                    execute(cmd)
                }),
                modifier = Modifier.weight(1f).testTag("terminal_input"),
            )
        }
    }
}
