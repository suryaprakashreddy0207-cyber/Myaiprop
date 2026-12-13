import {
  X,
  Sliders,
  Smartphone,
  CheckCircle2,
  LogIn,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PWAInstallCard } from "@/components/pwa-install-card";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { withBasePath } from "@/lib/base-path";
import type { AppUserSession } from "@/lib/user-session";

export interface AppSettingsModalProps {
  open: boolean;
  onClose: () => void;
  activeUser: AppUserSession | null;
  onOpenCustomizeAI?: () => void;
  onOpenDeviceInstaller?: () => void;
  onSignOut?: () => void;
}

export function AppSettingsModal({
  open,
  onClose,
  activeUser,
  onOpenCustomizeAI,
  onOpenDeviceInstaller,
  onSignOut,
}: AppSettingsModalProps) {
  const { isInstalled } = usePWAInstall();

  if (!open) return null;

  const accountInitial = activeUser?.displayName
    ? activeUser.displayName.charAt(0).toUpperCase()
    : activeUser?.email
      ? activeUser.email.charAt(0).toUpperCase()
      : "M";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#1b1b1b] text-neutral-100 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-settings-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div>
            <h2 id="app-settings-title" className="text-lg font-semibold tracking-tight text-white">
              Settings
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              App installation, workspace preferences, and account
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-xl text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
            aria-label="Close settings"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* App Download Section (Shown when user has not installed the app) */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-medium text-neutral-400">Device App</h3>
            {!isInstalled ? (
              <PWAInstallCard variant="dark" />
            ) : (
              <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-4">
                <img
                  src={withBasePath("/logo.png")}
                  alt="My AI Pro Logo"
                  className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-emerald-400/30"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>App Installed</span>
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-300">
                    Running My AI Pro directly from your device.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Preferences Section */}
          {(onOpenCustomizeAI || onOpenDeviceInstaller) && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-medium text-neutral-400">Workspace &amp; Devices</h3>
              <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#242424]">
                {onOpenCustomizeAI && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCustomizeAI();
                    }}
                    className="flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.04] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200">
                        <Sliders className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white">
                          Customize My AI &amp; Theme
                        </div>
                        <div className="text-xs text-neutral-400 truncate">
                          Navigation modules, palette, and response style
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-neutral-500" />
                  </button>
                )}

                {onOpenDeviceInstaller && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDeviceInstaller();
                    }}
                    className="flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.04] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-neutral-200">
                        <Smartphone className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white">
                          Mobile &amp; Smart TV Installer
                        </div>
                        <div className="text-xs text-neutral-400 truncate">
                          Send app installer to another phone or TV
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-neutral-500" />
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Account Section (includes Log Out here in Settings only) */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-medium text-neutral-400">Account</h3>
            <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#242424]">
              {activeUser ? (
                <div className="flex items-center gap-3.5 px-4 py-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-neutral-950">
                    {accountInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-white truncate">
                      {activeUser.displayName || "My AI Pro User"}
                    </div>
                    <div className="text-xs text-neutral-400 truncate">
                      {activeUser.email}
                      <span aria-hidden="true"> · </span>
                      <span className="text-emerald-400">Cloud sync active</span>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={onClose}
                  className="flex min-h-[52px] items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-neutral-200 hover:bg-white/[0.04] hover:text-white transition"
                >
                  <span className="flex items-center gap-3">
                    <LogIn className="size-4 text-neutral-300" />
                    <span>Sign in to sync chats &amp; history</span>
                  </span>
                  <ChevronRight className="size-4 text-neutral-500" />
                </Link>
              )}

              {onSignOut && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSignOut();
                  }}
                  className="flex w-full min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <LogOut className="size-4 shrink-0" />
                    <span>Log out</span>
                  </span>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-white/[0.08] bg-[#141414]/60 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-white px-5 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
