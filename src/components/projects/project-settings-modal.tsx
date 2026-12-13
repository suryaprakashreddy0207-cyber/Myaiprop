import React, { useState } from "react";
import { X, Settings, Trash2, Check, Loader2, MapPin } from "lucide-react";
import { updateProject, deleteProject, type ProjectItem } from "@/lib/projects-store";
import { getUserAddress, setUserAddress } from "@/lib/subscription";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

interface ProjectSettingsModalProps {
  project: ProjectItem;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: ProjectItem) => void;
}

export function ProjectSettingsModal({
  project,
  isOpen,
  onClose,
  onUpdated,
}: ProjectSettingsModalProps) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description || "");
  const [instructions, setInstructions] = useState(project.instructions || "");
  const [address, setAddress] = useState(project.address || getUserAddress());
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  if (!isOpen) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    try {
      const updates = {
        title: title.trim(),
        description: description.trim(),
        instructions: instructions.trim(),
        address: address.trim(),
      };
      if (address.trim()) {
        setUserAddress(address.trim());
      }
      await updateProject(project.id, updates);
      onUpdated({ ...project, ...updates });
      toast.success("Project settings saved");
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update project");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
      toast.success(`Deleted "${project.title}"`);
      onClose();
      navigate({ to: "/projects" });
    } catch (err: any) {
      toast.error(err.message || "Failed to delete project");
      setIsDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-lg flex-col rounded-2xl bg-[#1b1b1b] border border-white/[0.12] text-white shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#242424] border border-white/[0.1] text-neutral-200">
              <Settings className="size-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-white">Project Settings</h3>
              <p className="text-xs text-neutral-400">Configure instructions, address and details</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#242424] hover:text-white transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="py-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl bg-[#242424] border border-white/[0.1] p-2.5 text-xs text-white placeholder:text-neutral-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
              className="w-full rounded-xl bg-[#242424] border border-white/[0.1] p-2.5 text-xs text-white placeholder:text-neutral-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-neutral-300">
                Project Address / Location
              </label>
              <button
                type="button"
                onClick={() => {
                  const defaultAddr = getUserAddress();
                  setAddress(defaultAddr);
                  toast.success("Default address loaded!");
                }}
                className="text-[11px] text-amber-400 hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <MapPin className="size-3 text-amber-400" /> Auto-fill default address
              </button>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Indiranagar, Bengaluru, Karnataka 560038, India"
              className="w-full rounded-xl bg-[#242424] border border-white/[0.1] p-2.5 text-xs text-white placeholder:text-neutral-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              Custom Instructions for My AI
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Provide specific guidelines, rules, tone, or context for My AI when chatting inside this project..."
              className="w-full rounded-xl bg-[#242424] border border-white/[0.1] p-3 text-xs text-white placeholder:text-neutral-500 focus:border-white/30 focus:outline-none"
            />
            <p className="text-[10px] text-neutral-500 mt-1">
              My AI will follow these instructions during every conversation in this project.
            </p>
          </div>

          {confirmingDelete ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 space-y-2.5">
              <p className="text-xs text-red-200">
                Delete <strong className="text-white">{project.title}</strong> permanently? This cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  {isDeleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                  <span>Confirm Delete</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 flex items-center justify-between border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="size-3.5" />
                <span>Delete Project</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-1.5 text-xs font-medium text-neutral-400 hover:text-white hover:bg-[#242424] transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !title.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-5 py-2 text-xs font-semibold text-neutral-950 transition active:scale-95 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                  <span>Save</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
