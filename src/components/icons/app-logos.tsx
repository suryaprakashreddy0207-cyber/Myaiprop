import React from "react";
import { cn } from "@/lib/utils";

/** Helper image logo renderer with smooth rounded corner styling, filling the box edge-to-edge */
function ImageLogo({
  src,
  alt,
  className = "size-8",
  bg = "bg-white",
  contain = false,
}: {
  src: string;
  alt: string;
  className?: string;
  bg?: string;
  contain?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 shadow-sm",
        bg,
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        className={cn(
          "size-full select-none",
          contain ? "object-contain p-1.5" : "object-cover object-center",
        )}
        loading="lazy"
      />
    </div>
  );
}

/** 1. Official Google Drive Logo (User Attachment) */
export function GoogleDriveLogo({ className = "size-8" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg"
      alt="Google Drive"
      className={className}
      bg="bg-white"
      contain={true}
    />
  );
}

/** 2. Official Google Sheets Logo */
export function GoogleSheetsLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0F9D58] shadow-md border border-emerald-400/40 select-none p-1.5",
        className,
      )}
    >
      <svg className="size-full" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Document body with folded corner */}
        <path d="M14 6C11.7909 6 10 7.79086 10 10V54C10 56.2091 11.7909 58 14 58H50C52.2091 58 54 56.2091 54 54V20L40 6H14Z" fill="#0F9D58" />
        <path d="M40 6L54 20H42C40.8954 20 40 19.1046 40 18V6Z" fill="#0B8043" />
        {/* White Spreadsheet Table Grid */}
        <rect x="18" y="26" width="28" height="24" rx="2" fill="white" />
        <line x1="18" y1="34" x2="46" y2="34" stroke="#0F9D58" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="18" y1="42" x2="46" y2="42" stroke="#0F9D58" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="30" y1="26" x2="30" y2="50" stroke="#0F9D58" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** 3. Official Gmail Logo (User Attachment) */
export function GmailLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg"
      alt="Gmail"
      className={className}
      bg="bg-white"
    />
  );
}

/** 4. Official Latest WhatsApp Logo */
export function WhatsAppLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-tr from-[#1EBE5D] via-[#25D366] to-[#25D366] text-white shadow-md border border-emerald-400/40 select-none",
        className,
      )}
    >
      <svg
        className="size-full p-1.5 drop-shadow-xs"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2ZM12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.8 7.37 7.5 3.67 12.04 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15ZM16.56 14.41C16.31 14.29 15.09 13.69 14.86 13.6C14.64 13.52 14.47 13.48 14.31 13.73C14.14 13.98 13.67 14.54 13.53 14.71C13.38 14.87 13.24 14.89 12.99 14.77C12.74 14.64 11.94 14.38 11 13.54C10.26 12.88 9.77 12.07 9.62 11.82C9.48 11.57 9.61 11.44 9.73 11.31C9.84 11.2 9.98 11.02 10.1 10.87C10.23 10.73 10.27 10.63 10.35 10.46C10.43 10.3 10.39 10.15 10.33 10.03C10.27 9.91 9.77 8.69 9.57 8.19C9.37 7.71 9.16 7.77 9.01 7.76C8.87 7.76 8.7 7.75 8.54 7.75C8.37 7.75 8.1 7.81 7.87 8.06C7.65 8.31 7.02 8.9 7.02 10.11C7.02 11.32 7.9 12.49 8.02 12.65C8.15 12.82 9.76 15.3 12.22 16.36C12.81 16.61 13.26 16.76 13.62 16.88C14.21 17.06 14.75 17.04 15.18 16.97C15.65 16.9 16.64 16.37 16.85 15.79C17.05 15.21 17.05 14.71 16.99 14.61C16.93 14.51 16.81 14.45 16.56 14.41Z" />
      </svg>
    </div>
  );
}

/** 5. Official Slack Logo (User Attachment) */
export function SlackLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg"
      alt="Slack"
      className={className}
      bg="bg-white"
      contain={true}
    />
  );
}

