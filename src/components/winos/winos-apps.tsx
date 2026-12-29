// Ported directly from https://github.com/suryaprakashreddy0207-cyber/Os.git
// Sources: ui/apps/{FileExplorerApp,NotepadApp,CalculatorApp,TerminalApp,SettingsApp,TaskManagerApp}.kt

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Code2,
  Computer,
  FilePlus,
  FileText,
  Folder,
  FolderPlus,
  Grid,
  Home,
  Image as ImageIcon,
  Info,
  List,
  Music,
  Paintbrush,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  Video,
  Wifi,
  AppWindow,
  Download,
} from "lucide-react";
import type {
  InstalledCustomApp,
  OsAppId,
  OsFileEntry,
  OsSettings,
  OsWindowState,
  SystemTelemetry,
  WinOsPalette,
} from "@/components/winos/winos-theme";
import {
  ACCENT_OPTIONS,
  WALLPAPER_OPTIONS,
  WIN_COLORS,
} from "@/components/winos/winos-theme";
import {
  WinOsFileSystem,
  WINOS_PATHS,
  baseName,
  parentPath,
} from "@/components/winos/winos-fs";
import { OsAppBadgeIcon } from "@/components/winos/winos-chrome";

/* -------------------------------------------------------------------------- */
/* File Explorer & Recycle Bin (FileExplorerApp.kt)                           */
/* -------------------------------------------------------------------------- */
export function WinFileExplorerApp({
  fs,
  fsRevision,
  palette,
  startInRecycleBin = false,
  onFsChanged,
  onOpenInNotepad,
  onToast,
}: {
  fs: WinOsFileSystem;
  fsRevision: number;
  palette: WinOsPalette;
  startInRecycleBin?: boolean;
  onFsChanged: () => void;
  onOpenInNotepad: (filePath: string) => void;
  onToast: (msg: string) => void;
}) {
  const initialDir = startInRecycleBin ? WINOS_PATHS.recycleBin : WINOS_PATHS.documents;
  const [currentDir, setCurrentDir] = useState<string>(initialDir);
  const [backStack, setBackStack] = useState<string[]>([]);
  const [forwardStack, setForwardStack] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGridView, setIsGridView] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<OsFileEntry | null>(null);
  const [dialogMode, setDialogMode] = useState<null | "folder" | "file" | "rename">(null);
  const [dialogText, setDialogText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const inRecycleBin = currentDir === WINOS_PATHS.recycleBin;

  const entries = useMemo(() => {
    void fsRevision;
    return searchQuery.trim() ? fs.searchRecursive(searchQuery) : fs.listDirectory(currentDir);
  }, [fs, currentDir, searchQuery, fsRevision]);

  const navigateTo = (dir: string) => {
    const safe = fs.sanitizeDir(dir);
    if (safe !== currentDir) {
      setBackStack((prev) => [...prev, currentDir]);
      setForwardStack([]);
      setCurrentDir(safe);
      setSearchQuery("");
      setSelectedEntry(null);
    }
  };

  const openEntry = (entry: OsFileEntry) => {
    if (inRecycleBin) {
      setSelectedEntry(entry);
      return;
    }
    if (entry.isDirectory) {
      navigateTo(entry.path);
    } else {
      onOpenInNotepad(entry.path);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const res = fs.createFile(WINOS_PATHS.downloads, file.name, content);
      if (res.ok) {
        onFsChanged();
        navigateTo(WINOS_PATHS.downloads);
        onToast(`Imported ${res.name} to Downloads`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const quickPlaces = [
    { label: "This PC", icon: <Computer className="size-4" />, tint: WIN_COLORS.fileBlue, dir: WINOS_PATHS.root },
    { label: "Desktop", icon: <Folder className="size-4" />, tint: WIN_COLORS.folderGold, dir: WINOS_PATHS.desktop },
    { label: "Documents", icon: <FileText className="size-4" />, tint: WIN_COLORS.fileBlue, dir: WINOS_PATHS.documents },
    { label: "Downloads", icon: <Download className="size-4" />, tint: WIN_COLORS.statusGreen, dir: WINOS_PATHS.downloads },
    { label: "Pictures", icon: <ImageIcon className="size-4" />, tint: "#CE93D8", dir: WINOS_PATHS.pictures },
    { label: "Music", icon: <Music className="size-4" />, tint: "#FF8A65", dir: WINOS_PATHS.music },
    { label: "Videos", icon: <Video className="size-4" />, tint: "#4DD0E1", dir: WINOS_PATHS.videos },
    { label: "Recycle Bin", icon: <Trash2 className="size-4" />, tint: "#9AC8EB", dir: WINOS_PATHS.recycleBin },
  ];

  const getFileIcon = (entry: OsFileEntry) => {
    if (entry.isDirectory) return <Folder className="size-5 shrink-0" style={{ color: WIN_COLORS.folderGold }} />;
    if (["kt", "java", "py", "js", "ts", "json", "xml", "html", "css"].includes(entry.extension)) {
      return <Code2 className="size-5 shrink-0" style={{ color: "#4CC2FF" }} />;
    }
    if (["png", "jpg", "jpeg", "webp"].includes(entry.extension)) {
      return <ImageIcon className="size-5 shrink-0" style={{ color: "#CE93D8" }} />;
    }
    return <FileText className="size-5 shrink-0" style={{ color: "#90CAF9" }} />;
  };

  return (
    <div className="relative flex h-full w-full flex-col" style={{ backgroundColor: palette.windowBg }}>
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleImport} />

      {/* Command Ribbon */}
      <div
        className="flex items-center gap-1 px-2 py-1.5 shrink-0 overflow-x-auto"
        style={{ backgroundColor: palette.windowSidebar, borderBottom: `1px solid ${palette.windowStroke}` }}
      >
        {inRecycleBin ? (
          <>
            <RibbonBtn
              palette={palette}
              icon={<RotateCcw className="size-3.5" />}
              label="Restore"
              disabled={!selectedEntry}
              onClick={() => {
                if (!selectedEntry) return;
                const res = fs.restoreFromRecycleBin(selectedEntry.path);
                if (res.ok) {
                  setSelectedEntry(null);
                  onFsChanged();
                  onToast(`Restored ${res.name} to Documents`);
                }
              }}
            />
            <RibbonBtn
              palette={palette}
              icon={<Trash2 className="size-3.5" />}
              label="Empty Bin"
              tint={WIN_COLORS.statusRed}
              disabled={entries.length === 0}
              onClick={() => {
                fs.emptyRecycleBin();
                setSelectedEntry(null);
                onFsChanged();
                onToast("Recycle Bin emptied");
              }}
            />
          </>
        ) : (
          <>
            <RibbonBtn
              palette={palette}
              icon={<FolderPlus className="size-3.5" />}
              label="New folder"
              onClick={() => {
                setDialogText("");
                setDialogMode("folder");
              }}
            />
            <RibbonBtn
              palette={palette}
              icon={<FilePlus className="size-3.5" />}
              label="New file"
              onClick={() => {
                setDialogText("note.txt");
                setDialogMode("file");
              }}
            />
            <RibbonBtn
              palette={palette}
              icon={<Pencil className="size-3.5" />}
              label="Rename"
              disabled={!selectedEntry}
              onClick={() => {
                if (!selectedEntry) return;
                setDialogText(selectedEntry.name);
                setDialogMode("rename");
              }}
            />
            <RibbonBtn
              palette={palette}
              icon={<Trash2 className="size-3.5" />}
              label="Delete"
              tint={WIN_COLORS.statusRed}
              disabled={!selectedEntry}
              onClick={() => {
                if (!selectedEntry) return;
                fs.moveToRecycleBin(selectedEntry.path);
                onToast(`Moved ${selectedEntry.name} to Recycle Bin`);
                setSelectedEntry(null);
                onFsChanged();
              }}
            />
            <RibbonBtn
              palette={palette}
              icon={<Upload className="size-3.5" />}
              label="Import"
              onClick={() => fileInputRef.current?.click()}
            />
          </>
        )}
        <button
          type="button"
          onClick={() => setIsGridView((v) => !v)}
          className="ml-auto rounded p-1.5 hover:bg-white/10 cursor-pointer shrink-0"
          style={{ color: palette.textPrimary }}
          title="Toggle View"
        >
          {isGridView ? <List className="size-4" /> : <Grid className="size-4" />}
        </button>
      </div>

      {/* Navigation & Address Bar */}
      <div
        className="flex items-center gap-1.5 px-2 py-1.5 shrink-0"
        style={{ backgroundColor: palette.windowTitleBar, borderBottom: `1px solid ${palette.windowStroke}` }}
      >
        <NavIconBtn
          palette={palette}
          disabled={backStack.length === 0}
          onClick={() => {
            const prev = backStack[backStack.length - 1];
            if (!prev) return;
            setBackStack((s) => s.slice(0, -1));
            setForwardStack((s) => [...s, currentDir]);
            setCurrentDir(prev);
            setSelectedEntry(null);
          }}
        >
          <ArrowLeft className="size-3.5" />
        </NavIconBtn>
        <NavIconBtn
          palette={palette}
          disabled={forwardStack.length === 0}
          onClick={() => {
            const next = forwardStack[forwardStack.length - 1];
            if (!next) return;
            setForwardStack((s) => s.slice(0, -1));
            setBackStack((s) => [...s, currentDir]);
            setCurrentDir(next);
            setSelectedEntry(null);
          }}
        >
          <ArrowRight className="size-3.5" />
        </NavIconBtn>
        <NavIconBtn
          palette={palette}
          disabled={currentDir === WINOS_PATHS.root}
          onClick={() => navigateTo(parentPath(currentDir))}
        >
          <ArrowUp className="size-3.5" />
        </NavIconBtn>
        <NavIconBtn palette={palette} onClick={onFsChanged}>
          <RefreshCw className="size-3.5" />
        </NavIconBtn>

        <div
          className="flex h-[30px] flex-1 min-w-0 items-center gap-1.5 rounded-[6px] px-2.5 text-[11.5px]"
          style={{
            backgroundColor: palette.windowCard,
            border: `1px solid ${palette.windowStroke}`,
            color: palette.textPrimary,
          }}
        >
          <Folder className="size-3.5 shrink-0" style={{ color: inRecycleBin ? WIN_COLORS.fileBlue : WIN_COLORS.folderGold }} />
          <span className="truncate">
            {searchQuery.trim() ? "Search results in This PC" : fs.displayPath(currentDir)}
          </span>
        </div>

        <div
          className="flex h-[30px] w-[124px] sm:w-[150px] items-center gap-1.5 rounded-[6px] px-2 shrink-0"
          style={{
            backgroundColor: palette.windowCard,
            border: `1px solid ${palette.windowStroke}`,
          }}
        >
          <Search className="size-3 shrink-0" style={{ color: palette.textSecondary }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full bg-transparent text-[11.5px] outline-none"
            style={{ color: palette.textPrimary }}
          />
        </div>
      </div>

      {/* Main Split */}
      <div className="flex flex-1 min-h-0">
        <div
          className="hidden sm:flex w-[148px] shrink-0 flex-col gap-0.5 overflow-y-auto p-2"
          style={{ backgroundColor: palette.windowSidebar, borderRight: `1px solid ${palette.windowStroke}` }}
        >
          {quickPlaces.map((p) => {
            const active = currentDir === p.dir && !searchQuery.trim();
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => navigateTo(p.dir)}
                className="flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-left text-[11.5px] transition hover:bg-white/10 cursor-pointer"
                style={{
                  backgroundColor: active ? `${palette.accent}33` : "transparent",
                  color: active ? palette.textPrimary : palette.textSecondary,
                  fontWeight: active ? 600 : 400,
                }}
              >
                <span style={{ color: p.tint }}>{p.icon}</span>
                <span className="truncate">{p.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-2.5">
          {entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 opacity-70">
              <Folder className="size-10" style={{ color: palette.textSecondary }} />
              <span className="text-[12.5px]" style={{ color: palette.textSecondary }}>
                {inRecycleBin ? "Recycle Bin is empty" : "This folder is empty."}
              </span>
            </div>
          ) : isGridView ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {entries.map((entry) => {
                const selected = selectedEntry?.path === entry.path;
                return (
                  <button
                    key={entry.path}
                    type="button"
                    onClick={() => (selected ? openEntry(entry) : setSelectedEntry(entry))}
                    onDoubleClick={() => openEntry(entry)}
                    className="flex flex-col items-center gap-1.5 rounded-[8px] p-2.5 text-center transition hover:bg-white/10 cursor-pointer"
                    style={{ backgroundColor: selected ? `${palette.accent}36` : "transparent" }}
                  >
                    <div className="scale-125">{getFileIcon(entry)}</div>
                    <span className="line-clamp-2 text-[11.5px]" style={{ color: palette.textPrimary }}>
                      {entry.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-0.5">
              <div
                className="grid grid-cols-12 px-2.5 pb-1.5 text-[10.5px]"
                style={{ color: palette.textSecondary, borderBottom: `1px solid ${palette.windowStroke}` }}
              >
                <span className="col-span-6">Name</span>
                <span className="col-span-4">Date modified</span>
                <span className="col-span-2 text-right">Size</span>
              </div>
              {entries.map((entry) => {
                const selected = selectedEntry?.path === entry.path;
                return (
                  <button
                    key={entry.path}
                    type="button"
                    onClick={() => (selected ? openEntry(entry) : setSelectedEntry(entry))}
                    onDoubleClick={() => openEntry(entry)}
                    className="grid w-full grid-cols-12 items-center rounded-[6px] px-2.5 py-2 text-left transition hover:bg-white/10 cursor-pointer"
                    style={{ backgroundColor: selected ? `${palette.accent}33` : "transparent" }}
                  >
                    <span className="col-span-6 flex items-center gap-2 min-w-0">
                      {getFileIcon(entry)}
                      <span className="truncate text-[12.5px]" style={{ color: palette.textPrimary }}>
                        {entry.name}
                      </span>
                    </span>
                    <span className="col-span-4 truncate text-[11px]" style={{ color: palette.textSecondary }}>
                      {WinOsFileSystem.formatDate(entry.lastModifiedMs)}
                    </span>
                    <span className="col-span-2 text-right text-[11px]" style={{ color: palette.textSecondary }}>
                      {entry.isDirectory ? "Folder" : WinOsFileSystem.formatSize(entry.sizeBytes)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div
        className="flex h-[24px] shrink-0 items-center justify-between px-3 text-[10.5px]"
        style={{
          backgroundColor: palette.windowSidebar,
          borderTop: `1px solid ${palette.windowStroke}`,
          color: palette.textSecondary,
        }}
      >
        <span>
          {entries.length} item{entries.length === 1 ? "" : "s"}
          {selectedEntry ? " · Tap again to open" : ""}
        </span>
        {selectedEntry && !inRecycleBin && !selectedEntry.isDirectory && (
          <button
            type="button"
            onClick={() => onOpenInNotepad(selectedEntry.path)}
            className="font-semibold cursor-pointer hover:underline"
            style={{ color: palette.accent }}
          >
            Open in Notepad
          </button>
        )}
      </div>

      {/* Modal Prompt */}
      {dialogMode && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (dialogMode === "folder") {
                const res = fs.createFolder(currentDir, dialogText);
                if (res.ok) {
                  onFsChanged();
                  onToast(`Created folder ${res.name}`);
                }
              } else if (dialogMode === "file") {
                const res = fs.createFile(currentDir, dialogText);
                if (res.ok) {
                  onFsChanged();
                  onToast(`Created ${res.name}`);
                }
              } else if (dialogMode === "rename" && selectedEntry) {
                const res = fs.rename(selectedEntry.path, dialogText);
                if (res.ok) {
                  setSelectedEntry(null);
                  onFsChanged();
                  onToast(`Renamed to ${res.name}`);
                } else {
                  onToast(res.error);
                }
              }
              setDialogMode(null);
            }}
            className="w-full max-w-[290px] rounded-[10px] p-4 shadow-2xl"
            style={{ backgroundColor: palette.windowCard, border: `1px solid ${palette.windowStroke}` }}
          >
            <div className="text-[14px] font-semibold" style={{ color: palette.textPrimary }}>
              {dialogMode === "folder" ? "New Folder" : dialogMode === "file" ? "New Text File" : "Rename Item"}
            </div>
            <input
              type="text"
              autoFocus
              value={dialogText}
              onChange={(e) => setDialogText(e.target.value)}
              placeholder={dialogMode === "folder" ? "Folder name" : dialogMode === "file" ? "filename.txt" : "New name"}
              className="mt-3 w-full rounded-[6px] px-3 py-2 text-[12.5px] outline-none"
              style={{
                backgroundColor: palette.windowBg,
                border: `1px solid ${palette.windowStroke}`,
                color: palette.textPrimary,
              }}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDialogMode(null)}
                className="rounded-[6px] px-3 py-1.5 text-[12px] cursor-pointer hover:bg-white/10"
                style={{ color: palette.textSecondary }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-[6px] px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: palette.accent, color: palette.onAccent }}
              >
                {dialogMode === "rename" ? "Rename" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function RibbonBtn({
  palette,
  icon,
  label,
  disabled = false,
  tint,
  onClick,
}: {
  palette: WinOsPalette;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
  tint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11.5px] whitespace-nowrap transition hover:bg-white/10 disabled:opacity-40 cursor-pointer disabled:cursor-default"
      style={{ color: tint || palette.textPrimary }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function NavIconBtn({
  palette,
  disabled = false,
  onClick,
  children,
}: {
  palette: WinOsPalette;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-[28px] w-[28px] items-center justify-center rounded-[5px] transition hover:bg-white/10 disabled:opacity-35 cursor-pointer shrink-0"
      style={{ color: palette.textPrimary }}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Notepad (NotepadApp.kt)                                                    */
/* -------------------------------------------------------------------------- */
export function WinNotepadApp({
  fs,
  palette,
  initialFilePath,
  onTitleChanged,
  onFsChanged,
  onToast,
}: {
  fs: WinOsFileSystem;
  palette: WinOsPalette;
  initialFilePath?: string;
  onTitleChanged: (title: string) => void;
  onFsChanged: () => void;
  onToast: (msg: string) => void;
}) {
  const [currentPath, setCurrentPath] = useState<string | undefined>(initialFilePath);
  const [text, setText] = useState(() => (initialFilePath ? fs.readText(initialFilePath) : ""));
  const [dirty, setDirty] = useState(false);
  const [showSaveAs, setShowSaveAs] = useState(false);
  const [saveAsName, setSaveAsName] = useState("Untitled.txt");

  const lineCount = useMemo(() => text.split("\n").length, [text]);
  const wordCount = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);

  const handleSave = () => {
    if (currentPath) {
      const res = fs.saveText(currentPath, text);
      if (res.ok) {
        setDirty(false);
        onFsChanged();
        onTitleChanged(`${res.name} - Notepad`);
        onToast(`Saved ${res.name}`);
      }
    } else {
      setShowSaveAs(true);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col" style={{ backgroundColor: palette.windowBg }}>
      <div
        className="flex items-center gap-2 px-2.5 py-1.5 shrink-0"
        style={{ backgroundColor: palette.windowSidebar, borderBottom: `1px solid ${palette.windowStroke}` }}
      >
        <button
          type="button"
          onClick={() => {
            setCurrentPath(undefined);
            setText("");
            setDirty(false);
            onTitleChanged("Untitled - Notepad");
          }}
          className="flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11.5px] hover:bg-white/10 cursor-pointer"
          style={{ color: palette.textPrimary }}
        >
          <FilePlus className="size-3.5" /> New
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11.5px] hover:bg-white/10 cursor-pointer"
          style={{ color: palette.accent }}
        >
          <Save className="size-3.5" /> {dirty ? "Save *" : "Save"}
        </button>
        <span className="ml-auto truncate text-[11px]" style={{ color: palette.textSecondary }}>
          {currentPath ? baseName(currentPath) : "Untitled.txt"}
        </span>
      </div>

      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setDirty(true);
        }}
        placeholder="Start typing your note or code..."
        className="flex-1 resize-none bg-transparent p-3.5 font-mono text-[12.5px] leading-5 outline-none"
        style={{ color: palette.textPrimary, caretColor: palette.accent }}
      />

      <div
        className="flex h-[24px] shrink-0 items-center gap-4 px-3 text-[10.5px]"
        style={{
          backgroundColor: palette.windowSidebar,
          borderTop: `1px solid ${palette.windowStroke}`,
          color: palette.textSecondary,
        }}
      >
        <span>Lines: {lineCount}</span>
        <span>Words: {wordCount}</span>
        <span>Chars: {text.length}</span>
        <span className="ml-auto">UTF-8</span>
      </div>

      {showSaveAs && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = fs.createFile(WINOS_PATHS.documents, saveAsName, text);
              if (res.ok) {
                setCurrentPath(res.path);
                setDirty(false);
                onFsChanged();
                onTitleChanged(`${res.name} - Notepad`);
                onToast(`Saved ${res.name} to Documents`);
              }
              setShowSaveAs(false);
            }}
            className="w-full max-w-[290px] rounded-[10px] p-4 shadow-2xl"
            style={{ backgroundColor: palette.windowCard, border: `1px solid ${palette.windowStroke}` }}
          >
            <div className="text-[14px] font-semibold" style={{ color: palette.textPrimary }}>
              Save to Documents
            </div>
            <input
              type="text"
              autoFocus
              value={saveAsName}
              onChange={(e) => setSaveAsName(e.target.value)}
              className="mt-3 w-full rounded-[6px] px-3 py-2 text-[12.5px] outline-none"
              style={{
                backgroundColor: palette.windowBg,
                border: `1px solid ${palette.windowStroke}`,
                color: palette.textPrimary,
              }}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveAs(false)}
                className="rounded-[6px] px-3 py-1.5 text-[12px] cursor-pointer"
                style={{ color: palette.textSecondary }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-[6px] px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: palette.accent, color: palette.onAccent }}
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Calculator (CalculatorApp.kt)                                              */
/* -------------------------------------------------------------------------- */
export function WinCalculatorApp({ palette }: { palette: WinOsPalette }) {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [pendingOp, setPendingOp] = useState<string | null>(null);
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [resetOnNext, setResetOnNext] = useState(false);

  const fmt = (n: number) => {
    if (!Number.isFinite(n)) return "Error";
    return Number(n.toPrecision(12)).toString();
  };

  const apply = (a: number, b: number, op: string) => {
    if (op === "+") return a + b;
    if (op === "−") return a - b;
    if (op === "×") return a * b;
    if (op === "÷") return b === 0 ? NaN : a / b;
    return b;
  };

  const onDigit = (d: string) => {
    if (display === "Error") setDisplay("0");
    if (resetOnNext) {
      setDisplay(d === "." ? "0." : d);
      setResetOnNext(false);
    } else if (d === ".") {
      if (!display.includes(".")) setDisplay(display + ".");
    } else {
      setDisplay(display === "0" ? d : (display + d).slice(0, 14));
    }
  };

  const onOp = (op: string) => {
    const cur = parseFloat(display) || 0;
    let nextAcc = cur;
    if (accumulator !== null && pendingOp !== null && !resetOnNext) {
      nextAcc = apply(accumulator, cur, pendingOp);
      setDisplay(fmt(nextAcc));
    }
    setAccumulator(nextAcc);
    setPendingOp(op);
    setExpression(`${fmt(nextAcc)} ${op}`);
    setResetOnNext(true);
  };

  const onEq = () => {
    if (accumulator === null || pendingOp === null) return;
    const cur = parseFloat(display);
    if (Number.isNaN(cur)) return;
    const res = apply(accumulator, cur, pendingOp);
    setExpression(`${fmt(accumulator)} ${pendingOp} ${fmt(cur)} =`);
    setDisplay(fmt(res));
    setAccumulator(null);
    setPendingOp(null);
    setResetOnNext(true);
  };

  const rows = [
    ["%", "CE", "C", "⌫"],
    ["1/x", "x²", "√x", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "−"],
    ["1", "2", "3", "+"],
    ["±", "0", ".", "="],
  ];

  const handleKey = (key: string) => {
    if (key === "C") {
      setDisplay("0");
      setExpression("");
      setAccumulator(null);
      setPendingOp(null);
      setResetOnNext(false);
    } else if (key === "CE") {
      setDisplay("0");
    } else if (key === "⌫") {
      setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
    } else if (key === "±") {
      setDisplay(fmt((parseFloat(display) || 0) * -1));
    } else if (key === "%") {
      setDisplay(fmt((parseFloat(display) || 0) / 100));
    } else if (key === "1/x") {
      const v = parseFloat(display) || 0;
      setDisplay(v === 0 ? "Error" : fmt(1 / v));
    } else if (key === "x²") {
      const v = parseFloat(display) || 0;
      setDisplay(fmt(v * v));
    } else if (key === "√x") {
      const v = parseFloat(display) || 0;
      setDisplay(v < 0 ? "Error" : fmt(Math.sqrt(v)));
    } else if (["+", "−", "×", "÷"].includes(key)) {
      onOp(key);
    } else if (key === "=") {
      onEq();
    } else {
      onDigit(key);
    }
  };

  return (
    <div className="flex h-full w-full flex-col p-3" style={{ backgroundColor: palette.windowBg }}>
      <div className="text-[12px] font-medium" style={{ color: palette.textSecondary }}>
        Standard
      </div>
      <div className="mt-2 flex flex-col items-end px-1.5 py-2">
        <div className="h-[18px] truncate text-[12px]" style={{ color: palette.textSecondary }}>
          {expression}
        </div>
        <div
          className="w-full truncate text-right text-[34px] font-semibold leading-tight"
          style={{ color: palette.textPrimary }}
        >
          {display}
        </div>
      </div>

      <div className="mt-2 grid flex-1 grid-rows-6 gap-1.5">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-4 gap-1.5">
            {row.map((key) => {
              const isEq = key === "=";
              const isDigit = /^[0-9.]$/.test(key) || key === "±";
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className="flex items-center justify-center rounded-[6px] transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: isEq
                      ? palette.accent
                      : isDigit
                        ? palette.windowCard
                        : palette.windowSidebar,
                    border: `1px solid ${isEq ? palette.accent : palette.windowStroke}`,
                    color: isEq ? palette.onAccent : palette.textPrimary,
                    fontSize: isDigit ? 16 : 14,
                    fontWeight: isEq || isDigit ? 600 : 400,
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Terminal / WinOS PowerShell (TerminalApp.kt)                               */
/* -------------------------------------------------------------------------- */
export function WinTerminalApp({
  fs,
  telemetry,
  downloadedApps,
  onFsChanged,
  onOpenOsApp,
  onInstallApp,
}: {
  fs: WinOsFileSystem;
  telemetry: SystemTelemetry;
  downloadedApps: InstalledCustomApp[];
  onFsChanged: () => void;
  onOpenOsApp: (appId: OsAppId, urlOrFile?: string) => void;
  onInstallApp: (query: string) => void;
}) {
  const [cwd, setCwd] = useState<string>(WINOS_PATHS.documents);
  const [lines, setLines] = useState<string[]>([
    "WinOS PowerShell [Version 11.0.26100]",
    "Type 'help' to see available commands.",
    "",
  ]);
  const [cmdInput, setCmdInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const promptPrefix = useMemo(() => {
    const rel = cwd.startsWith(WINOS_PATHS.root)
      ? cwd.slice(WINOS_PATHS.root.length).replace(/^\/+/, "")
      : "";
    return rel ? `PS C:\\${rel.split("/").join("\\")}>` : "PS C:\\>";
  }, [cwd]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines.length]);

  const execute = (raw: string) => {
    const input = raw.trim();
    const out = [`${promptPrefix} ${input}`];
    if (input) {
      const spaceIdx = input.indexOf(" ");
      const cmd = (spaceIdx >= 0 ? input.slice(0, spaceIdx) : input).toLowerCase();
      const arg = spaceIdx >= 0 ? input.slice(spaceIdx + 1).trim() : "";

      if (cmd === "help") {
        out.push(
          "Available commands:",
          "  dir / ls          List files in current directory",
          "  cd <folder>       Change directory (supports .. and /)",
          "  pwd               Print working directory",
          "  mkdir <name>      Create a folder",
          "  touch <file>      Create an empty file",
          "  cat / type <file> Display text file contents",
          "  rm / del <name>   Move file or folder to Recycle Bin",
          "  apps              List built-in & installed apps",
          "  open <app>        Launch built-in app or URL",
          "  install <app>     Install a web app onto desktop",
          "  sysinfo / ver     Show OS & hardware info",
          "  date              Show current date and time",
          "  cls / clear       Clear terminal output",
        );
      } else if (cmd === "cls" || cmd === "clear") {
        setLines([]);
        return;
      } else if (cmd === "pwd") {
        out.push(promptPrefix.replace(/^PS /, "").replace(/>$/, ""));
      } else if (cmd === "date") {
        out.push(new Date().toString());
      } else if (cmd === "ver") {
        out.push(`WinOS 11 (Desktop Environment · ${telemetry.osVersion})`);
      } else if (cmd === "sysinfo") {
        out.push(
          `Device:   ${telemetry.deviceModel}`,
          `OS:       WinOS 11 (${telemetry.osVersion})`,
          `Memory:   ${telemetry.ramUsedMb} MB / ${telemetry.ramTotalMb} MB`,
          `Storage:  ${telemetry.storageUsedGb.toFixed(1)} GB / ${telemetry.storageTotalGb.toFixed(1)} GB`,
          `Battery:  ${telemetry.batteryPercent >= 0 ? `${telemetry.batteryPercent}%` : "N/A"}`,
          `Network:  ${telemetry.isWifiConnected ? "Wi-Fi Connected" : "Offline"}`,
        );
      } else if (cmd === "dir" || cmd === "ls") {
        const items = fs.listDirectory(cwd);
        if (items.length === 0) out.push("(empty directory)");
        else {
          for (const e of items) {
            const kind = e.isDirectory ? "<DIR> " : "      ";
            const size = e.isDirectory ? "" : ` (${WinOsFileSystem.formatSize(e.sizeBytes)})`;
            out.push(`${kind}${e.name}${size}`);
          }
        }
      } else if (cmd === "cd") {
        let next: string = WINOS_PATHS.root;
        if (!arg || arg === "~" || arg === "\\" || arg === "/") next = WINOS_PATHS.root;
        else if (arg === "..") next = parentPath(cwd);
        else next = arg.startsWith("/") ? arg : `${cwd}/${arg}`;
        const safe = fs.sanitizeDir(next);
        if (fs.exists(safe) && fs.isDirectory(safe)) setCwd(safe);
        else out.push(`Directory not found: ${arg}`);
      } else if (cmd === "mkdir") {
        if (!arg) out.push("Usage: mkdir <folder_name>");
        else {
          const res = fs.createFolder(cwd, arg);
          if (res.ok) {
            onFsChanged();
            out.push(`Created directory: ${res.name}`);
          }
        }
      } else if (cmd === "touch") {
        if (!arg) out.push("Usage: touch <filename>");
        else {
          const res = fs.createFile(cwd, arg);
          if (res.ok) {
            onFsChanged();
            out.push(`Created file: ${res.name}`);
          }
        }
      } else if (cmd === "cat" || cmd === "type") {
        if (!arg) out.push("Usage: cat <filename>");
        else {
          const target = `${cwd}/${arg}`;
          if (fs.exists(target) && !fs.isDirectory(target)) {
            out.push(...fs.readText(target).split("\n"));
          } else {
            out.push(`File not found: ${arg}`);
          }
        }
      } else if (cmd === "rm" || cmd === "del") {
        if (!arg) out.push("Usage: rm <name>");
        else {
          const target = `${cwd}/${arg}`;
          if (fs.exists(target)) {
            fs.moveToRecycleBin(target);
            onFsChanged();
            out.push(`Moved to Recycle Bin: ${arg}`);
          } else out.push(`Item not found: ${arg}`);
        }
      } else if (cmd === "apps") {
        out.push("Built-in: explorer, chrome, play store, notepad, calc, terminal, settings, taskmgr, recycle");
        if (downloadedApps.length > 0) {
          out.push(`Installed apps (${downloadedApps.length}): ${downloadedApps.map((a) => a.label).join(", ")}`);
        }
      } else if (cmd === "open") {
        const lower = arg.toLowerCase();
        if (["explorer", "files"].includes(lower)) {
          onOpenOsApp("FILE_EXPLORER");
          out.push("Launching File Explorer...");
        } else if (["browser", "web", "chrome"].includes(lower)) {
          onOpenOsApp("BROWSER");
          out.push("Launching Chrome...");
        } else if (["play store", "playstore", "store"].includes(lower)) {
          onOpenOsApp("PLAY_STORE");
          out.push("Launching Play Store...");
        } else if (lower === "notepad") {
          onOpenOsApp("NOTEPAD");
          out.push("Launching Notepad...");
        } else if (["calc", "calculator"].includes(lower)) {
          onOpenOsApp("CALCULATOR");
          out.push("Launching Calculator...");
        } else if (lower === "settings") {
          onOpenOsApp("SETTINGS");
          out.push("Launching Settings...");
        } else if (["taskmgr", "task manager"].includes(lower)) {
          onOpenOsApp("TASK_MANAGER");
          out.push("Launching Task Manager...");
        } else if (["recycle", "bin"].includes(lower)) {
          onOpenOsApp("RECYCLE_BIN");
          out.push("Launching Recycle Bin...");
        } else if (lower.startsWith("http") || lower.includes(".")) {
          onOpenOsApp("BROWSER", arg);
          out.push(`Opening ${arg} in Chrome...`);
        } else {
          out.push(arg ? `App "${arg}" not found. Try: install ${arg}` : "Usage: open <app_name>");
        }
      } else if (cmd === "install") {
        if (!arg) out.push("Usage: install <app_name_or_url>");
        else {
          onInstallApp(arg);
          out.push(`Installing "${arg}" via Play Store...`);
        }
      } else {
        out.push(`'${cmd}' is not recognized. Type 'help' for commands.`);
      }
    }
    setLines((prev) => [...prev, ...out, ""]);
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#0C0F14] p-3 font-mono text-[12px] leading-[18px]">
      <div className="flex-1 overflow-y-auto whitespace-pre-wrap break-words">
        {lines.map((line, i) => (
          <div key={i} style={{ color: line.startsWith("PS ") ? "#60CDFF" : "#E4E9F2" }}>
            {line || " "}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = cmdInput;
          setCmdInput("");
          execute(val);
        }}
        className="mt-1.5 flex items-center gap-1.5"
      >
        <span className="shrink-0 text-[#6CCB5F]">{promptPrefix}</span>
        <input
          type="text"
          value={cmdInput}
          onChange={(e) => setCmdInput(e.target.value)}
          className="flex-1 bg-transparent text-white outline-none caret-[#60CDFF]"
          autoComplete="off"
        />
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings (SettingsApp.kt)                                                  */
/* -------------------------------------------------------------------------- */
export function WinSettingsApp({
  palette,
  settings,
  telemetry,
  downloadedApps,
  pinnedAppIds,
  onUpdateSettings,
  onOpenCustomApp,
  onTogglePinCustomApp,
}: {
  palette: WinOsPalette;
  settings: OsSettings;
  telemetry: SystemTelemetry;
  downloadedApps: InstalledCustomApp[];
  pinnedAppIds: string[];
  onUpdateSettings: (fn: (prev: OsSettings) => OsSettings) => void;
  onOpenCustomApp: (app: InstalledCustomApp) => void;
  onTogglePinCustomApp: (app: InstalledCustomApp) => void;
}) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const sections = [
    { label: "System", icon: <Computer className="size-4" /> },
    { label: "Personalization", icon: <Paintbrush className="size-4" /> },
    { label: "Network", icon: <Wifi className="size-4" /> },
    { label: "Apps", icon: <AppWindow className="size-4" /> },
    { label: "About", icon: <Info className="size-4" /> },
  ];

  const storagePct = Math.max(
    0,
    Math.min(100, Math.round((telemetry.storageUsedGb / Math.max(1, telemetry.storageTotalGb)) * 100)),
  );

  return (
    <div className="flex h-full w-full" style={{ backgroundColor: palette.windowBg }}>
      {/* Sidebar */}
      <div
        className="hidden sm:flex w-[166px] shrink-0 flex-col gap-0.5 p-2.5"
        style={{ backgroundColor: palette.windowSidebar, borderRight: `1px solid ${palette.windowStroke}` }}
      >
        <div className="px-2 pb-2 text-[16px] font-bold" style={{ color: palette.textPrimary }}>
          Settings
        </div>
        {sections.map((s, idx) => {
          const active = sectionIdx === idx;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => setSectionIdx(idx)}
              className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[12.5px] transition hover:bg-white/10 cursor-pointer"
              style={{
                backgroundColor: active ? `${palette.accent}33` : "transparent",
                color: palette.textPrimary,
                fontWeight: active ? 600 : 400,
              }}
            >
              <span style={{ color: active ? palette.accent : palette.textSecondary }}>{s.icon}</span>
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <div className="flex sm:hidden gap-1.5 pb-1">
          {sections.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setSectionIdx(idx)}
              className="flex flex-1 items-center justify-center rounded-[6px] py-2 cursor-pointer"
              style={{
                backgroundColor: sectionIdx === idx ? palette.accent : palette.windowCard,
                color: sectionIdx === idx ? palette.onAccent : palette.textPrimary,
              }}
              aria-label={s.label}
            >
              {s.icon}
            </button>
          ))}
        </div>

        {sectionIdx === 0 && (
          <>
            <h3 className="text-[18px] font-bold" style={{ color: palette.textPrimary }}>
              System
            </h3>
            <SettingsCard palette={palette}>
              <div className="text-[14px] font-semibold" style={{ color: palette.textPrimary }}>
                {telemetry.deviceModel}
              </div>
              <div className="mt-0.5 text-[11.5px]" style={{ color: palette.textSecondary }}>
                WinOS 11 · {telemetry.osVersion}
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11.5px]" style={{ color: palette.accent }}>
                <Home className="size-3.5" /> Imported from github.com/suryaprakashreddy0207-cyber/Os
              </div>
            </SettingsCard>
            <SettingsCard palette={palette}>
              <div className="text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
                Storage
              </div>
              <div className="mt-0.5 text-[11.5px]" style={{ color: palette.textSecondary }}>
                {telemetry.storageUsedGb.toFixed(1)} GB used of {telemetry.storageTotalGb.toFixed(1)} GB
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full" style={{ width: `${storagePct}%`, backgroundColor: palette.accent }} />
              </div>
            </SettingsCard>
          </>
        )}

        {sectionIdx === 1 && (
          <>
            <h3 className="text-[18px] font-bold" style={{ color: palette.textPrimary }}>
              Personalization
            </h3>
            <SettingsCard palette={palette}>
              <div className="mb-2 text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
                Desktop Wallpaper
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {WALLPAPER_OPTIONS.map((wp) => {
                  const sel = settings.wallpaper === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings((p) => ({
                          ...p,
                          wallpaper: wp.id,
                          darkTheme: wp.id !== "BLOOM_LIGHT",
                        }))
                      }
                      className="flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <div
                        className="h-14 w-full overflow-hidden rounded-[8px]"
                        style={{
                          border: sel ? `2px solid ${palette.accent}` : `1px solid ${palette.windowStroke}`,
                        }}
                      >
                        <img
                          src={wp.src}
                          alt={wp.label}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10.5px]" style={{ color: palette.textPrimary }}>
                        {wp.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </SettingsCard>

            <SettingsCard palette={palette}>
              <SettingToggleRow
                palette={palette}
                title="Dark Mode"
                subtitle="Switch between Dark and Light Mica surfaces"
                checked={settings.darkTheme}
                onChange={(v) => onUpdateSettings((p) => ({ ...p, darkTheme: v }))}
              />
              <div className="my-2.5 h-px" style={{ backgroundColor: palette.windowStroke }} />
              <SettingToggleRow
                palette={palette}
                title="Show Desktop Icons"
                subtitle="Display This PC, Explorer, Chrome & Recycle Bin"
                checked={settings.showDesktopIcons}
                onChange={(v) => onUpdateSettings((p) => ({ ...p, showDesktopIcons: v }))}
              />
              <div className="my-2.5 h-px" style={{ backgroundColor: palette.windowStroke }} />
              <div className="text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
                Taskbar Alignment
              </div>
              <div className="mt-2 flex gap-2">
                {(["CENTER", "LEFT"] as const).map((al) => {
                  const sel = settings.taskbarAlign === al;
                  return (
                    <button
                      key={al}
                      type="button"
                      onClick={() => onUpdateSettings((p) => ({ ...p, taskbarAlign: al }))}
                      className="rounded-[6px] px-3.5 py-1.5 text-[11.5px] font-medium cursor-pointer"
                      style={{
                        backgroundColor: sel ? palette.accent : palette.windowSidebar,
                        color: sel ? palette.onAccent : palette.textPrimary,
                      }}
                    >
                      {al === "CENTER" ? "Center" : "Left"}
                    </button>
                  );
                })}
              </div>
              <div className="my-2.5 h-px" style={{ backgroundColor: palette.windowStroke }} />
              <div className="text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
                Accent Color
              </div>
              <div className="mt-2 flex gap-2.5">
                {ACCENT_OPTIONS.map((opt) => {
                  const sel = settings.accent === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label}
                      onClick={() => onUpdateSettings((p) => ({ ...p, accent: opt.id }))}
                      className="h-7 w-7 rounded-full transition cursor-pointer"
                      style={{
                        backgroundColor: opt.color,
                        boxShadow: sel ? "0 0 0 2px #fff, 0 0 0 4px rgba(0,0,0,0.4)" : "none",
                      }}
                    />
                  );
                })}
              </div>
            </SettingsCard>

            <SettingsCard palette={palette}>
              <label className="block text-[11.5px] mb-1" style={{ color: palette.textSecondary }}>
                Profile Display Name
              </label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => onUpdateSettings((p) => ({ ...p, userName: e.target.value.slice(0, 24) }))}
                className="w-full rounded-[6px] px-3 py-1.5 text-[12.5px] outline-none"
                style={{
                  backgroundColor: palette.windowBg,
                  border: `1px solid ${palette.windowStroke}`,
                  color: palette.textPrimary,
                }}
              />
            </SettingsCard>
          </>
        )}

        {sectionIdx === 2 && (
          <>
            <h3 className="text-[18px] font-bold" style={{ color: palette.textPrimary }}>
              Network &amp; Internet
            </h3>
            <SettingsCard palette={palette}>
              <div className="text-[13.5px] font-semibold" style={{ color: palette.textPrimary }}>
                {telemetry.isWifiConnected ? "Connected (Wi-Fi / Ethernet)" : "Offline"}
              </div>
              <div className="mt-1 text-[11.5px]" style={{ color: palette.textSecondary }}>
                Chrome browsing &amp; Play Store installs route through the live workspace proxy.
              </div>
            </SettingsCard>
          </>
        )}

        {sectionIdx === 3 && (
          <>
            <h3 className="text-[18px] font-bold" style={{ color: palette.textPrimary }}>
              Installed Apps ({downloadedApps.length})
            </h3>
            {downloadedApps.length === 0 ? (
              <SettingsCard palette={palette}>
                <div className="text-[12px]" style={{ color: palette.textSecondary }}>
                  Open Play Store or Chrome to install apps onto your WinOS 11 desktop.
                </div>
              </SettingsCard>
            ) : (
              downloadedApps.map((app) => {
                const pinned = pinnedAppIds.includes(app.id);
                return (
                  <SettingsCard key={app.id} palette={palette}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
                          {app.label}
                        </div>
                        <div className="truncate text-[10.5px]" style={{ color: palette.textSecondary }}>
                          {app.packageName}
                        </div>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onTogglePinCustomApp(app)}
                          className="rounded-[6px] px-2.5 py-1 text-[11px] cursor-pointer"
                          style={{
                            border: `1px solid ${palette.windowStroke}`,
                            color: palette.textPrimary,
                          }}
                        >
                          {pinned ? "On Desktop" : "Pin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCustomApp(app)}
                          className="rounded-[6px] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                          style={{ backgroundColor: palette.accent, color: palette.onAccent }}
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  </SettingsCard>
                );
              })
            )}
          </>
        )}

        {sectionIdx === 4 && (
          <>
            <h3 className="text-[18px] font-bold" style={{ color: palette.textPrimary }}>
              About WinOS 11
            </h3>
            <SettingsCard palette={palette}>
              <div className="space-y-1 text-[12px]" style={{ color: palette.textSecondary }}>
                <div className="text-[13.5px] font-semibold mb-1.5" style={{ color: palette.textPrimary }}>
                  Device Specifications
                </div>
                <div>Device Name: {telemetry.deviceModel}</div>
                <div>Installed RAM: {telemetry.ramTotalMb} MB</div>
                <div>Storage: {telemetry.storageTotalGb.toFixed(1)} GB</div>
                <div>Edition: WinOS 11 Desktop Shell</div>
                <div>Source Repo: github.com/suryaprakashreddy0207-cyber/Os</div>
                <div>Form Factor: {telemetry.isDesktopFormFactor ? "Laptop / Desktop" : "Compact / Mobile"}</div>
              </div>
            </SettingsCard>
          </>
        )}
      </div>
    </div>
  );
}

function SettingsCard({ palette, children }: { palette: WinOsPalette; children: React.ReactNode }) {
  return (
    <div
      className="rounded-[8px] p-3.5"
      style={{ backgroundColor: palette.windowCard, border: `1px solid ${palette.windowStroke}` }}
    >
      {children}
    </div>
  );
}

function SettingToggleRow({
  palette,
  title,
  subtitle,
  checked,
  onChange,
}: {
  palette: WinOsPalette;
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-[13px] font-semibold" style={{ color: palette.textPrimary }}>
          {title}
        </div>
        <div className="text-[11px]" style={{ color: palette.textSecondary }}>
          {subtitle}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="relative h-5 w-10 rounded-full transition cursor-pointer shrink-0"
        style={{ backgroundColor: checked ? palette.accent : "rgba(128,128,128,0.38)" }}
      >
        <span
          className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all"
          style={{ left: checked ? 22 : 2 }}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Task Manager (TaskManagerApp.kt)                                           */
/* -------------------------------------------------------------------------- */
export function WinTaskManagerApp({
  palette,
  telemetry,
  openWindows,
  onFocusWindow,
  onEndTask,
}: {
  palette: WinOsPalette;
  telemetry: SystemTelemetry;
  openWindows: OsWindowState[];
  onFocusWindow: (id: string) => void;
  onEndTask: (id: string) => void;
}) {
  const ramPct = telemetry.ramTotalMb > 0 ? Math.min(100, Math.round((telemetry.ramUsedMb / telemetry.ramTotalMb) * 100)) : 0;
  const storagePct =
    telemetry.storageTotalGb > 0 ? Math.min(100, Math.round((telemetry.storageUsedGb / telemetry.storageTotalGb) * 100)) : 0;

  return (
    <div className="flex h-full w-full flex-col gap-3 overflow-y-auto p-4" style={{ backgroundColor: palette.windowBg }}>
      <h3 className="text-[15px] font-bold" style={{ color: palette.textPrimary }}>
        Performance
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <PerfCard
          palette={palette}
          title="Memory"
          subtitle={`${telemetry.ramUsedMb} / ${telemetry.ramTotalMb} MB (${ramPct}%)`}
          pct={ramPct}
          color={palette.accent}
        />
        <PerfCard
          palette={palette}
          title="Disk (C:)"
          subtitle={`${telemetry.storageUsedGb.toFixed(1)} / ${telemetry.storageTotalGb.toFixed(1)} GB (${storagePct}%)`}
          pct={storagePct}
          color={WIN_COLORS.statusGreen}
        />
      </div>

      <div className="h-px" style={{ backgroundColor: palette.windowStroke }} />
      <h3 className="text-[15px] font-bold" style={{ color: palette.textPrimary }}>
        Open Apps ({openWindows.length})
      </h3>

      {openWindows.length === 0 ? (
        <p className="text-[12px]" style={{ color: palette.textSecondary }}>
          No active windows running.
        </p>
      ) : (
        <div className="space-y-2">
          {openWindows.map((win) => (
            <div
              key={win.id}
              className="flex items-center gap-2.5 rounded-[8px] px-3 py-2"
              style={{ backgroundColor: palette.windowCard, border: `1px solid ${palette.windowStroke}` }}
            >
              <OsAppBadgeIcon appId={win.appId} size={22} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium" style={{ color: palette.textPrimary }}>
                  {win.title}
                </div>
                <div
                  className="text-[10.5px]"
                  style={{ color: win.isMinimized ? palette.textSecondary : WIN_COLORS.statusGreen }}
                >
                  {win.isMinimized ? "Minimized" : "Running"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onFocusWindow(win.id)}
                className="rounded-[6px] px-2.5 py-1 text-[11px] cursor-pointer hover:bg-white/10"
                style={{ border: `1px solid ${palette.windowStroke}`, color: palette.textPrimary }}
              >
                Switch
              </button>
              <button
                type="button"
                onClick={() => onEndTask(win.id)}
                className="rounded-[6px] px-2.5 py-1 text-[11px] cursor-pointer hover:bg-white/10"
                style={{ border: `1px solid ${palette.windowStroke}`, color: WIN_COLORS.statusRed }}
              >
                End task
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PerfCard({
  palette,
  title,
  subtitle,
  pct,
  color,
}: {
  palette: WinOsPalette;
  title: string;
  subtitle: string;
  pct: number;
  color: string;
}) {
  return (
    <div
      className="rounded-[8px] p-3"
      style={{ backgroundColor: palette.windowCard, border: `1px solid ${palette.windowStroke}` }}
    >
      <div className="text-[12.5px] font-semibold" style={{ color: palette.textPrimary }}>
        {title}
      </div>
      <div className="mt-0.5 text-[11px]" style={{ color: palette.textSecondary }}>
        {subtitle}
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
