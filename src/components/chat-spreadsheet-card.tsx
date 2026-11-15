import React, { useState } from "react";
import {
  Table as TableIcon,
  Download,
  Plus,
  Trash2,
  ArrowRight,
  Maximize2,
  X,
  Sparkles,
  Calculator,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ChatSheetData {
  title: string;
  columns: string[];
  rows: string[][];
  summary?: string;
}

interface ChatSpreadsheetCardProps {
  sheet: ChatSheetData;
  className?: string;
}

export function ChatSpreadsheetCard({ sheet, className }: ChatSpreadsheetCardProps) {
  const [data, setData] = useState<ChatSheetData>(sheet);
  const [isEditingFull, setIsEditingFull] = useState(false);

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    setData((prev) => {
      const nextRows = prev.rows.map((r, rIdx) =>
        rIdx === rowIndex ? r.map((c, cIdx) => (cIdx === colIndex ? value : c)) : r,
      );
      return { ...prev, rows: nextRows };
    });
  };

  const handleAddRow = () => {
    setData((prev) => ({
      ...prev,
      rows: [...prev.rows, new Array(prev.columns.length).fill("")],
    }));
    toast.success("Added new row");
  };

  const handleDownloadCsv = () => {
    let csv = data.columns.map((c) => `"${c.replace(/"/g, '""')}"`).join(",") + "\n";
    data.rows.forEach((row) => {
      csv += row.map((c) => `"${(c || "").replace(/"/g, '""')}"`).join(",") + "\n";
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.title.toLowerCase().replace(/[^a-z0-9]/g, "-") || "spreadsheet"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("Spreadsheet downloaded as CSV!");
  };

  return (
    <div
      className={cn(
        "my-3 w-full max-w-2xl rounded-2xl border border-blue-500/30 bg-[#081228] p-4 text-white shadow-2xl",
        className,
      )}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-blue-900/40 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md">
            <TableIcon className="size-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              {data.title || "Interactive Spreadsheet"}
              <Sparkles className="size-3 text-cyan-400" />
            </h4>
            <span className="text-[10px] text-blue-300/60">
              {data.rows.length} rows × {data.columns.length} columns
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-1 rounded-xl border border-blue-500/30 bg-blue-950/40 px-2.5 py-1.5 text-xs font-medium text-blue-200 hover:text-white transition cursor-pointer"
            title="Download CSV"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsEditingFull(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition cursor-pointer"
          >
            <span>Continue to Edit</span>
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Embedded Table View */}
      <div className="mt-3 overflow-x-auto rounded-xl border border-blue-900/40 bg-[#050c1e]">
        <table className="w-full text-left text-xs text-blue-200">
          <thead className="bg-[#0b1736] text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-blue-900/50">
            <tr>
              {data.columns.map((col, idx) => (
                <th key={idx} className="px-3 py-2 border-r border-blue-900/30 last:border-r-0">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-950/60">
            {data.rows.slice(0, 6).map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-blue-900/20">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3 py-1.5 border-r border-blue-900/20 last:border-r-0 font-mono text-[11px]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {data.rows.length > 6 && (
          <div className="p-2 text-center text-[10px] text-blue-400/60 bg-blue-950/20 border-t border-blue-900/30">
            + {data.rows.length - 6} more rows. Click "Continue to Edit" to view and edit all.
          </div>
        )}
      </div>

      {/* Full Screen Spreadsheet Editor Modal */}
      {isEditingFull && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col rounded-3xl border border-blue-500/30 bg-[#070e22] text-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-blue-900/40 px-6 py-4 bg-[#0a1432]/90">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md">
                  <TableIcon className="size-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {data.title}
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Sheet Studio
                    </span>
                  </h3>
                  <p className="text-xs text-blue-300/70">Edit formulas, cells, and export directly</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-900/30 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Add Row
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shadow-md"
                >
                  <Download className="size-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingFull(false)}
                  className="rounded-xl p-1.5 text-blue-300/60 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-[#050c1e]">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0b1736] border-b border-blue-800">
                    <th className="p-2 w-10 text-center font-mono text-[10px] text-blue-400">#</th>
                    {data.columns.map((col, idx) => (
                      <th key={idx} className="p-2 border-r border-blue-900/40 text-left font-bold text-white">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-blue-950 hover:bg-blue-900/20">
                      <td className="p-2 text-center font-mono text-[10px] text-blue-400 bg-[#070e24]">
                        {rIdx + 1}
                      </td>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-0 border-r border-blue-900/20">
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                            className="w-full bg-transparent px-2.5 py-1.5 text-xs text-white font-mono outline-none focus:bg-blue-600/20 focus:ring-1 focus:ring-cyan-400"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
