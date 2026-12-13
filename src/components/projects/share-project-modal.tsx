import React, { useState } from "react";
import { X, Users, Share2, Mail, Loader2, CheckCircle2, Link2, Copy, Check } from "lucide-react";
import {
  shareProjectWithEmail,
  enableProjectShareLink,
  getCurrentUserDisplayName,
  getCurrentUserEmail,
  type ProjectItem,
} from "@/lib/projects-store";
import { withBasePath } from "@/lib/base-path";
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
  const [isCopyingLink, setIsCopyingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(() =>
    typeof window !== "undefined"
      ? `${window.location.origin}${withBasePath(`/shared/${encodeURIComponent(project.id)}`)}`
      : withBasePath(`/shared/${encodeURIComponent(project.id)}`),
  );
  const [lastShareResult, setLastShareResult] = useState<{
    email: string;
    emailSent: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const senderName = getCurrentUserDisplayName();
  const senderEmail = getCurrentUserEmail();

  async function handleShareEmail(e: React.FormEvent) {
    e.preventDefault();
    const emails = email
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (emails.length === 0 || emails.some((em) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSharing(true);
    try {
      let sentCount = 0;
      for (const em of emails) {
        const res = await shareProjectWithEmail(project.id, em);
        if (res.emailSent) sentCount++;
        setLastShareResult({ email: em, emailSent: res.emailSent });
      }
      if (sentCount > 0) {
        toast.success(`Project shared with ${emails.join(", ")} and email notification sent.`);
      } else {
        toast.success(
          `Project shared with ${emails.join(", ")}. It now appears in their "Shared with you" tab.`,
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

  async function handleCopyShareLink() {
    setIsCopyingLink(true);
    try {
      const url = await enableProjectShareLink(project.id);
      setShareUrl(url);
      await navigator.clipboard?.writeText(url);
      setLinkCopied(true);
      toast.success("Shareable project link copied!");
      onUpdated?.();
      setTimeout(() => setLinkCopied(false), 2500);
    } catch (err: any) {
      toast.error(err?.message || "Could not copy share link");
    } finally {
      setIsCopyingLink(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-md flex-col rounded-2xl bg-[#1b1b1b] border border-white/[0.12] text-white shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Share2 className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-white">Share Project</h3>
              <p className="text-xs text-neutral-400 truncate">{project.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="py-5 space-y-4">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Invite people by email from{" "}
            <span className="font-semibold text-white">{senderName}</span> ({senderEmail}) or share a direct link so collaborators can access this project.
          </p>

          <form onSubmit={handleShareEmail} className="space-y-2.5">
            <label className="block text-xs font-medium text-neutral-300">
              Invite People by Email
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full rounded-xl bg-[#242424] border border-white/[0.1] py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-neutral-500 focus:border-white/30 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSharing || !email.trim()}
                className="rounded-xl bg-white hover:bg-neutral-200 px-4 py-2.5 text-xs font-semibold text-neutral-950 transition disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSharing ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  "Send Invite"
                )}
              </button>
            </div>
          </form>

          {/* Direct Shareable Link */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-medium text-neutral-300">
              Direct Share Link
            </label>
            <div className="flex items-center gap-2 rounded-xl bg-[#242424] border border-white/[0.1] p-1.5 pl-3">
              <Link2 className="size-3.5 text-neutral-400 shrink-0" />
              <span className="text-[11px] text-neutral-300 truncate flex-1 select-all">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyShareLink}
                disabled={isCopyingLink}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b1b1b] hover:bg-[#2a2a2a] border border-white/[0.12] px-3 py-1.5 text-[11px] font-medium text-white transition cursor-pointer shrink-0 whitespace-nowrap"
              >
                {isCopyingLink ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : linkCopied ? (
                  <>
                    <Check className="size-3 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          {lastShareResult && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>
                Shared with <strong>{lastShareResult.email}</strong> under your name ({senderName}).
                {lastShareResult.emailSent
                  ? " Email notification delivered."
                  : " Added to their Shared with you tab."}
              </span>
            </div>
          )}

          {project.sharedWith && project.sharedWith.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-neutral-400 mb-2 flex items-center gap-1.5">
                <Users className="size-3.5 text-neutral-300" />
                <span>Shared with ({project.sharedWith.length})</span>
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {project.sharedWith.map((em, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-[#242424] border border-white/[0.08] px-3 py-2 text-xs text-neutral-200"
                  >
                    <span className="truncate">{em}</span>
                    <span className="text-[11px] text-emerald-300/90 shrink-0 ml-2">
                      Collaborator
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#242424] border border-white/[0.1] px-4 py-2 text-xs font-medium text-neutral-200 hover:text-white hover:bg-[#2a2a2a] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
