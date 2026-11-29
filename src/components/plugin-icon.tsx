import React from "react";
import { cn } from "@/lib/utils";

interface PluginIconProps {
  type: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  imageSrc?: string;
}

export function PluginIcon({ type, className, size = "md", imageSrc }: PluginIconProps) {
  const sizeClasses = {
    sm: "size-8 rounded-lg text-xs p-1.5",
    md: "size-12 rounded-xl text-sm p-2",
    lg: "size-14 rounded-2xl text-base p-2.5",
    xl: "size-16 rounded-2xl text-lg p-3",
  }[size];

  if (imageSrc) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-black/90 shadow-lg shrink-0 overflow-hidden border border-white/10",
          sizeClasses,
          className
        )}
      >
        <img src={imageSrc} alt={type} className="size-full object-contain" />
      </div>
    );
  }

  switch (type) {
    // 1. CANVA - Official vibrant gradient badge with authentic curved cursive C
    case "canva":
      return (
        <div
          className={cn(
            "flex items-center justify-center shadow-lg shrink-0 overflow-hidden",
            "bg-gradient-to-tr from-[#00c4cc] via-[#2672ff] to-[#7d2ae8]",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white drop-shadow-sm" viewBox="0 0 100 100">
            <path d="M51.2 18.5c-19.4 0-33.8 14.5-33.8 34.3 0 19.8 14.7 33.6 34.9 33.6 12.3 0 21.6-5.1 27.2-13.8 1.4-2.2.3-4.8-2.1-5.4-2.2-.6-4.4.8-5.6 2.5-4.2 6.1-11.2 9.8-19.5 9.8-14.7 0-25.2-10.2-25.2-26.7 0-16.7 10.7-27.4 24.8-27.4 10.2 0 17.5 5.5 21 12.8.9 1.9 3.2 2.7 5.1 1.8 1.9-.9 2.7-3.2 1.8-5.1-4.8-10.5-14.8-16.5-28.6-16.5z" />
            <circle cx="58" cy="46" r="3" fill="#ffffff" opacity="0.9" />
          </svg>
        </div>
      );

    // 2. GITHUB - Official Invertocat on dark graphite
    case "github":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#0d1117] text-white shadow-lg shrink-0 border border-white/10",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
        </div>
      );

    // 3. GMAIL - Official Google Workspace 4-color M
    case "gmail":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M1.5 5.25v13.5c0 .966.784 1.75 1.75 1.75h3.5v-9.5L1.5 7.25z"
            />
            <path
              fill="#34A853"
              d="M17.25 20.5h3.5c.966 0 1.75-.784 1.75-1.75V5.25l-5.25 3.75v11.5z"
            />
            <path
              fill="#EA4335"
              d="M17.25 5.25L12 9 6.75 5.25V11l5.25 3.75 5.25-3.75V5.25z"
            />
            <path
              fill="#FBBC04"
              d="M6.75 5.25L12 9l5.25-3.75L18.5 4a1.75 1.75 0 0 0-2.75-1.42L12 5.25 8.25 2.58A1.75 1.75 0 0 0 5.5 4l1.25 1.25z"
            />
          </svg>
        </div>
      );

    // 4. GOOGLE DRIVE - Official 3-color Google Drive Triangle
    case "googledrive":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 87.3 78">
            <path
              d="m6.6 66.85 3.85 6.65c.8 1.4 1.9 2.5 3.2 3.3l12.3-21.3H1.3c0 1.5.4 3 1.2 4.3l4.1 7.05z"
              fill="#0066da"
            />
            <path
              d="M43.65 25 29.35 0c-1.4.8-2.5 1.9-3.3 3.3L1.2 45.45c-.8 1.4-1.2 2.9-1.2 4.45h24.7L43.65 25z"
              fill="#00ac47"
            />
            <path
              d="M73.55 76.8c1.3-.8 2.4-1.9 3.2-3.3l7.35-12.75c.8-1.4 1.2-2.9 1.2-4.45H60.65l6.45 11.2 6.45 9.3z"
              fill="#ea4335"
            />
            <path
              d="M43.65 25 57.95 0H29.35l14.3 25z"
              fill="#00832d"
            />
            <path
              d="M59.8 53.3H26.05L13.7 74.6c1.4.9 3 1.4 4.7 1.4h50.5c1.7 0 3.3-.5 4.7-1.4L59.8 53.3z"
              fill="#2684fc"
            />
            <path
              d="m73.55 3.3c-.8-1.4-1.9-2.5-3.2-3.3L57.95 25l12.3 21.3h24.7c0-1.5-.4-3-1.2-4.45L73.55 3.3z"
              fill="#ffba00"
            />
          </svg>
        </div>
      );

    // 5. GOOGLE CALENDAR - Official 4-color Google Workspace Calendar
    case "googlecalendar":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 100 100">
            <rect x="15" y="20" width="70" height="65" rx="12" fill="#ffffff" stroke="#4285F4" strokeWidth="6" />
            <path d="M15 32h70V20a12 12 0 0 0-12-12H27a12 12 0 0 0-12 12v12z" fill="#4285F4" />
            <circle cx="32" cy="18" r="4" fill="#ffffff" />
            <circle cx="68" cy="18" r="4" fill="#ffffff" />
            <text x="50" y="66" textAnchor="middle" fill="#1f1f1f" fontSize="34" fontWeight="800" fontFamily="sans-serif">
              31
            </text>
            <rect x="73" y="10" width="8" height="8" rx="2" fill="#EA4335" />
            <rect x="73" y="73" width="8" height="8" rx="2" fill="#34A853" />
            <rect x="19" y="73" width="8" height="8" rx="2" fill="#FBBC04" />
          </svg>
        </div>
      );

    // 6. HEALTH - Official Apple Health Heart on radial coral gradient
    case "health":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-br from-[#ff3b69] via-[#ff2d55] to-[#d60036] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white drop-shadow-sm" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      );

    // 7. DROPBOX - Official Dropbox 5-rhombus open box
    case "dropbox":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#0061ff] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M6 2.5l6 3.8-6 3.8-6-3.8 6-3.8zm12 0l6 3.8-6 3.8-6-3.8 6-3.8zm-12 7.7l6 3.8-6 3.8-6-3.8 6-3.8zm12 0l6 3.8-6 3.8-6-3.8 6-3.8zM6 18l6-3.8 6 3.8-6 3.8-6-3.8z" />
          </svg>
        </div>
      );

    // 8. HUBSPOT - Official HubSpot Sprocket
    case "hubspot":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#ff7a59] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M18.8 8.2c-.7 0-1.3.4-1.6 1L12.5 6V4.4c.7-.3 1.2-1 1.2-1.8 0-1.1-.9-2-2-2s-2 .9-2 2c0 .8.5 1.5 1.2 1.8V6L6.2 9.2c-.3-.6-.9-1-1.6-1-1.1 0-2 .9-2 2s.9 2 2 2c.7 0 1.3-.4 1.6-1l4.7 3.2v3.7c-.7.3-1.2 1-1.2 1.8 0 1.1.9 2 2 2s2-.9 2-2c0-.8-.5-1.5-1.2-1.8v-3.7l4.7-3.2c.3.6.9 1 1.6 1 1.1 0 2-.9 2-2s-.9-2-2-2z" />
          </svg>
        </div>
      );

    // 9. STRIPE - Official Stripe Blurple with slanted S
    case "stripe":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-tr from-[#5433ff] via-[#635bff] to-[#7a6bff] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white drop-shadow-sm" viewBox="0 0 24 24">
            <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C17.652.877 15.05.3 12.392.3 6.946.3 3.31 3.197 3.31 7.608c0 4.671 3.96 5.86 7.426 7.037 2.584.877 3.447 1.602 3.447 2.585 0 1.042-.99 1.545-2.404 1.545-2.072 0-5.067-.99-7.23-2.164l-.907 5.615c2.083.99 5.378 1.674 8.28 1.674 5.702 0 9.47-2.736 9.47-7.391 0-4.697-3.83-5.914-7.416-7.359z" />
          </svg>
        </div>
      );

    // 10. NOTION - Official 3D Isometric Book & Stylized N
    case "notion":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 100 100">
            <path
              fill="#000000"
              d="M19.5 19.8l47.7-6.2c4.1-.5 6.3 1.3 7.3 4.4l12.7 44.8c1 3.6-.5 5.7-4.1 6.2L35.4 75.2c-4.1.5-6.8-1.5-7.8-4.6L14.9 25.8c-1-3.6.5-5.5 4.6-6z"
              opacity="0.08"
            />
            <path
              fill="#000000"
              d="M16 18c0-3.3 2.7-6 6-6h56c3.3 0 6 2.7 6 6v64c0 3.3-2.7 6-6 6H22c-3.3 0-6-2.7-6-6V18z"
            />
            <path
              fill="#ffffff"
              d="M24 22h52v56H24z"
            />
            <path
              fill="#000000"
              d="M36 32h9.5l14 22.5V32h8.5v36h-9.5l-14-22.5V68H36V32z"
            />
          </svg>
        </div>
      );

    // 11. SLACK - Official 4-color Slack hashtag
    case "slack":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#4a154b] shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 24 24">
            <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52z" fill="#E01E5A" />
            <path d="M6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" fill="#E01E5A" />
            <path d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834z" fill="#36C5F0" />
            <path d="M8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" fill="#36C5F0" />
            <path d="M18.958 8.834a2.528 2.528 0 0 1 2.52-2.523A2.528 2.528 0 0 1 24 8.834a2.527 2.527 0 0 1-2.522 2.52h-2.52v-2.52z" fill="#2EB67D" />
            <path d="M17.687 8.834a2.527 2.527 0 0 1-2.521 2.52 2.527 2.527 0 0 1-2.521-2.52V2.521A2.528 2.528 0 0 1 15.166 0a2.528 2.528 0 0 1 2.521 2.522v6.312z" fill="#2EB67D" />
            <path d="M15.166 18.958a2.528 2.528 0 0 1 2.521 2.52A2.528 2.528 0 0 1 15.166 24a2.528 2.528 0 0 1-2.521-2.522v-2.52h2.521z" fill="#ECB22E" />
            <path d="M15.166 17.687a2.528 2.528 0 0 1-2.521-2.521 2.528 2.528 0 0 1 2.521-2.521h6.312A2.528 2.528 0 0 1 24 15.166a2.528 2.528 0 0 1-2.522 2.521h-6.312z" fill="#ECB22E" />
          </svg>
        </div>
      );

    // 12. ZOOM - Official Zoom Blue Video Camera
    case "zoom":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#2D8CFF] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white drop-shadow-sm" viewBox="0 0 24 24">
            <path d="M4 6.5C4 5.12 5.12 4 6.5 4h8C15.88 4 17 5.12 17 6.5v11c0 1.38-1.12 2.5-2.5 2.5h-8C5.12 20 4 18.88 4 17.5v-11z" />
            <path d="M18 9.5l4-2.5v10l-4-2.5v-5z" />
          </svg>
        </div>
      );

    // 13. SPOTIFY - Official Spotify Vibrant Green & Sound Waves
    case "spotify":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#1ED760] text-black shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-black" viewBox="0 0 24 24">
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.35-1.435-5.308-1.76-8.794-.963-.335.077-.67-.133-.746-.468-.077-.334.132-.67.467-.746 3.808-.87 7.076-.496 9.723 1.115.294.18.386.562.207.855zm1.226-2.723c-.227.369-.712.483-1.08.256-2.69-1.653-6.79-2.131-9.97-1.165-.413.125-.85-.107-.975-.52-.125-.414.108-.85.52-.976 3.632-1.102 8.147-.568 11.249 1.325.369.227.483.712.256 1.08zm.106-2.836C14.692 8.95 9.22 8.766 6.074 9.722c-.495.15-1.02-.132-1.17-.627-.15-.494.133-1.02.628-1.17 3.616-1.098 9.664-.882 13.411 1.343.447.265.594.846.329 1.293-.266.446-.847.593-1.294.328z" />
          </svg>
        </div>
      );

    // 14. FIGMA - Official 5-color Figma Logo
    case "figma":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#1e1e1e] shadow-lg shrink-0 border border-neutral-800",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 38 57">
            <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
            <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
            <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262" />
            <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
            <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
          </svg>
        </div>
      );

    // 15. LINEAR - Official Linear Geometric Curved Arc
    case "linear":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#5e6ad2] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M2.5 12a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0zm9.5-7.5a7.5 7.5 0 0 0-5.3 12.8L17.3 6.7A7.47 7.47 0 0 0 12 4.5z" />
          </svg>
        </div>
      );

    // 16. TRELLO - Official Trello Blue Board & Dual Columns
    case "trello":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#0079bf] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <rect x="4" y="4" width="6.5" height="14" rx="1.5" />
            <rect x="13.5" y="4" width="6.5" height="9.5" rx="1.5" />
          </svg>
        </div>
      );

    // 17. ASANA - Official Asana Coral Icon with 3 Energy Circles
    case "asana":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#F06A6A] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <circle cx="12" cy="7" r="3.5" />
            <circle cx="6.5" cy="16.5" r="3.5" />
            <circle cx="17.5" cy="16.5" r="3.5" />
          </svg>
        </div>
      );

    // 18. SHOPIFY - Official Shopify Green Bag & Stylized S
    case "shopify":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#95BF47] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 100 100">
            <path
              fill="#5E8E3E"
              d="M74.8 28.5L52 14.7c-1.2-.7-2.8-.7-4 0L25.2 28.5c-1.2.7-2 2-2 3.5l3.8 47.2c.1 1.5 1.1 2.8 2.6 3.3l21 6.8c1.3.4 2.7.4 4 0l21-6.8c1.5-.5 2.5-1.8 2.6-3.3l3.8-47.2c-.1-1.5-.9-2.8-2.2-3.5z"
            />
            <path
              fill="#ffffff"
              d="M58.5 45.2c-4.2-1.3-7.5-2.5-7.5-5.2 0-2.4 2.2-4.1 5.8-4.1 3.5 0 6.4 1.5 8.2 3.2l3.4-5.2c-2.8-2.6-7-4.2-11.6-4.2-7.8 0-13.2 4.6-13.2 11.2 0 6.6 5.8 8.8 11.2 10.5 4.8 1.5 7.2 2.8 7.2 5.5 0 2.8-2.6 4.5-6.8 4.5-4.8 0-8.5-2-10.8-4.2l-3.8 5.5c3.2 3.2 8.5 5 14.6 5 8.8 0 14.4-4.8 14.4-11.8 0-6.8-5.5-9-11.1-10.7z"
            />
          </svg>
        </div>
      );

    // 19. ZAPIER - Official Zapier Vibrant Orange Asterisk
    case "zapier":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#FF4F00] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M13.5 2h-3v7.2L5.4 4.1l-2.1 2.1 5.1 5.1H2v3h6.4l-5.1 5.1 2.1 2.1 5.1-5.1V22h3v-6.4l5.1 5.1 2.1-2.1-5.1-5.1H22v-3h-6.4l5.1-5.1-2.1-2.1-5.1 5.1V2z" />
          </svg>
        </div>
      );

    // 20. SUPABASE - Official Supabase Emerald Lightning Bolt
    case "supabase":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#1c1c1c] shadow-lg shrink-0 border border-[#3ECF8E]/30",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-[#3ECF8E]" viewBox="0 0 24 24">
            <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L.645 13.914a.792.792 0 0 0 .618 1.282H12v8.958a.396.396 0 0 0 .716.233l10.639-13.751a.792.792 0 0 0-.618-1.282h-.725z" />
          </svg>
        </div>
      );

    // 21. TWILIO - Official Twilio Red Shield & 4 Circles
    case "twilio":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#F22F46] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <circle cx="8" cy="8" r="2.8" />
            <circle cx="16" cy="8" r="2.8" />
            <circle cx="8" cy="16" r="2.8" />
            <circle cx="16" cy="16" r="2.8" />
          </svg>
        </div>
      );

    // 22. GOOGLE MAPS - Official Google Maps 4-color Pin
    case "googlemaps":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M12 2C8.13 2 5 5.13 5 9c0 3.25 2.1 6.5 5 10.5l2 2.5 2-2.5c2.9-4 5-7.25 5-10.5 0-3.87-3.13-7-7-7z"
            />
            <path
              fill="#EA4335"
              d="M12 2C8.13 2 5 5.13 5 9c0 1.7.6 3.4 1.7 4.9l5.3-7.9V2z"
            />
            <path
              fill="#FBBC04"
              d="M12 6V2c3.87 0 7 3.13 7 7 0 1.7-.6 3.4-1.7 4.9L12 6z"
            />
            <path
              fill="#34A853"
              d="M12 22l-2-2.5C7.1 15.5 5 12.25 5 9c0-.6.1-1.2.2-1.8L12 22z"
            />
            <circle cx="12" cy="9" r="2.8" fill="#ffffff" />
          </svg>
        </div>
      );

    // 23. QUICKBOOKS - Official Intuit QuickBooks Green QB Roundel
    case "quickbooks":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#2CA01C] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.5 13.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5c.8 0 1.54.27 2.13.73l-1.38 1.38c-.22-.17-.47-.27-.75-.27-.74 0-1.34.6-1.34 1.34s.6 1.34 1.34 1.34c.74 0 1.34-.6 1.34-1.34v-3.84h2.16v4.06c0 1.93-1.57 3.5-3.5 3.5zm5-4.5c0 .74-.6 1.34-1.34 1.34-.74 0-1.34-.6-1.34-1.34s.6-1.34 1.34-1.34c.28 0 .53.1.75.27l1.38-1.38c-.59-.46-1.33-.73-2.13-.73-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5c1.93 0 3.5-1.57 3.5-3.5v-4.06h-2.16v3.84z" />
          </svg>
        </div>
      );

    // 24. WOLFRAM ALPHA - Official Red Computational Star
    case "wolframalpha":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#DD1100] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M12 2l2.6 6.3 6.8.2-5.2 4.4 1.8 6.6-6-3.8-6 3.8 1.8-6.6-5.2-4.4 6.8-.2L12 2z" />
          </svg>
        </div>
      );

    // 25. SONOS - Official Bold Sonos Typographic Badge
    case "sonos":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-black text-white shadow-lg shrink-0 border border-neutral-800",
            sizeClasses,
            className
          )}
        >
          <span className="text-[11px] sm:text-xs font-black tracking-[0.2em] leading-none text-white">
            SONOS
          </span>
        </div>
      );

    // 26. TRIPSY - Official Orange Suitcase with Travel Strap
    case "tripsy":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-tr from-[#FF7E00] to-[#FF4500] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <path d="M19 7h-3V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v3H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-9-3h4v3h-4V4zm9 15H5V9h14v10z" />
            <circle cx="8" cy="14" r="1.5" />
            <circle cx="16" cy="14" r="1.5" />
          </svg>
        </div>
      );

    // 27. ICLOUD MAIL - Official Apple Mail Icon
    case "icloudmail":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-b from-[#2B8BFF] to-[#0062FF] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white drop-shadow-sm" viewBox="0 0 24 24">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-1 3.5l-7 4.5-7-4.5V6l7 4.5 7-4.5v1.5z" />
          </svg>
        </div>
      );

    // 28. ICLOUD CALENDAR - Official Apple Calendar with Red Tue banner
    case "icloudcalendar":
      return (
        <div
          className={cn(
            "flex flex-col items-center justify-center bg-white text-black shadow-lg shrink-0 border border-neutral-200/90 overflow-hidden",
            sizeClasses,
            className
          )}
        >
          <div className="w-full bg-[#FF3B30] text-[8px] font-bold text-white text-center py-0.5 uppercase tracking-wider">
            TUE
          </div>
          <div className="flex-1 flex items-center justify-center">
            <span className="text-[1.3em] font-bold leading-none text-neutral-900">
              1
            </span>
          </div>
        </div>
      );

    // 29. POSTHOG - Official PostHog Hedgehog Logo
    case "posthog":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#1D1F2C] text-[#FF5722] shadow-lg shrink-0 border border-[#FF5722]/30",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-[#FF5722]" viewBox="0 0 100 100">
            <path d="M78 50c0-15.5-12.5-28-28-28S22 34.5 22 50c0 12.3 8 22.8 19 26.5V85h18v-8.5c11-3.7 19-14.2 19-26.5zM36 46c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4zm28 0c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4z" />
            <circle cx="50" cy="62" r="4" fill="#ffffff" />
          </svg>
        </div>
      );

    // 30. MIXPANEL - Official Mixpanel Modern Geometric M
    case "mixpanel":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-tr from-[#4F44E0] to-[#7856FF] text-white shadow-lg shrink-0",
            sizeClasses,
            className
          )}
        >
          <svg className="size-full fill-white" viewBox="0 0 24 24">
            <rect x="3" y="11" width="3.5" height="9" rx="1.5" />
            <rect x="10.25" y="4" width="3.5" height="16" rx="1.5" />
            <rect x="17.5" y="8" width="3.5" height="12" rx="1.5" />
          </svg>
        </div>
      );
    // 31. CHATGPT - Official OpenAI Knot (User Attachment)
    case "chatgpt":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-black shadow-lg shrink-0 overflow-hidden border border-white/10",
            sizeClasses,
            className
          )}
        >
          <img
            src="/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png"
            alt="ChatGPT"
            className="size-full object-contain"
          />
        </div>
      );

    // 32. GEMINI - Official Google Gemini 4-color Star (User Attachment)
    case "gemini":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-white shadow-lg shrink-0 overflow-hidden border border-neutral-200/90",
            sizeClasses,
            className
          )}
        >
          <img
            src="/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png"
            alt="Gemini"
            className="size-full object-contain"
          />
        </div>
      );

    // 33. ELEVENLABS - Official ElevenLabs Wordmark/Bars (User Attachment)
    case "elevenlabs":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-black shadow-lg shrink-0 overflow-hidden border border-white/10",
            sizeClasses,
            className
          )}
        >
          <img
            src="/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png"
            alt="ElevenLabs"
            className="size-full object-contain"
          />
        </div>
      );

    // 34. CLAUDE - Official Anthropic Coral Starburst (User Attachment)
    case "claude":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#fbf5eb] shadow-lg shrink-0 overflow-hidden border border-[#d4b996]/40",
            sizeClasses,
            className
          )}
        >
          <img
            src="/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png"
            alt="Claude"
            className="size-full object-contain p-0.5"
          />
        </div>
      );

    // 35. PERPLEXITY - Official Cyan Geometric Cross (User Attachment)
    case "perplexity":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-black shadow-lg shrink-0 overflow-hidden border border-cyan-500/30",
            sizeClasses,
            className
          )}
        >
          <img
            src="/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png"
            alt="Perplexity"
            className="size-full object-contain"
          />
        </div>
      );

    // 36. MY AI VIDEO STUDIO
    case "myaivideo":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 text-white shadow-lg shrink-0 border border-cyan-400/30",
            sizeClasses,
            className
          )}
        >
          <svg className="size-3/5 fill-white" viewBox="0 0 24 24">
            <path d="M4 5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.382l4.447 2.224A1 1 0 0 0 23 15V9a1 1 0 0 0-1.553-.832L17 10.382V7a2 2 0 0 0-2-2H4zm5.2 4.1 4.3 2.9-4.3 2.9V9.1z" />
          </svg>
        </div>
      );

    // 37. RUNWAY GEN-3
    case "runway":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-[#111827] text-white shadow-lg shrink-0 border border-white/15",
            sizeClasses,
            className
          )}
        >
          <svg className="size-3/5" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="16" rx="3" stroke="#ffffff" strokeWidth="2" />
            <path d="M9 8h4.2a2.3 2.3 0 0 1 0 4.6H9V8zm4.2 4.6L16 16M9 12.6V16" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );

    // 38. LUMA DREAM MACHINE
    case "luma":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-tr from-[#0f172a] via-[#1d4ed8] to-[#06b6d4] text-white shadow-lg shrink-0 border border-cyan-300/30",
            sizeClasses,
            className
          )}
        >
          <svg className="size-3/5" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="#ffffff" strokeWidth="1.8" />
            <polygon points="10,9 16,12 10,15" fill="#67e8f9" />
          </svg>
        </div>
      );

    // 39. KLING AI VIDEO
    case "kling":
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-900 text-white shadow-lg shrink-0 border border-emerald-400/30",
            sizeClasses,
            className
          )}
        >
          <svg className="size-3/5" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8.5" stroke="#6ee7b7" strokeWidth="1.8" />
            <path d="M10 8.5l6 3.5-6 3.5v-7z" fill="#ffffff" />
          </svg>
        </div>
      );

    default:
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-blue-600 text-white font-bold shadow-md shrink-0",
            sizeClasses,
            className
          )}
        >
          <span className="text-xs font-bold uppercase">{type.slice(0, 2)}</span>
        </div>
      );
  }
}
