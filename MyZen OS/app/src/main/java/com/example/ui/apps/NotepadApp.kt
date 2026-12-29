package com.example.ui.apps

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.NoteAdd
import androidx.compose.material.icons.rounded.Save
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.os.OsFileSystem
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.LocalWinOsPalette
import java.io.File

@Composable
fun NotepadApp(
    fs: OsFileSystem,
    initialFilePath: String?,
    onTitleChanged: (String) -> Unit,
    onFsChanged: () -> Unit,
    onToast: (String) -> Unit,
) {
    val palette = LocalWinOsPalette.current
    var currentPath by remember(initialFilePath) { mutableStateOf(initialFilePath) }
    var text by remember(initialFilePath) {
        mutableStateOf(if (initialFilePath != null) fs.readText(initialFilePath) else "")
    }
    var dirty by remember { mutableStateOf(false) }
    var showSaveAs by remember { mutableStateOf(false) }
    var saveAsName by remember { mutableStateOf("Untitled.txt") }

    val lineCount = remember(text) { text.count { it == '\n' } + 1 }
    val wordCount = remember(text) { text.trim().split(Regex("\\s+")).count { it.isNotEmpty() } }

    fun saveCurrent() {
        val path = currentPath
        if (path != null) {
            fs.saveText(path, text).onSuccess {
                dirty = false
                onFsChanged()
                onTitleChanged("${it.name} - Notepad")
                onToast("Saved ${it.name}")
            }
        } else {
            showSaveAs = true
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(palette.windowBg)) {
        // Menu Bar
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowSidebar)
                .padding(horizontal = 10.dp, vertical = 6.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .pointerHoverIcon(PointerIcon.Hand)
                    .clickable {
                        currentPath = null
                        text = ""
                        dirty = false
                        onTitleChanged("Untitled - Notepad")
                    }
                    .padding(horizontal = 8.dp, vertical = 5.dp),
            ) {
                Icon(Icons.AutoMirrored.Rounded.NoteAdd, contentDescription = "New", tint = palette.textPrimary, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text("New", color = palette.textPrimary, fontSize = 12.sp)
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .pointerHoverIcon(PointerIcon.Hand)
                    .clickable { saveCurrent() }
                    .padding(horizontal = 8.dp, vertical = 5.dp)
                    .testTag("notepad_save_btn"),
            ) {
                Icon(Icons.Rounded.Save, contentDescription = "Save", tint = palette.accent, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text(if (dirty) "Save *" else "Save", color = palette.accent, fontSize = 12.sp)
            }
            Spacer(Modifier.weight(1f))
            Text(
                text = currentPath?.let { File(it).name } ?: "Untitled.txt",
                color = palette.textSecondary,
                fontSize = 11.5.sp,
            )
        }
        HorizontalDivider(color = palette.windowStroke)

        // Editor surface
        TextField(
            value = text,
            onValueChange = {
                text = it
                dirty = true
            },
            placeholder = { Text("Start typing your note or code...", color = palette.textSecondary, fontFamily = JetBrainsMonoFontFamily) },
            textStyle = TextStyle(
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 13.5.sp,
                lineHeight = 20.sp,
                color = palette.textPrimary,
            ),
            colors = TextFieldDefaults.colors(
                focusedContainerColor = Color.Transparent,
                unfocusedContainerColor = Color.Transparent,
                focusedIndicatorColor = Color.Transparent,
                unfocusedIndicatorColor = Color.Transparent,
                cursorColor = palette.accent,
            ),
            modifier = Modifier.weight(1f).fillMaxWidth().testTag("notepad_editor"),
        )

        HorizontalDivider(color = palette.windowStroke)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(26.dp)
                .background(palette.windowSidebar)
                .padding(horizontal = 12.dp),
        ) {
            Text("Lines: $lineCount", color = palette.textSecondary, fontSize = 11.sp)
            Text("Words: $wordCount", color = palette.textSecondary, fontSize = 11.sp)
            Text("Chars: ${text.length}", color = palette.textSecondary, fontSize = 11.sp)
            Spacer(Modifier.weight(1f))
            Text("UTF-8", color = palette.textSecondary, fontSize = 11.sp)
        }
    }

    if (showSaveAs) {
        AlertDialog(
            onDismissRequest = { showSaveAs = false },
            title = { Text("Save to Documents") },
            text = {
                OutlinedTextField(
                    value = saveAsName,
                    onValueChange = { saveAsName = it },
                    label = { Text("File name") },
                    singleLine = true,
                )
            },
            confirmButton = {
                Button(onClick = {
                    fs.createFile(fs.documentsDir, saveAsName, text).onSuccess {
                        currentPath = it.absolutePath
                        dirty = false
                        onFsChanged()
                        onTitleChanged("${it.name} - Notepad")
                        onToast("Saved ${it.name} to Documents")
                    }
                    showSaveAs = false
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showSaveAs = false }) { Text("Cancel") }
            },
        )
    }
}
