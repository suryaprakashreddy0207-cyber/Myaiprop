import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  X,
  Share2,
  Mail,
  Check,
  Copy,
  Trash2,
  Edit3,
  Eye,
  UserPlus,
  Globe,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { publishPresentationUrl } from "@/lib/presentations.functions";
import {
  sharePresentationWithEmail,
  removeCollaboratorFromPresentation,
  type PresentationDeckItem,
  type PresentationCollaborator,
} from "@/lib/presentations-store";
import { cn } from "@/lib/utils";
import { getStandaloneAppOrigin } from "@/hooks/use-pwa-install";

interface SharePresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  deck: PresentationDeckItem | null;
  onDeckUpdated?: (updated: PresentationDeckItem) => void;
}

export function SharePresentationModal({
  isOpen,
  onClose,
  deck,
  onDeckUpdated,
}: SharePresentationModalProps) {
  const [emailInput, setEmailInput] = useState("");
  const [selectedRole, setSelectedRole] = useState<"edit" | "view">("edit");
  const [copiedLink, setCopiedLink] = useState(false);
  const [publishingLive, setPublishingLive] = useState(false);
  const [liveUrl, setLiveUrl] = useState<string | null>(null);
  const publishDeckFn = useServerFn(publishPresentationUrl);

  if (!isOpen || !deck) return null;

  const targetDeck = deck;
  const collaborators: PresentationCollaborator[] = targetDeck.sharedWith || [];

  function handleAddCollaborator(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    const updated = sharePresentationWithEmail(targetDeck.id, cleanEmail, selectedRole);
    if (updated) {
      onDeckUpdated?.(updated);
      setEmailInput("");
      toast.success(
        `Shared with ${cleanEmail} (${selectedRole === "edit" ? "Can edit" : "Can view only"})!`,
      );
    }
  }

  function handleRemove(colEmail: string) {
    const updated = removeCollaboratorFromPresentation(targetDeck.id, colEmail);
    if (updated) {
      onDeckUpdated?.(updated);
      toast.info(`Removed ${colEmail} from collaborators.`);
    }
  }

  async function handleCopyLink() {
    const shareUrl = `${getStandaloneAppOrigin()}/presentations/${targetDeck.id}?share=${selectedRole}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success("Presentation share link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      toast.error("Failed to copy link");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-md flex-col rounded-[28px] border border-white/[0.12] bg-[#1b1b1b] text-white shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Share2 className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">Share Presentation</h3>
              <p className="text-[11px] text-neutral-400 truncate max-w-[240px]">{deck.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* Email Invite Form */}
          <form onSubmit={handleAddCollaborator} className="space-y-3">
            <label className="text-xs font-semibold text-neutral-300 block">
              Share with friends or team via email:
            </label>
            <div className="flex flex-col gap-2">
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 size-4 text-neutral-400 pointer-events-none" />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="friend@company.com"
                  className="w-full rounded-2xl border border-white/[0.1] bg-[#242424] pl-10 pr-3 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                />
              </div>

              {/* Role Permission Selector: Can Edit vs Can View */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex rounded-xl border border-white/[0.1] bg-[#141414] p-1">
                  <button
                    type="button"
                    onClick={() => setSelectedRole("edit")}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                      selectedRole === "edit"
                        ? "bg-white text-neutral-950 shadow-xs"
                        : "text-neutral-400 hover:text-white",
                    )}
                  >
                    <Edit3 className="size-3" />
                    <span>Can edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("view")}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                      selectedRole === "view"
                        ? "bg-white text-neutral-950 shadow-xs"
                        : "text-neutral-400 hover:text-white",
                    )}
                  >
                    <Eye className="size-3" />
                    <span>View only</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!emailInput.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-950 shadow-sm disabled:opacity-40 transition cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <UserPlus className="size-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </form>

          {/* Quick Share Link */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-200">Shareable Link</span>
              <span className="text-[10px] text-neutral-400 font-mono">
                Anyone with link: {selectedRole === "edit" ? "Can edit" : "View only"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-[#242424] px-3.5 py-2 text-xs text-neutral-200 hover:bg-[#2a2a2a] hover:text-white transition cursor-pointer"
            >
              <span className="truncate text-neutral-300 font-mono text-[11px]">
                {typeof window !== "undefined"
                  ? `${getStandaloneAppOrigin()}/presentations/${deck.id}?share=${selectedRole}`
                  : `/presentations/${deck.id}`}
              </span>
              <div className="flex items-center gap-1 shrink-0 font-semibold text-white">
                {copiedLink ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                <span>{copiedLink ? "Copied" : "Copy"}</span>
              </div>
            </button>

            <div className="pt-1 flex items-center justify-between gap-2">
              {liveUrl ? (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 px-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 transition whitespace-nowrap"
                >
                  <ExternalLink className="size-3.5" />
                  <span>Open Live Presentation ({liveUrl})</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled={publishingLive}
                  onClick={async () => {
                    setPublishingLive(true);
                    try {
                      const res = await publishDeckFn({
                        data: {
                          id: targetDeck.id,
                          title: targetDeck.title,
                          slides: targetDeck.slides?.length ? targetDeck.slides : [{ title: targetDeck.title, bullets: ["Presentation overview"] }],
                        },
                      });
                      setLiveUrl(res.url);
                      toast.success(`Live URL created: ${res.url}`);
                    } catch (err: any) {
                      toast.error(err?.message || "Failed to publish presentation URL");
                    } finally {
                      setPublishingLive(false);
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] py-2 px-3 text-xs font-bold text-white hover:bg-[#2a2a2a] transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {publishingLive ? <Loader2 className="size-3.5 animate-spin" /> : <Globe className="size-3.5" />}
                  <span>Create Public Live Presentation URL</span>
                </button>
              )}
            </div>
          </div>

          {/* Collaborator List */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
              People with access ({collaborators.length + 1})
            </label>

            {/* Owner item */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#242424] p-2.5 text-xs border border-white/[0.08]">
              <div className="flex items-center gap-2 truncate">
                <div className="flex size-7 items-center justify-center rounded-full bg-white text-[11px] font-bold text-neutral-950">
                  {deck.ownerEmail ? deck.ownerEmail[0].toUpperCase() : "Y"}
                </div>
                <div className="truncate">
                  <div className="font-semibold text-white truncate">
                    {deck.ownerEmail || "You (Owner)"}
                  </div>
                  <div className="text-[10px] text-neutral-400">Deck Creator</div>
                </div>
              </div>
              <span className="rounded-full bg-[#1b1b1b] border border-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-neutral-300">
                Owner
              </span>
            </div>

            {/* Collaborators list */}
            {collaborators.map((c) => (
              <div
                key={c.email}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#242424] p-2.5 text-xs border border-white/[0.08]"
              >
                <div className="flex items-center gap-2 truncate">
                  <div className="flex size-7 items-center justify-center rounded-full bg-[#303030] text-[11px] font-bold text-white">
                    {c.email[0].toUpperCase()}
                  </div>
                  <div className="truncate">
                    <div className="font-semibold text-white truncate">{c.email}</div>
                    <div className="text-[10px] text-neutral-400">
                      Added {new Date(c.sharedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      c.role === "edit"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-[#1b1b1b] text-neutral-300 border border-white/[0.1]",
                    )}
                  >
                    {c.role === "edit" ? "Can edit" : "View only"}
                  </span>
                  <button
                    onClick={() => handleRemove(c.email)}
                    className="p-1 text-neutral-400 hover:text-red-400 transition cursor-pointer"
                    title="Remove access"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
