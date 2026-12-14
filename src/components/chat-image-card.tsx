import { Download, ExternalLink, Globe, Sliders } from "lucide-react";
import { toast } from "sonner";

interface ChatImageCardProps {
  imageUrl: string;
  alt?: string;
  imageEngine?: string;
  imageModel?: string;
  onEdit?: (
    editPrompt: string,
    originalUrl: string,
    aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3",
    imageModel?: string,
    imageSize?: "1K" | "2K" | "4K",
  ) => void;
  onOpenEditor?: (imageUrl: string) => void;
  isEditing?: boolean;
}

export function ChatImageCard({
  imageUrl,
  alt = "Google Web Image",
  imageEngine,
  onOpenEditor,
}: ChatImageCardProps) {
  function handleDownload() {
    try {
      const a = document.createElement("a");
      a.href = imageUrl;
      a.download = `google-image-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Image download started");
    } catch {
      toast.info("Right-click image and choose Save Image As to download.");
    }
  }

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0b162f] shadow-md transition hover:shadow-lg">
      {/* Image Preview */}
      <div className="relative group bg-black/20 overflow-hidden">
        <img
          src={imageUrl}
          alt={alt}
          className="w-full object-cover max-h-[460px] transition-transform duration-300 group-hover:scale-[1.01]"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.dataset.triedFallback) {
              target.dataset.triedFallback = "true";
              const safeAlt = (alt || "MyGen Image").replace(/[<>&"']/g, "").slice(0, 48);
              const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#081226"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="40" y="540" fill="#fff" font-family="system-ui,sans-serif" font-size="22" font-weight="600">${safeAlt}</text></svg>`;
              target.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            }
          }}
        />

        {/* Floating Quick Action Overlay */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(imageUrl)}
              className="flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-white/20 transition cursor-pointer whitespace-nowrap"
              title="Open in Image Editor"
            >
              <Sliders className="size-3" />
              <span>Editor</span>
            </button>
          )}
          <a
            href={imageUrl}
            target="_blank"
            rel="noreferrer"
            className="flex size-7 items-center justify-center rounded-lg bg-black/70 text-white backdrop-blur-md hover:bg-black/90 transition"
            title="Open original image"
          >
            <ExternalLink className="size-3.5" />
          </a>
          <button
            type="button"
            onClick={handleDownload}
            className="flex size-7 items-center justify-center rounded-lg bg-black/70 text-white backdrop-blur-md hover:bg-black/90 transition cursor-pointer"
            title="Download image"
          >
            <Download className="size-3.5" />
          </button>
        </div>

        {/* Source Attribution */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur-md">
          <Globe className="size-2.5 text-cyan-300" />
          <span>{imageEngine || "Google Images"}</span>
        </div>
      </div>

      {/* Action Footer Bar */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#141414] px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          {onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(imageUrl)}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-medium text-neutral-200 hover:bg-white/[0.12] hover:text-white transition cursor-pointer whitespace-nowrap"
            >
              <Sliders className="size-3.5" />
              <span>Image Editor</span>
            </button>
          )}
          <a
            href={imageUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-neutral-300 hover:bg-white/10 hover:text-white transition whitespace-nowrap"
          >
            <ExternalLink className="size-3.5" />
            <span>Open</span>
          </a>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-neutral-300 hover:text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
        >
          <Download className="size-3.5" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>
    </div>
  );
}