/** 6. Official Google Maps Logo */
export function GoogleMapsLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg"
      alt="Google Maps Platform"
      className={className}
      bg="bg-white"
    />
  );
}

/** 7. Official GitHub Logo */
export function GitHubLogo({ className = "size-6" }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center rounded-xl bg-black text-white p-1", className)}>
      <svg className="size-full fill-white" viewBox="0 0 98 96" xmlns="http://www.w3.org/2000/svg">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.36 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
        />
      </svg>
    </div>
  );
}

/** 8. Official Stripe Logo (Crisp edge-to-edge vector) */
export function StripeLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#635BFF] text-white shadow-md p-1.5 select-none", className)}>
      <svg className="size-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M43.7 39.5c0-3.8 3.2-5.7 8.3-5.7 7.2 0 16.2 2.3 23.2 6V20.5c-7.7-3-16.3-4.3-23.3-4.3-19.7 0-32.7 10.2-32.7 27.3 0 26.7 36.7 22.5 36.7 34 0 4.5-3.8 6-9.2 6-8.3 0-18.7-3.5-26.3-7.8v19.5c8.5 3.7 17.8 5.5 26 5.5 20.2 0 33.8-10 33.8-27.8 0-28.5-36.5-23.5-36.5-33.4z" fill="white" />
      </svg>
    </div>
  );
}

/** 9. Official Supabase Logo (High-definition emerald lightning bolt filling the box) */
export function SupabaseLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#1C1C1C] p-1.5 shadow-md border border-[#3ECF8E]/30 select-none", className)}>
      <svg className="size-full" viewBox="0 0 109 113" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M63.7076 110.284C60.848 113.885 55.0822 111.914 55.0004 107.314L53.5137 23.6366C53.4831 21.9056 54.8966 20.4852 56.6276 20.5065L97.5501 21.0116C102.766 21.076 105.589 27.2023 102.193 31.157L63.7076 110.284Z" fill="url(#paint0_linear_supabase)" />
        <path d="M45.317 2.71601C48.1766 -0.885068 53.9424 1.08581 54.0242 5.68597L55.5109 89.3634C55.5415 91.0944 54.128 92.5148 52.397 92.4935L11.4745 91.9884C6.2587 91.924 3.43542 85.7977 6.83155 81.843L45.317 2.71601Z" fill="#3ECF8E" />
        <defs>
          <linearGradient id="paint0_linear_supabase" x1="53.5" y1="20.5" x2="89.5" y2="113.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#249361" />
            <stop offset="1" stopColor="#3ECF8E" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/** 10. Official Razorpay Logo (Authentic folded blade mark from user attachment) */
export function RazorpayLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md border border-slate-200 p-1 select-none",
        className,
      )}
    >
      <svg
        className="size-full"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Dark Midnight Navy Lower-Left Wedge */}
        <path
          d="M8 72L22 96H48L64 42H42L8 72Z"
          fill="#0C2340"
        />
        {/* Vivid Electric Blue Upper-Right Folded Blade Arrow */}
        <path
          d="M42 32L92 4L66 96H48L66 42L42 32Z"
          fill="#0A85EA"
        />
      </svg>
    </div>
  );
}

