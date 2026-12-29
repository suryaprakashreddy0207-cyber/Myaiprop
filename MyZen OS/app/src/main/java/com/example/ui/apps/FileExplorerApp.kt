package com.example.ui.apps

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.rounded.NoteAdd
import androidx.compose.material.icons.automirrored.rounded.ViewList
import androidx.compose.material.icons.rounded.ArrowUpward
import androidx.compose.material.icons.rounded.Code
import androidx.compose.material.icons.rounded.Computer
import androidx.compose.material.icons.rounded.CreateNewFolder
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.DriveFileRenameOutline
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.GridView
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.InsertDriveFile
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.RestoreFromTrash
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.VideoLibrary
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.os.OsFileEntry
import com.example.os.OsFileSystem
import com.example.ui.theme.LocalWinOsPalette
import com.example.ui.theme.WinFileBlue
import com.example.ui.theme.WinFolderGold
import com.example.ui.theme.WinStatusRed
import java.io.File

private data class QuickPlace(
    val label: String,
    val icon: ImageVector,
    val tint: Color,
    val dir: File,
)

@Composable
fun FileExplorerApp(
    fs: OsFileSystem,
    fsRevision: Int,
    startInRecycleBin: Boolean = false,
    onFsChanged: () -> Unit,
    onOpenInNotepad: (String) -> Unit,
    onToast: (String) -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val context = LocalContext.current

    val initialDir = if (startInRecycleBin) fs.recycleBinDir else fs.documentsDir
    var currentDir by remember { mutableStateOf(initialDir) }
    var backStack by remember { mutableStateOf<List<File>>(emptyList()) }
    var forwardStack by remember { mutableStateOf<List<File>>(emptyList()) }
    var searchQuery by remember { mutableStateOf("") }
    var isGridView by remember { mutableStateOf(false) }
    var selectedEntry by remember { mutableStateOf<OsFileEntry?>(null) }

    var showNewFolderDialog by remember { mutableStateOf(false) }
    var showNewFileDialog by remember { mutableStateOf(false) }
    var showRenameDialog by remember { mutableStateOf(false) }
    var dialogText by remember { mutableStateOf("") }

    var entries by remember { mutableStateOf<List<OsFileEntry>>(emptyList()) }

    val inRecycleBin = currentDir.canonicalPath == fs.recycleBinDir.canonicalPath

    // Zero-permission Android Storage Access Framework import into Downloads
    val importDocLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            runCatching {
                val name = uri.lastPathSegment?.substringAfterLast('/')?.substringAfterLast(':')?.ifBlank { "imported_file.txt" }
                    ?: "imported_file.txt"
                context.contentResolver.openInputStream(uri)?.use { input ->
                    val dest = File(fs.downloadsDir, name)
                    dest.outputStream().use { output -> input.copyTo(output) }
                    onFsChanged()
                    currentDir = fs.downloadsDir
                    onToast("Imported $name to Downloads")
                }
            }.onFailure {
                onToast("Could not import file")
            }
        }
    }

    LaunchedEffect(currentDir, searchQuery, fsRevision) {
        entries = if (searchQuery.isNotBlank()) {
            fs.searchRecursive(searchQuery)
        } else {
            fs.listDirectory(currentDir)
        }
    }

    fun navigateTo(dir: File) {
        val safe = fs.sanitizeDir(dir)
        if (safe.canonicalPath != currentDir.canonicalPath) {
            backStack = backStack + currentDir
            forwardStack = emptyList()
            currentDir = safe
            searchQuery = ""
            selectedEntry = null
        }
    }

    fun openEntry(entry: OsFileEntry) {
        if (inRecycleBin) {
            selectedEntry = entry
            return
        }
        val f = File(entry.path)
        if (entry.isDirectory) {
            navigateTo(f)
        } else {
            val textExts = setOf("txt", "md", "kt", "java", "py", "js", "ts", "json", "xml", "csv", "html", "css", "log", "")
            if (entry.extension in textExts) {
                onOpenInNotepad(entry.path)
            } else {
                val opened = com.example.os.OsSystemHelper.openFileExternally(context, f)
                if (!opened) {
                    onToast("No viewer available for ${entry.name} (${OsFileSystem.formatSize(entry.sizeBytes)})")
                }
            }
        }
    }

    val quickPlaces = remember(fs) {
        listOf(
            QuickPlace("This PC", Icons.Rounded.Computer, WinFileBlue, fs.rootDir),
            QuickPlace("Desktop", Icons.Rounded.Folder, WinFolderGold, fs.desktopDir),
            QuickPlace("Documents", Icons.Rounded.Description, WinFileBlue, fs.documentsDir),
            QuickPlace("Downloads", Icons.Rounded.Download, Color(0xFF6CCB5F), fs.downloadsDir),
            QuickPlace("Pictures", Icons.Rounded.Image, Color(0xFFCE93D8), fs.picturesDir),
            QuickPlace("Music", Icons.Rounded.MusicNote, Color(0xFFFF8A65), fs.musicDir),
            QuickPlace("Videos", Icons.Rounded.VideoLibrary, Color(0xFF4DD0E1), fs.videosDir),
            QuickPlace("Recycle Bin", Icons.Rounded.DeleteOutline, Color(0xFF9AC8EB), fs.recycleBinDir),
        )
    }

    Column(modifier = Modifier.fillMaxSize().background(palette.windowBg)) {
        // Top Command Ribbon
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowSidebar)
                .padding(horizontal = 8.dp, vertical = 6.dp),
        ) {
            if (inRecycleBin) {
                ToolbarButton(Icons.Rounded.RestoreFromTrash, "Restore", enabled = selectedEntry != null) {
                    selectedEntry?.let { entry ->
                        fs.restoreFromRecycleBin(entry.path)
                        selectedEntry = null
                        onFsChanged()
                        onToast("Restored ${entry.name} to Documents")
                    }
                }
                ToolbarButton(Icons.Rounded.DeleteForever, "Empty Bin", enabled = entries.isNotEmpty(), tint = WinStatusRed) {
                    fs.emptyRecycleBin()
                    selectedEntry = null
                    onFsChanged()
                    onToast("Recycle Bin emptied")
                }
            } else {
                ToolbarButton(Icons.Rounded.CreateNewFolder, "New folder") {
                    dialogText = ""
                    showNewFolderDialog = true
                }
                ToolbarButton(Icons.AutoMirrored.Rounded.NoteAdd, "New file") {
                    dialogText = "note.txt"
                    showNewFileDialog = true
                }
                ToolbarButton(Icons.Rounded.DriveFileRenameOutline, "Rename", enabled = selectedEntry != null) {
                    selectedEntry?.let {
                        dialogText = it.name
                        showRenameDialog = true
                    }
                }
                ToolbarButton(Icons.Rounded.Delete, "Delete", enabled = selectedEntry != null, tint = WinStatusRed) {
                    selectedEntry?.let {
                        fs.moveToRecycleBin(it.path)
                        selectedEntry = null
                        onFsChanged()
                        onToast("Moved ${it.name} to Recycle Bin")
                    }
                }
                ToolbarButton(Icons.Rounded.OpenInNew, "Import") {
                    importDocLauncher.launch(arrayOf("*/*"))
                }
            }
            Spacer(Modifier.weight(1f))
            IconButton(
                onClick = { isGridView = !isGridView },
                modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(
                    if (isGridView) Icons.AutoMirrored.Rounded.ViewList else Icons.Rounded.GridView,
                    contentDescription = "Toggle View",
                    tint = palette.textPrimary,
                    modifier = Modifier.size(18.dp),
                )
            }
        }

        HorizontalDivider(color = palette.windowStroke)

        // Navigation + Address Bar + Search Bar
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowTitleBar)
                .padding(horizontal = 8.dp, vertical = 6.dp),
        ) {
            IconButton(
                enabled = backStack.isNotEmpty(),
                onClick = {
                    val prev = backStack.lastOrNull() ?: return@IconButton
                    backStack = backStack.dropLast(1)
                    forwardStack = forwardStack + currentDir
                    currentDir = prev
                    selectedEntry = null
                },
                modifier = Modifier.size(34.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = if (backStack.isNotEmpty()) palette.textPrimary else palette.textSecondary, modifier = Modifier.size(16.dp))
            }
            IconButton(
                enabled = forwardStack.isNotEmpty(),
                onClick = {
                    val next = forwardStack.lastOrNull() ?: return@IconButton
                    forwardStack = forwardStack.dropLast(1)
                    backStack = backStack + currentDir
                    currentDir = next
                    selectedEntry = null
                },
                modifier = Modifier.size(34.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = "Forward", tint = if (forwardStack.isNotEmpty()) palette.textPrimary else palette.textSecondary, modifier = Modifier.size(16.dp))
            }
            IconButton(
                enabled = currentDir.canonicalPath != fs.rootDir.canonicalPath,
                onClick = {
                    val parent = currentDir.parentFile ?: fs.rootDir
                    navigateTo(parent)
                },
                modifier = Modifier.size(34.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.Rounded.ArrowUpward, contentDescription = "Up", tint = palette.textPrimary, modifier = Modifier.size(16.dp))
            }
            IconButton(
                onClick = { onFsChanged() },
                modifier = Modifier.size(34.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.Rounded.Refresh, contentDescription = "Refresh", tint = palette.textPrimary, modifier = Modifier.size(16.dp))
            }

            // Breadcrumb Path
            Surface(
                shape = RoundedCornerShape(6.dp),
                color = palette.windowCard,
                border = BorderStroke(0.75.dp, palette.windowStroke),
                modifier = Modifier.weight(1f).height(34.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 10.dp)) {
                    Icon(
                        if (inRecycleBin) Icons.Rounded.DeleteOutline else Icons.Rounded.Folder,
                        contentDescription = null,
                        tint = if (inRecycleBin) WinFileBlue else WinFolderGold,
                        modifier = Modifier.size(15.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = if (searchQuery.isNotBlank()) "Search results in This PC" else fs.displayPath(currentDir),
                        color = palette.textPrimary,
                        fontSize = 12.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            // Search Input
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text("Search", fontSize = 12.sp, color = palette.textSecondary) },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = palette.textSecondary, modifier = Modifier.size(15.dp)) },
                singleLine = true,
                modifier = Modifier.width(150.dp).height(46.dp).testTag("explorer_search_input"),
            )
        }

        HorizontalDivider(color = palette.windowStroke)

        // Main Body: Quick Access Sidebar + Files View
        BoxWithConstraints(modifier = Modifier.weight(1f).fillMaxWidth()) {
            val showSidebar = maxWidth >= 460.dp

            Row(modifier = Modifier.fillMaxSize()) {
                if (showSidebar) {
                    LazyColumn(
                        modifier = Modifier
                            .width(168.dp)
                            .fillMaxHeight()
                            .background(palette.windowSidebar)
                            .padding(8.dp),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        items(quickPlaces, key = { it.label }) { place ->
                            val selected = currentDir.canonicalPath == place.dir.canonicalPath
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(if (selected) palette.accent.copy(alpha = 0.2f) else Color.Transparent)
                                    .pointerHoverIcon(PointerIcon.Hand)
                                    .clickable { navigateTo(place.dir) }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                            ) {
                                Icon(place.icon, contentDescription = place.label, tint = place.tint, modifier = Modifier.size(17.dp))
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    place.label,
                                    color = if (selected) palette.textPrimary else palette.textSecondary,
                                    fontSize = 12.sp,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                    Box(modifier = Modifier.width(1.dp).fillMaxHeight().background(palette.windowStroke))
                }

                // File Area
                Box(modifier = Modifier.weight(1f).fillMaxHeight().padding(8.dp)) {
                    if (entries.isEmpty()) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier.fillMaxSize(),
                        ) {
                            Icon(
                                if (inRecycleBin) Icons.Rounded.DeleteOutline else Icons.Rounded.Folder,
                                contentDescription = null,
                                tint = palette.textSecondary.copy(alpha = 0.5f),
                                modifier = Modifier.size(48.dp),
                            )
                            Spacer(Modifier.height(8.dp))
                            Text(
                                if (inRecycleBin) "Recycle Bin is empty" else "This folder is empty.",
                                color = palette.textSecondary,
                                fontSize = 13.sp,
                            )
                        }
                    } else if (isGridView) {
                        LazyVerticalGrid(
                            columns = GridCells.Adaptive(minSize = 104.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            items(entries, key = { it.path }) { entry ->
                                val isSelected = selectedEntry?.path == entry.path
                                val (icon, tint) = fileEntryVisual(entry)
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(if (isSelected) palette.accent.copy(alpha = 0.22f) else Color.Transparent)
                                        .pointerHoverIcon(PointerIcon.Hand)
                                        .clickable {
                                            if (selectedEntry?.path == entry.path) openEntry(entry)
                                            else selectedEntry = entry
                                        }
                                        .padding(10.dp),
                                ) {
                                    Icon(icon, contentDescription = entry.name, tint = tint, modifier = Modifier.size(46.dp))
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        entry.name,
                                        color = palette.textPrimary,
                                        fontSize = 13.sp,
                                        textAlign = TextAlign.Center,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            item {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 10.dp, vertical = 4.dp),
                                ) {
                                    Text("Name", color = palette.textSecondary, fontSize = 11.sp, modifier = Modifier.weight(0.5f))
                                    Text("Date modified", color = palette.textSecondary, fontSize = 11.sp, modifier = Modifier.weight(0.3f))
                                    Text("Size", color = palette.textSecondary, fontSize = 11.sp, textAlign = TextAlign.End, modifier = Modifier.weight(0.2f))
                                }
                                HorizontalDivider(color = palette.windowStroke)
                            }
                            items(entries, key = { it.path }) { entry ->
                                val isSelected = selectedEntry?.path == entry.path
                                val (icon, tint) = fileEntryVisual(entry)
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (isSelected) palette.accent.copy(alpha = 0.2f) else Color.Transparent)
                                        .pointerHoverIcon(PointerIcon.Hand)
                                        .clickable {
                                            if (selectedEntry?.path == entry.path) openEntry(entry)
                                            else selectedEntry = entry
                                        }
                                        .padding(horizontal = 10.dp, vertical = 11.dp),
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(0.55f)) {
                                        Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(24.dp))
                                        Spacer(Modifier.width(10.dp))
                                        Text(entry.name, color = palette.textPrimary, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                    Text(
                                        OsFileSystem.formatDate(entry.lastModifiedMs),
                                        color = palette.textSecondary,
                                        fontSize = 12.sp,
                                        maxLines = 1,
                                        modifier = Modifier.weight(0.25f),
                                    )
                                    Text(
                                        if (entry.isDirectory) "Folder" else OsFileSystem.formatSize(entry.sizeBytes),
                                        color = palette.textSecondary,
                                        fontSize = 12.sp,
                                        textAlign = TextAlign.End,
                                        modifier = Modifier.weight(0.2f),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Status Bar
        HorizontalDivider(color = palette.windowStroke)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .height(26.dp)
                .background(palette.windowSidebar)
                .padding(horizontal = 12.dp),
        ) {
            val selInfo = selectedEntry?.let { " · 1 item selected (tap again to open)" }.orEmpty()
            Text("${entries.size} item${if (entries.size == 1) "" else "s"}$selInfo", color = palette.textSecondary, fontSize = 11.sp)
            if (selectedEntry != null && !inRecycleBin && !selectedEntry!!.isDirectory) {
                Text(
                    "Open in Notepad",
                    color = palette.accent,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.pointerHoverIcon(PointerIcon.Hand).clickable {
                        onOpenInNotepad(selectedEntry!!.path)
                    },
                )
            }
        }
    }

    if (showNewFolderDialog) {
        InputPromptDialog(
            title = "New Folder",
            value = dialogText,
            onValueChange = { dialogText = it },
            placeholder = "Folder name",
            confirmText = "Create",
            onConfirm = {
                fs.createFolder(currentDir, dialogText).onSuccess {
                    onFsChanged()
                    onToast("Created folder ${it.name}")
                }
                showNewFolderDialog = false
            },
            onDismiss = { showNewFolderDialog = false },
        )
    }

    if (showNewFileDialog) {
        InputPromptDialog(
            title = "New Text File",
            value = dialogText,
            onValueChange = { dialogText = it },
            placeholder = "filename.txt",
            confirmText = "Create",
            onConfirm = {
                fs.createFile(currentDir, dialogText).onSuccess {
                    onFsChanged()
                    onToast("Created ${it.name}")
                }
                showNewFileDialog = false
            },
            onDismiss = { showNewFileDialog = false },
        )
    }

    if (showRenameDialog && selectedEntry != null) {
        InputPromptDialog(
            title = "Rename Item",
            value = dialogText,
            onValueChange = { dialogText = it },
            placeholder = "New name",
            confirmText = "Rename",
            onConfirm = {
                fs.rename(selectedEntry!!.path, dialogText)
                    .onSuccess {
                        selectedEntry = null
                        onFsChanged()
                        onToast("Renamed to ${it.name}")
                    }
                    .onFailure { onToast(it.localizedMessage ?: "Rename failed") }
                showRenameDialog = false
            },
            onDismiss = { showRenameDialog = false },
        )
    }
}

@Composable
private fun ToolbarButton(
    icon: ImageVector,
    label: String,
    enabled: Boolean = true,
    tint: Color? = null,
    onClick: () -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val fg = when {
        !enabled -> palette.textSecondary.copy(alpha = 0.45f)
        tint != null -> tint
        else -> palette.textPrimary
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .clip(RoundedCornerShape(6.dp))
            .then(if (enabled) Modifier.pointerHoverIcon(PointerIcon.Hand).clickable(onClick = onClick) else Modifier)
            .padding(horizontal = 8.dp, vertical = 6.dp),
    ) {
        Icon(icon, contentDescription = label, tint = fg, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(5.dp))
        Text(label, color = fg, fontSize = 11.5.sp)
    }
}

@Composable
private fun InputPromptDialog(
    title: String,
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    confirmText: String,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            OutlinedTextField(
                value = value,
                onValueChange = onValueChange,
                placeholder = { Text(placeholder) },
                singleLine = true,
            )
        },
        confirmButton = {
            Button(
                onClick = onConfirm,
                colors = ButtonDefaults.buttonColors(containerColor = LocalWinOsPalette.current.accent),
            ) { Text(confirmText) }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        },
    )
}

private fun fileEntryVisual(entry: OsFileEntry): Pair<ImageVector, Color> = when {
    entry.isDirectory -> Icons.Rounded.Folder to WinFolderGold
    entry.extension in setOf("kt", "java", "py", "js", "ts", "json", "xml", "html", "css") -> Icons.Rounded.Code to Color(0xFF4CC2FF)
    entry.extension in setOf("txt", "md", "log", "csv") -> Icons.Rounded.Description to Color(0xFF90CAF9)
    entry.extension in setOf("png", "jpg", "jpeg", "webp") -> Icons.Rounded.Image to Color(0xFFCE93D8)
    entry.extension in setOf("mp3", "wav", "m4a") -> Icons.Rounded.MusicNote to Color(0xFFFFAB91)
    entry.extension in setOf("mp4", "mkv", "mov") -> Icons.Rounded.VideoLibrary to Color(0xFF80DEEA)
    else -> Icons.Rounded.InsertDriveFile to Color(0xFFB0BEC5)
}
