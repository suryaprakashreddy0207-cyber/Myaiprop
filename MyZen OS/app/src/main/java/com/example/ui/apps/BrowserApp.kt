package com.example.ui.apps

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.webkit.CookieManager
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.os.OsFileSystem
import com.example.os.OsSystemHelper
import com.example.ui.components.ChromeAppLogo
import com.example.ui.theme.LocalWinOsPalette
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File

private data class BrowserTab(
    val id: Int,
    val title: String,
    val url: String,
)

private val bookmarks = listOf(
    "Google" to "https://www.google.com",
    "Gmail" to "https://mail.google.com",
    "Play Store" to "https://play.google.com/store",
    "YouTube" to "https://www.youtube.com",
    "GitHub" to "https://github.com",
    "Wikipedia" to "https://www.wikipedia.org",
)

private fun isGoogleAuthOrGmailUrl(url: String): Boolean {
    val lower = url.lowercase()
    return lower.contains("accounts.google.com") || lower.contains("mail.google.com")
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun BrowserApp(
    fs: OsFileSystem? = null,
    chromeIconBitmap: Bitmap? = null,
    initialUrl: String? = null,
    onFileDownloaded: (File) -> Unit = {},
    onToast: (String) -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val httpClient = remember { OkHttpClient() }

    var nextTabId by remember { mutableIntStateOf(2) }
    var tabs by remember {
        mutableStateOf(listOf(BrowserTab(1, "Google", initialUrl ?: "https://www.google.com")))
    }
    var activeTabId by remember { mutableIntStateOf(1) }
    val activeTab = tabs.firstOrNull { it.id == activeTabId } ?: tabs.first()

    var addressText by remember(activeTabId) { mutableStateOf(activeTab.url) }
    var isLoading by remember { mutableStateOf(false) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    fun resolveInputUrl(raw: String): String {
        val trimmed = raw.trim()
        return when {
            trimmed.isEmpty() -> "https://www.google.com"
            trimmed.startsWith("http://") || trimmed.startsWith("https://") -> trimmed
            trimmed.contains(".") && !trimmed.contains(" ") -> "https://$trimmed"
            else -> "https://www.google.com/search?q=${Uri.encode(trimmed)}"
        }
    }

    fun navigate(raw: String) {
        val url = resolveInputUrl(raw)
        loadError = null
        addressText = url
        tabs = tabs.map { if (it.id == activeTab.id) it.copy(url = url) else it }
        webViewRef?.loadUrl(url)
    }

    Column(modifier = Modifier.fillMaxSize().background(palette.windowBg)) {
        // Tab Strip
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowSidebar)
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 8.dp, vertical = 5.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            tabs.forEach { tab ->
                val isSelected = tab.id == activeTab.id
                Surface(
                    onClick = {
                        activeTabId = tab.id
                        loadError = null
                        addressText = tab.url
                        webViewRef?.loadUrl(tab.url)
                    },
                    shape = RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp, bottomStart = 4.dp, bottomEnd = 4.dp),
                    color = if (isSelected) palette.windowCard else Color.Transparent,
                    modifier = Modifier.height(36.dp).pointerHoverIcon(PointerIcon.Hand),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(start = 10.dp, end = 6.dp)) {
                        ChromeAppLogo(chromeIconBitmap = chromeIconBitmap, size = 16.dp)
                        Spacer(Modifier.width(6.dp))
                        Text(
                            tab.title.take(18),
                            color = if (isSelected) palette.textPrimary else palette.textSecondary,
                            fontSize = 12.5.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (tabs.size > 1) {
                            Spacer(Modifier.width(6.dp))
                            Icon(
                                Icons.Rounded.Close,
                                contentDescription = "Close tab",
                                tint = palette.textSecondary,
                                modifier = Modifier
                                    .size(16.dp)
                                    .clickable {
                                        val remaining = tabs.filterNot { it.id == tab.id }
                                        tabs = remaining
                                        if (activeTabId == tab.id) {
                                            activeTabId = remaining.first().id
                                            webViewRef?.loadUrl(remaining.first().url)
                                        }
                                    },
                            )
                        }
                    }
                }
            }
            IconButton(
                onClick = {
                    val newId = nextTabId++
                    val newTab = BrowserTab(newId, "New Tab", "https://www.google.com")
                    tabs = tabs + newTab
                    activeTabId = newId
                    loadError = null
                    addressText = newTab.url
                    webViewRef?.loadUrl(newTab.url)
                },
                modifier = Modifier.size(36.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.Rounded.Add, contentDescription = "New tab", tint = palette.textPrimary, modifier = Modifier.size(18.dp))
            }
        }

        // Toolbar / Omnibox
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowTitleBar)
                .padding(horizontal = 6.dp, vertical = 5.dp),
        ) {
            IconButton(onClick = { webViewRef?.goBack() }, modifier = Modifier.size(38.dp).pointerHoverIcon(PointerIcon.Hand)) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = palette.textPrimary, modifier = Modifier.size(19.dp))
            }
            IconButton(onClick = { webViewRef?.goForward() }, modifier = Modifier.size(38.dp).pointerHoverIcon(PointerIcon.Hand)) {
                Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = "Forward", tint = palette.textPrimary, modifier = Modifier.size(19.dp))
            }
            IconButton(onClick = {
                loadError = null
                webViewRef?.reload()
            }, modifier = Modifier.size(38.dp).pointerHoverIcon(PointerIcon.Hand)) {
                Icon(Icons.Rounded.Refresh, contentDescription = "Reload", tint = palette.textPrimary, modifier = Modifier.size(19.dp))
            }
            IconButton(onClick = { navigate("https://www.google.com") }, modifier = Modifier.size(38.dp).pointerHoverIcon(PointerIcon.Hand)) {
                Icon(Icons.Rounded.Home, contentDescription = "Home", tint = palette.textPrimary, modifier = Modifier.size(19.dp))
            }

            OutlinedTextField(
                value = addressText,
                onValueChange = { addressText = it },
                placeholder = { Text("Search Google or type a URL", fontSize = 13.sp, color = palette.textSecondary) },
                singleLine = true,
                shape = RoundedCornerShape(99.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = palette.accent,
                    unfocusedBorderColor = palette.windowStroke,
                    focusedContainerColor = palette.windowCard,
                    unfocusedContainerColor = palette.windowCard,
                    focusedTextColor = palette.textPrimary,
                    unfocusedTextColor = palette.textPrimary,
                ),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Go),
                keyboardActions = KeyboardActions(onGo = { navigate(addressText) }),
                modifier = Modifier.weight(1f).height(48.dp).testTag("browser_url_input"),
            )

            IconButton(
                onClick = {
                    val ok = OsSystemHelper.launchRealChrome(context, activeTab.url)
                    onToast(if (ok) "Opening in Android Chrome" else "Android Chrome is not installed on this device")
                },
                modifier = Modifier.size(40.dp).pointerHoverIcon(PointerIcon.Hand),
            ) {
                Icon(Icons.Rounded.OpenInNew, contentDescription = "Open in Android Chrome", tint = palette.accent, modifier = Modifier.size(19.dp))
            }
        }

        // Bookmarks Bar
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.windowTitleBar)
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 10.dp, vertical = 5.dp),
        ) {
            bookmarks.forEach { (label, url) ->
                Surface(
                    onClick = {
                        if (label == "Gmail") {
                            val ok = OsSystemHelper.launchGmail(context)
                            onToast(if (ok) "Opening Gmail..." else "Open Chrome to sign in to Gmail")
                        } else {
                            navigate(url)
                        }
                    },
                    shape = RoundedCornerShape(6.dp),
                    color = palette.windowCard.copy(alpha = 0.75f),
                    border = BorderStroke(0.5.dp, palette.windowStroke),
                    modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
                ) {
                    Text(label, color = palette.textPrimary, fontSize = 12.sp, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                }
            }
        }

        // Google blocks Gmail/OAuth login inside embedded WebViews; offer instant 1-tap handoff
        if (isGoogleAuthOrGmailUrl(addressText) || isGoogleAuthOrGmailUrl(activeTab.url)) {
            Surface(
                color = palette.accent.copy(alpha = 0.16f),
                border = BorderStroke(0.75.dp, palette.accent.copy(alpha = 0.45f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                ) {
                    Text(
                        text = "Sign in to Gmail securely via real Chrome or the Gmail app.",
                        color = palette.textPrimary,
                        fontSize = 12.sp,
                        modifier = Modifier.weight(1f),
                    )
                    Button(
                        onClick = {
                            val ok = OsSystemHelper.launchRealChrome(context, addressText)
                            if (!ok) onToast("Install Chrome to sign in to Google")
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = palette.accent, contentColor = palette.onAccent),
                        modifier = Modifier.height(48.dp).testTag("gmail_open_chrome_btn"),
                    ) {
                        Text("Chrome", fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = {
                            val ok = OsSystemHelper.launchGmail(context)
                            if (!ok) onToast("Gmail app not found")
                        },
                        modifier = Modifier.height(48.dp).testTag("gmail_open_app_btn"),
                    ) {
                        Text("Gmail", fontSize = 12.sp)
                    }
                }
            }
        }

        if (isLoading) {
            LinearProgressIndicator(
                color = palette.accent,
                modifier = Modifier.fillMaxWidth().height(3.dp),
            )
        } else {
            HorizontalDivider(color = palette.windowStroke)
        }

        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            AndroidView(
                factory = { ctx ->
                    WebView(ctx).apply {
                        val cookieMgr = CookieManager.getInstance()
                        cookieMgr.setAcceptCookie(true)
                        cookieMgr.setAcceptThirdPartyCookies(this, true)
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.databaseEnabled = true
                        settings.javaScriptCanOpenWindowsAutomatically = true
                        settings.setSupportMultipleWindows(false)
                        settings.allowFileAccess = false
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                        settings.useWideViewPort = true
                        settings.loadWithOverviewMode = true
                        settings.builtInZoomControls = true
                        settings.displayZoomControls = false
                        settings.cacheMode = WebSettings.LOAD_DEFAULT
                        webChromeClient = object : WebChromeClient() {
                            override fun onReceivedTitle(view: WebView?, title: String?) {
                                if (!title.isNullOrBlank()) {
                                    tabs = tabs.map { if (it.id == activeTabId) it.copy(title = title) else it }
                                }
                            }
                        }
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                                val uri = request?.url ?: return false
                                val scheme = uri.scheme?.lowercase() ?: return false
                                if (scheme == "http" || scheme == "https") return false
                                if (scheme == "intent") {
                                    return runCatching {
                                        val parsed = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME)
                                        parsed.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                        ctx.startActivity(parsed)
                                        true
                                    }.getOrDefault(false)
                                }
                                // Open mailto and other deep links externally
                                return OsSystemHelper.openUrl(ctx, uri.toString())
                            }

                            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                                isLoading = true
                                loadError = null
                                if (!url.isNullOrBlank()) addressText = url
                            }

                            override fun onPageFinished(view: WebView?, url: String?) {
                                isLoading = false
                                CookieManager.getInstance().flush()
                                if (!url.isNullOrBlank()) {
                                    addressText = url
                                    tabs = tabs.map { if (it.id == activeTabId) it.copy(url = url) else it }
                                }
                            }

                            override fun onReceivedError(
                                view: WebView?,
                                request: WebResourceRequest?,
                                error: WebResourceError?,
                            ) {
                                if (request?.isForMainFrame == true) {
                                    isLoading = false
                                    loadError = error?.description?.toString() ?: "Unable to load page"
                                }
                            }
                        }
                        setDownloadListener { url, _, contentDisposition, mimeType, _ ->
                            val targetFs = fs
                            if (targetFs == null || !(url.startsWith("http://") || url.startsWith("https://"))) {
                                OsSystemHelper.openUrl(ctx, url)
                                return@setDownloadListener
                            }
                            val fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                                .replace(Regex("[^a-zA-Z0-9._() -]"), "_")
                                .ifBlank { "download_${System.currentTimeMillis()}" }
                            onToast("Downloading $fileName...")
                            scope.launch {
                                val result = withContext(Dispatchers.IO) {
                                    runCatching {
                                        val req = Request.Builder().url(url).build()
                                        httpClient.newCall(req).execute().use { resp ->
                                            check(resp.isSuccessful) { "HTTP ${resp.code}" }
                                            val body = resp.body ?: error("Empty response")
                                            var outFile = File(targetFs.downloadsDir, fileName)
                                            var count = 2
                                            while (outFile.exists()) {
                                                val base = fileName.substringBeforeLast('.', fileName)
                                                val ext = fileName.substringAfterLast('.', "").let { if (it.isNotEmpty()) ".$it" else "" }
                                                outFile = File(targetFs.downloadsDir, "$base ($count)$ext")
                                                count++
                                            }
                                            val maxBytes = 100L * 1024L * 1024L
                                            var total = 0L
                                            body.byteStream().use { input ->
                                                outFile.outputStream().use { output ->
                                                    val buffer = ByteArray(8192)
                                                    while (true) {
                                                        val read = input.read(buffer)
                                                        if (read == -1) break
                                                        total += read
                                                        if (total > maxBytes) {
                                                            outFile.delete()
                                                            error("File exceeds 100 MB limit")
                                                        }
                                                        output.write(buffer, 0, read)
                                                    }
                                                }
                                            }
                                            outFile
                                        }
                                    }
                                }
                                result.onSuccess { saved ->
                                    onFileDownloaded(saved)
                                }.onFailure { err ->
                                    onToast("Download failed: ${err.message ?: "error"}")
                                }
                            }
                        }
                        loadUrl(activeTab.url)
                        webViewRef = this
                    }
                },
                modifier = Modifier.fillMaxSize(),
            )

            if (loadError != null) {
                Surface(
                    color = palette.windowBg,
                    modifier = Modifier.fillMaxSize(),
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier.padding(24.dp),
                    ) {
                        ChromeAppLogo(chromeIconBitmap = chromeIconBitmap, size = 56.dp)
                        Spacer(Modifier.height(14.dp))
                        Text("Page could not load", color = palette.textPrimary, fontSize = 18.sp)
                        Spacer(Modifier.height(6.dp))
                        Text(loadError.orEmpty(), color = palette.textSecondary, fontSize = 13.sp)
                        Spacer(Modifier.height(18.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Button(
                                onClick = { navigate(activeTab.url) },
                                colors = ButtonDefaults.buttonColors(containerColor = palette.accent, contentColor = palette.onAccent),
                            ) { Text("Retry") }
                            OutlinedButton(
                                onClick = {
                                    val ok = OsSystemHelper.openUrl(context, activeTab.url)
                                    if (!ok) onToast("No external browser found")
                                },
                            ) { Text("Open External") }
                        }
                    }
                }
            }
        }
    }
}