/** Official Superpay / Silver Sliced Emblem Logo (Matching user attachment 1) */
export function SuperpayLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0b0d10] shadow-md border border-zinc-700/60 p-1.5 select-none",
        className,
      )}
    >
      <svg
        className="size-full drop-shadow-md"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="silver_grad_superpay" x1="40" y1="40" x2="160" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="20%" stopColor="#E5E7EB" />
            <stop offset="55%" stopColor="#D1D5DB" />
            <stop offset="85%" stopColor="#9CA3AF" />
            <stop offset="100%" stopColor="#6B7280" />
          </linearGradient>
          <filter id="silver_emboss" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.5" />
          </filter>
        </defs>

        <g filter="url(#silver_emboss)">
          {/* 1. Large Top-Right Dome Cap */}
          <path
            d="M48 52 C78 22 122 22 152 52 C178 78 178 122 152 148 L146 154 C144 156 141 156 139 154 L46 61 C44 59 44 56 46 54 Z"
            fill="url(#silver_grad_superpay)"
          />
          {/* 2. Upper Middle Diagonal Slat */}
          <path
            d="M36 66 L134 164 C136 166 135 170 131 172 L121 176 C119 177 117 176 115 174 L25 84 C23 82 24 78 28 76 L34 68 C35 66 37 66 39 68 Z"
            fill="url(#silver_grad_superpay)"
          />
          {/* 3. Lower Middle Diagonal Slat */}
          <path
            d="M30 98 L102 170 C104 172 103 175 100 177 L90 181 C88 182 86 181 84 179 L20 115 C18 113 19 110 22 108 L28 100 C29 98 31 98 33 100 Z"
            fill="url(#silver_grad_superpay)"
          />
          {/* 4. Bottom-Left Crescent Cap */}
          <path
            d="M32 134 L66 168 C68 170 67 174 64 176 C52 182 38 176 28 166 C18 156 14 144 18 132 C20 128 24 126 27 129 Z"
            fill="url(#silver_grad_superpay)"
          />
        </g>
      </svg>
    </div>
  );
}

export const SlicedSilverBadgeLogo = SuperpayLogo;


/** 11. Official RuPay Logo (Card payment network) */
export function RuPayLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#032952] text-white shadow-md border border-cyan-400/30 p-1.5 select-none",
        className,
      )}
    >
      <svg className="size-full" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="6" y="34" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="26" fill="#FFFFFF" letterSpacing="0.5">RuPay</text>
        <path d="M78 12L88 25L78 38H69L79 25L69 12H78Z" fill="#00A9E0" />
        <path d="M86 12L96 25L86 38H79L89 25L79 12H86Z" fill="#F37023" />
      </svg>
    </div>
  );
}

/** 12. Official PayU Logo (Indian & Global payment gateway) */
export function PayULogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#002D38] text-white shadow-md border border-[#A6C307]/40 p-1.5 select-none",
        className,
      )}
    >
      <svg className="size-full" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text
          x="10"
          y="35"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="32"
          fill="#A6C307"
          letterSpacing="-1.2"
        >
          Pay
        </text>
        <text
          x="66"
          y="35"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="33"
          fill="#00BFA5"
          letterSpacing="-0.5"
        >
          U
        </text>
        <circle cx="89" cy="18" r="3.5" fill="#A6C307" />
      </svg>
    </div>
  );
}

/** 13. Official Firebase Logo */
export function FirebaseLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg"
      alt="Firebase"
      className={className}
      bg="bg-white"
    />
  );
}

/** 14. Official OpenAI / ChatGPT Logo */
export function OpenAILogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg"
      alt="OpenAI"
      className={className}
      bg="bg-white"
    />
  );
}

/** 15. Official Shopify Logo */
export function ShopifyLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg"
      alt="Shopify"
      className={className}
      bg="bg-white"
    />
  );
}

/** 16. Official Notion Logo (User Attachment: 3D cube with N) */
export function NotionLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg"
      alt="Notion"
      className={className}
      bg="bg-white"
    />
  );
}

/** 17. Official Twilio Logo (Red circle with 4 dots) */
export function TwilioLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F22F46] text-white shadow-md border border-red-400/40 select-none p-1.5",
        className,
      )}
    >
      <svg className="size-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="48" fill="#F22F46" />
        <circle cx="36" cy="36" r="10" fill="white" />
        <circle cx="64" cy="36" r="10" fill="white" />
        <circle cx="36" cy="64" r="10" fill="white" />
        <circle cx="64" cy="64" r="10" fill="white" />
      </svg>
    </div>
  );
}

/** 18. Official Google Analytics 4 (GA4) Logo */
export function GoogleAnalyticsLogo({ className = "size-6" }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center rounded-xl bg-[#F9AB00]/10 p-1", className)}>
      <svg className="size-full" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.5 19.5h-3a1.5 1.5 0 0 1-1.5-1.5v-12a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 24 6v12a1.5 1.5 0 0 1-1.5 1.5z" fill="#F9AB00" />
        <path d="M13.5 19.5h-3a1.5 1.5 0 0 1-1.5-1.5V10.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5z" fill="#E37400" />
        <circle cx="3" cy="16.5" r="3" fill="#E37400" />
      </svg>
    </div>
  );
}

