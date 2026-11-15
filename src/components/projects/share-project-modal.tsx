import React, { useState } from "react";
import { X, Users, Share2, Mail, Loader2, CheckCircle2 } from "lucide-react";
import {
  shareProjectWithEmail,
  getCurrentUserDisplayName,
  getCurrentUserEmail,
  type ProjectItem,
} from "@/lib/projects-store";
import { toast } from "sonner";

interface ShareProjectModalProps {
  project: ProjectItem;
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

export function ShareProjectModal({
  project,
  isOpen,
  onClose,
  onUpdated,
}: ShareProjectModalProps) {
  const [email, setEmail] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [lastShareResult, setLastShareResult] = useState<{
    email: string;
    emailSent: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const senderName = getCurrentUserDisplayName();
  const senderEmail = getCurrentUserEmail();

  async function handleShareEmail(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSharing(true);
    try {
      const res = await shareProjectWithEmail(project.id, clean);
      setLastShareResult({ email: clean, emailSent: res.emailSent });
      if (res.emailSent) {
        toast.success(`Project shared with ${clean} and email notification sent.`);
      } else {
        toast.success(
          `Project shared with ${clean}. It now appears in their "Shared with you" tab.`,
        );
      }
      setEmail("");
      onUpdated?.();
    } catch (err: any) {
      toast.error(err.message || "Failed to share project");
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-md flex-col rounded-2xl bg-[#0c1938] border border-blue-500/30 text-white shadow-2xl shadow-blue-950 p-6">
        <div className="flex items-center justify-between pb-4 border-b border-blue-500/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300">
              <Share2 className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-white">Share Project by Email</h3>
              <p className="text-xs text-blue-200/80 truncate">{project.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="py-5 space-y-4">
          <p className="text-xs text-blue-200/80 leading-relaxed">
            Projects can only be shared via email. Sharing sends an invitation from{" "}
            <span className="font-semibold text-white">{senderName}</span> ({senderEmail}) and lists this project in their{" "}
            <span className="font-semibold text-white">Shared with you</span> tab.
          </p>

          <form onSubmit={handleShareEmail} className="space-y-3">
            <label className="block text-xs font-medium text-blue-200">
              Recipient Email Address
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-blue-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full rounded-xl bg-[#070e20] border border-blue-500/30 py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSharing || !email.trim()}
                className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSharing ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  "Send Invite"
                )}
              </button>
            </div>
          </form>

          {lastShareResult && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>
                Shared with <strong>{lastShareResult.email}</strong> under your name ({senderName}).
                {lastShareResult.emailSent
                  ? " Email notification delivered."
                  : " Server email delivery requires SMTP/Gmail env configuration."}
              </span>
            </div>
          )}

          {project.sharedWith && project.sharedWith.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-blue-300 mb-2 flex items-center gap-1.5">
                <Users className="size-3.5 text-cyan-400" />
                <span>Shared with ({project.sharedWith.length})</span>
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {project.sharedWith.map((em, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-[#070e20] border border-blue-500/20 px-3 py-2 text-xs text-blue-200"
                  >
                    <span className="truncate">{em}</span>
                    <span className="text-[11px] text-blue-300/70 shrink-0 ml-2">
                      Email Access
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-blue-500/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600/20 border border-blue-500/30 px-4 py-2 text-xs font-medium text-blue-200 hover:text-white hover:bg-blue-600/30 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