/** 19. Official PostHog Analytics Logo */
export function PostHogLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg"
      alt="PostHog"
      className={className}
      bg="bg-[#f4efe8]"
    />
  );
}

/** 20. Official Mixpanel Analytics Logo */
export function MixpanelLogo({ className = "size-6" }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center rounded-xl bg-[#7856FF] text-white p-1", className)}>
      <svg className="size-full fill-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="7" cy="12" r="2.5" fill="#FFFFFF" />
        <circle cx="12" cy="8" r="2.5" fill="#FFFFFF" />
        <circle cx="17" cy="15" r="2.5" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

/** 21. Official ChatGPT Logo */
export function ChatGPTLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg"
      alt="ChatGPT"
      className={className}
      bg="bg-white"
    />
  );
}

/** 22. Official Google Gemini Logo */
export function GeminiLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png"
      alt="Google Gemini"
      className={className}
      bg="bg-white"
    />
  );
}

/** 23. Official ElevenLabs Logo */
export function ElevenLabsLogo({ className = "size-6" }: { className?: string }) {
  return (
    <div className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-black text-white p-2 shadow-md border border-white/20 select-none", className)}>
      <svg className="size-full fill-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <rect x="7" y="4" width="3.5" height="16" rx="1.75" fill="white" />
        <rect x="13.5" y="4" width="3.5" height="16" rx="1.75" fill="white" />
      </svg>
    </div>
  );
}

/** 24. Official Claude Anthropic Logo (User Attachment: Coral starburst) */
export function ClaudeLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg"
      alt="Claude Anthropic"
      className={className}
      bg="bg-[#D97757]"
      contain={true}
    />
  );
}

/** 25. Official Perplexity AI Logo (User Attachment: Black box with white geometric asterisk) */
export function PerplexityLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg"
      alt="Perplexity AI"
      className={className}
      bg="bg-black"
      contain={true}
    />
  );
}

/** 26. Official Spotify Logo (User Attachment: Green circle with 3 black sound waves) */
export function SpotifyLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg"
      alt="Spotify"
      className={className}
      bg="bg-white"
      contain={true}
    />
  );
}

/** 27. Official Zoom Logo */
export function ZoomLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg"
      alt="Zoom"
      className={className}
      bg="bg-white"
    />
  );
}

/** 28. Official Apple Logo (Authentic monochrome vector) */
export function AppleLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-black text-white shadow-md border border-zinc-800 p-2 select-none",
        className,
      )}
    >
      <svg className="size-full fill-white" viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg">
        <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.7-7.85-12.04-14.3-6.02-8.98-10.74-19.16-14.16-30.54-3.41-11.39-5.12-22.38-5.12-32.97 0-14.76 3.65-27.18 10.95-37.26 7.3-10.08 16.73-15.22 28.3-15.42 4.9 0 10.45 1.34 16.65 4.02 6.2 2.68 10.15 4.07 11.85 4.17 1.83 0 5.95-1.48 12.37-4.43 6.42-2.95 12.18-4.24 17.27-3.87 13.12.87 23.36 5.86 30.72 14.97-11.51 6.96-17.13 16.63-16.85 29.01.27 10.23 4.13 18.66 11.58 25.29 7.45 6.63 16.27 10.49 26.47 11.58-2.31 7.27-5.18 14.73-8.61 22.39zM119.22 33.15c0-7.39 2.68-14.38 8.04-20.97 5.36-6.59 12-10.77 19.92-12.54.43 2.12.65 4.13.65 6.03 0 7.42-2.82 14.61-8.46 21.57-5.64 6.96-12.4 11.13-20.28 12.51-.21-2.12-.32-4.13-.32-6.03z" />
      </svg>
    </div>
  );
}

/** 29. Official PayPal Logo (Authentic double 'P' monogram matching user attachment 2) */
export function PayPalLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md border border-slate-200 select-none p-1",
        className,
      )}
    >
      <svg
        className="size-full"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Back dark-blue P (#003087) */}
        <path
          d="M24 86L34.5 14H61.2C72.8 14 80.8 19.6 79.4 30.2C77.8 42.4 67.8 49.5 55 49.5H39.5L34.5 86H24Z"
          fill="#003087"
        />
        {/* Front bright-cyan P (#0079C1) */}
        <path
          d="M38.5 86L46.2 33H72.6C82.8 33 89.8 38.2 88.6 47.5C87.2 58.2 78.4 64.5 67.2 64.5H54L49.4 86H38.5Z"
          fill="#0079C1"
        />
        {/* Deep navy intersection overlap (#002060) */}
        <path
          d="M55 49.5H39.5L38.5 56.2H48.5C49.6 56.2 50.6 55.5 50.8 54.4L51.4 50.5C51.9 49.8 52.4 49.5 53 49.5ZM67.2 64.5H54L56.2 49.5C66 49.5 76 42.4 77.6 30.2C77.8 28.8 77.7 27.5 77.3 26.3C75.6 32.6 71 37.5 63.7 39.8C61.4 40.5 58.7 40.8 55.7 40.8H48.4L46.4 53.5C46 56 47.9 58.2 50.4 58.2H59.7C66.7 58.2 72.2 54.5 73.4 47.5C74 44.2 73.2 41.5 71.4 39.5C75.7 42 78.4 46.5 77.4 52.5C76.2 61 69.7 64.5 65.4 64.5Z"
          fill="#002060"
        />
      </svg>
    </div>
  );
}

/** 30. Official Runway AI Video Generation Tool Logo (User Attachment: Neon yellow with black wavy loop) */
export function RunwayLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg"
      alt="Runway AI Video Generation"
      className={className}
      bg="bg-[#CCFF00]"
    />
  );
}

/** 31. Official Airtable 3D Modular Blocks Logo (Top yellow, left cyan, right coral) */
export function AirtableLogo({ className = "size-6" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#181F2C] p-1.5 shadow-md border border-amber-400/30 select-none",
        className,
      )}
    >
      <svg className="size-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Top Yellow Isometric Block */}
        <path d="M47.7 13.4C48.9 12.6 50.5 12.6 51.7 13.4L87.8 35.8C89.5 36.9 89.2 39.5 87.2 40.2L51.9 52.4C50.7 52.8 49.3 52.8 48.1 52.4L12.8 40.2C10.8 39.5 10.5 36.9 12.2 35.8L47.7 13.4Z" fill="#FCB400" />
        {/* Left Blue Isometric Block */}
        <path d="M48 57.3V89.4C48 90.7 46.8 91.7 45.5 91.3L12.5 80.3C11.6 80 11 79.1 11 78.2V46.6C11 45.4 12.3 44.5 13.4 45L46.4 55.6C47.4 55.9 48 56.6 48 57.3Z" fill="#18BFFF" />
        {/* Right Red/Coral Isometric Block */}
        <path d="M52 57.3V89.4C52 90.7 53.2 91.7 54.5 91.3L87.5 80.3C88.4 80 89 79.1 89 78.2V46.6C89 45.4 87.7 44.5 86.6 45L53.6 55.6C52.6 55.9 52 56.6 52 57.3Z" fill="#ED3F69" />
        <path d="M50 54V90" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** 32. Official Linear Dev Logo */
export function LinearLogo({ className = "size-6" }: { className?: string }) {
  return (
    <ImageLogo
      src="/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg"
      alt="Linear"
      className={className}
      bg="bg-white"
    />
  );
}

/** 33. Official Hugging Face Logo (🤗 on golden yellow) */
export function HuggingFaceLogo({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#FFD21E] shadow-md border border-amber-400/50 p-1 select-none",
        className,
      )}
    >
      <span className="text-2xl leading-none select-none">🤗</span>
    </div>
  );
}
