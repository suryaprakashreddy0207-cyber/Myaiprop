export interface PluginItem {
  id: string;
  name: string;
  developer: string;
  shortDescription: string;
  fullDescription: string;
  category: "Popular" | "Productivity" | "New & Noteworthy" | "Small Business";
  iconBg: string;
  iconType:
    | "github"
    | "gmail"
    | "googledrive"
    | "health"
    | "dropbox"
    | "hubspot"
    | "stripe"
    | "canva"
    | "notion"
    | "googlecalendar"
    | "icloudmail"
    | "icloudcalendar"
    | "tripsy"
    | "sonos"
    | "slack"
    | "figma"
    | "spotify"
    | "wolframalpha"
    | "shopify"
    | "zapier"
    | "linear"
    | "trello"
    | "asana"
    | "quickbooks"
    | "supabase"
    | "twilio"
    | "googlemaps"
    | "posthog"
    | "mixpanel"
    | "zoom"
    | "myaivideo"
    | "runway"
    | "luma"
    | "kling";
  isInstalledByDefault?: boolean;
  samplePrompts: {
    prompt: string;
    description?: string;
  }[];
  detailType?: "github_prompts" | "canva_preview" | "standard_prompts";
  canvaPreview?: {
    userPrompt: string;
    botResponse: string;
    cards: {
      tag: string;
      title: string;
      subtitle: string;
      theme: "burger_red" | "burger_dark";
    }[];
  };
}

export const ALL_PLUGINS: PluginItem[] = [
  // --- Popular ---
  {
    id: "github",
    name: "GitHub",
    developer: "By OpenAI",
    shortDescription: "Triage PRs, issues, CI, and publ...",
    fullDescription:
      "Inspect repositories, triage pull requests, explain codebase architecture, summarize commits, and trigger CI workflows directly from My AI Pro.",
    category: "Popular",
    iconBg: "#0d1117",
    iconType: "github",
    isInstalledByDefault: true,
    detailType: "github_prompts",
    samplePrompts: [
      {
        prompt:
          "@GitHub Explain this repo's authentication using code and docs: components, request flow, and how credentials and tokens are handled",
      },
      {
        prompt:
          "@GitHub Summarize this pull request like a senior reviewer: what changed, what could break, and what tests are missing or weak",
      },
      {
        prompt:
          "@GitHub Turn the last 7 days of commits and PRs into an executive summary of work, risks, and next steps",
      },
      {
        prompt:
          "@GitHub List open issues with the bug label and prioritize them by severity",
      },
    ],
  },
  {
    id: "gmail",
    name: "Gmail",
    developer: "By Google LLC",
    shortDescription: "Read and manage Gmail",
    fullDescription:
      "Search, summarize, draft, and organize emails. Extract action items, schedule follow-ups, and review attachments without leaving the chat.",
    category: "Popular",
    iconBg: "#ffffff",
    iconType: "gmail",
    samplePrompts: [
      {
        prompt:
          "@Gmail Summarize my unread emails from the past 24 hours and highlight priority action items",
      },
      {
        prompt:
          "@Gmail Draft a professional reply confirming the project delivery deadline for tomorrow at 3 PM",
      },
      {
        prompt:
          "@Gmail Find invoices and payment receipts sent to my inbox this month",
      },
    ],
  },
  {
    id: "google-drive",
    name: "Google Drive",
    developer: "By Google LLC",
    shortDescription: "Drive, Docs, Sheets or Slides",
    fullDescription:
      "Seamlessly search and query your Google Drive docs, spreadsheets, presentations, and PDFs. Extract data and generate new documents on the fly.",
    category: "Popular",
    iconBg: "#ffffff",
    iconType: "googledrive",
    samplePrompts: [
      {
        prompt:
          "@GoogleDrive Search for our Q3 marketing strategy presentation and summarize key takeaways",
      },
      {
        prompt:
          "@GoogleDrive Extract all client rows with outstanding balances from the Financial Tracking sheet",
      },
      {
        prompt:
          "@GoogleDrive Create a new Google Doc with meeting notes and action items from today's discussion",
      },
    ],
  },
  {
    id: "health",
    name: "Health",
    developer: "By Apple & HealthKit",
    shortDescription: "Explore your health data in ChatGPT",
    fullDescription:
      "Analyze workouts, daily step counts, resting heart rate, sleep cycles, and nutrition trends. Get personalized wellness tips and activity breakdowns.",
    category: "Popular",
    iconBg: "#ff2d55",
    iconType: "health",
    samplePrompts: [
      {
        prompt:
          "@Health Analyze my weekly sleep patterns and show average deep sleep vs REM sleep",
      },
      {
        prompt:
          "@Health What was my average daily step count and active calories burned over the last 14 days?",
      },
      {
        prompt:
          "@Health Generate a 5-day recovery workout plan based on my recent cardio strain",
      },
    ],
  },
  {
    id: "dropbox",
    name: "Dropbox",
    developer: "By Dropbox, Inc.",
    shortDescription: "Find, create, and take action",
    fullDescription:
      "Access and search team files stored in Dropbox. Summarize large PDF manuals, manage media asset links, and sync uploaded project files.",
    category: "Popular",
    iconBg: "#0061ff",
    iconType: "dropbox",
    samplePrompts: [
      {
        prompt:
          "@Dropbox Find all design assets and PNG mockups updated in the Brand Guidelines folder",
      },
      {
        prompt:
          "@Dropbox Summarize the executive report PDF stored in my Shared Projects folder",
      },
      {
        prompt:
          "@Dropbox Generate a secure shareable link for client review folder",
      },
    ],
  },
  {
    id: "hubspot",
    name: "HubSpot",
    developer: "By HubSpot, Inc.",
    shortDescription: "Insights to action in HubSpot",
    fullDescription:
      "Connect your CRM pipeline. Look up contacts, company records, deal stages, and sales outreach history. Update deal amounts and log client notes.",
    category: "Popular",
    iconBg: "#ff7a59",
    iconType: "hubspot",
    samplePrompts: [
      {
        prompt:
          "@HubSpot Show all deals currently in Negotiation stage with values over $10,000",
      },
      {
        prompt:
          "@HubSpot Look up recent interactions and notes for contact sarah.chen@acme.com",
      },
      {
        prompt:
          "@HubSpot Log a completed discovery call with Vertex Corp and move stage to Proposal Sent",
      },
    ],
  },
  {
    id: "canva",
    name: "Canva",
    developer: "By Canva Pty Ltd.",
    shortDescription: "Create, review, edit designs",
    fullDescription:
      "Bring your ideas to life. Generate social media posts, presentation decks, flyers, banners, and marketing collaterals through natural conversation.",
    category: "Popular",
    iconBg: "linear-gradient(135deg, #00c4cc, #7d2ae8)",
    iconType: "canva",
    detailType: "canva_preview",
    canvaPreview: {
      userPrompt:
        "Create some social media posts based on our October campaign brief",
      botResponse:
        "Coming right up! Here are some social media posts with the Chopify Burgers' look and feel. Need me to resize them for different social channels?",
      cards: [
        {
          tag: "CHOPIFY BURGER",
          title: "FLIPPIN' DELICIOUS BURGERS",
          subtitle: "Fresh grilled patties daily",
          theme: "burger_red",
        },
        {
          tag: "CHOPIFY BURGER",
          title: "THE BIG CHOPPER",
          subtitle: "Chop it like it's hot!",
          theme: "burger_dark",
        },
      ],
    },
    samplePrompts: [
      {
        prompt:
          "@Canva Create some social media posts based on our October campaign brief",
      },
      {
        prompt:
          "@Canva Design an Instagram story flyer announcing our 20% Black Friday weekend sale",
      },
      {
        prompt:
          "@Canva Make a modern pitch deck title slide for an AI climate-tech startup",
      },
    ],
  },

  // --- Productivity ---
  {
    id: "notion",
    name: "Notion",
    developer: "By Notion Labs, Inc.",
    shortDescription: "Create docs, tasks, databases",
    fullDescription:
      "Organize notes, team wikis, project roadmaps, and database entries. Create structured pages and query team documentation with zero friction.",
    category: "Productivity",
    iconBg: "#000000",
    iconType: "notion",
    isInstalledByDefault: true,
    samplePrompts: [
      {
        prompt:
          "@Notion Create a new Sprint Task database with columns for Task, Assignee, Priority, and Status",
      },
      {
        prompt:
          "@Notion Append today's meeting notes and action items to the Engineering Wiki page",
      },
      {
        prompt:
          "@Notion Search our Product Roadmap page for launch dates of mobile notifications",
      },
    ],
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    developer: "By Google LLC",
    shortDescription: "Manage Google Calendar events",
    fullDescription:
      "Check schedule conflicts, view upcoming events, schedule meetings with attendees, send Google Meet invites, and organize your work week effortlessly.",
    category: "Productivity",
    iconBg: "#ffffff",
    iconType: "googlecalendar",
    samplePrompts: [
      {
        prompt:
          "@GoogleCalendar What meetings and deadlines do I have scheduled for today?",
      },
      {
        prompt:
          "@GoogleCalendar Schedule a 45-minute Product Sync with alex@acme.com for Thursday at 2 PM",
      },
      {
        prompt:
          "@GoogleCalendar Find 3 open 1-hour slots tomorrow for deep focused coding",
      },
    ],
  },
  {
    id: "slack",
    name: "Slack",
    developer: "By Slack Technologies",
    shortDescription: "Search and send messages in channels",
    fullDescription:
      "Read channel updates, post team announcements, search past conversations, and summarize thread discussions across your company workspace.",
    category: "Productivity",
    iconBg: "#4a154b",
    iconType: "slack",
    isInstalledByDefault: true,
    samplePrompts: [
      {
        prompt:
          "@Slack Summarize the last 20 messages in the #announcements and #engineering channels",
      },
      {
        prompt:
          "@Slack Send a message to #general: 'Release v2.4 is officially deployed to production! 🎉'",
      },
      {
        prompt:
          "@Slack Search for discussions mentioning the database migration issue last Tuesday",
      },
    ],
  },
  {
    id: "trello",
    name: "Trello",
    developer: "By Atlassian",
    shortDescription: "Track boards, lists, and cards",
    fullDescription:
      "Move cards across Kanban boards, add checklists, set due dates, assign team members, and review sprint velocity in real time.",
    category: "Productivity",
    iconBg: "#0079bf",
    iconType: "trello",
    samplePrompts: [
      {
        prompt:
          "@Trello Create a new card 'Implement Stripe Webhook Verification' in the Sprint Backlog list",
      },
      {
        prompt:
          "@Trello Show all cards due this week assigned to me with high priority",
      },
      {
        prompt:
          "@Trello Move card #104 'Update Privacy Policy' to the Done column",
      },
    ],
  },
  {
    id: "asana",
    name: "Asana",
    developer: "By Asana, Inc.",
    shortDescription: "Manage team projects & tasks",
    fullDescription:
      "Track complex milestones, dependencies, team workloads, and project timelines. Keep everyone aligned and deliver work on time.",
    category: "Productivity",
    iconBg: "#f06a6a",
    iconType: "asana",
    samplePrompts: [
      {
        prompt:
          "@Asana List all overdue tasks in the Mobile App Redesign project",
      },
      {
        prompt:
          "@Asana Create a high-priority task 'Audit Firebase Security Rules' due on Friday",
      },
      {
        prompt:
          "@Asana What are the next milestone deliverables for the marketing team?",
      },
    ],
  },
  {
    id: "linear",
    name: "Linear",
    developer: "By Linear Orbit, Inc.",
    shortDescription: "Issue tracking and agile workflows",
    fullDescription:
      "Built for high-performance software teams. Create issues, manage cycles, triage bugs, link git branches, and view velocity metrics.",
    category: "Productivity",
    iconBg: "#5e6ad2",
    iconType: "linear",
    samplePrompts: [
      {
        prompt:
          "@Linear Create an issue 'Fix CORS header on auth endpoint' with Urgent priority in Cycle 14",
      },
      {
        prompt:
          "@Linear Show all in-progress issues currently blocking the Q4 release",
      },
      {
        prompt:
          "@Linear Summarize sprint completion rate and burndown status for the core backend team",
      },
    ],
  },
  {
    id: "zoom",
    name: "Zoom",
    developer: "By Zoom Video Communications",
    shortDescription: "Schedule and manage video meetings",
    fullDescription:
      "Generate instant Zoom meeting links, schedule recurring client calls, fetch AI meeting summaries, and review participant attendance.",
    category: "Productivity",
    iconBg: "#2d8cff",
    iconType: "zoom",
    samplePrompts: [
      {
        prompt:
          "@Zoom Generate an instant meeting room link with password and audio dial-in",
      },
      {
        prompt:
          "@Zoom Schedule a 30-min Zoom call 'Client Onboarding' for tomorrow at 11 AM",
      },
      {
        prompt:
          "@Zoom Fetch the AI summary and key decisions from my last recorded meeting",
      },
    ],
  },

  // --- New & Noteworthy ---
  {
    id: "icloud-mail",
    name: "iCloud Mail",
    developer: "By Apple Inc.",
    shortDescription: "Read and manage iCloud email",
    fullDescription:
      "Connect your Apple iCloud email account. Read messages, compose replies, search inbox archives, and manage VIP senders safely.",
    category: "New & Noteworthy",
    iconBg: "#007aff",
    iconType: "icloudmail",
    samplePrompts: [
      {
        prompt:
          "@iCloudMail Check my iCloud inbox for verification codes and recent orders",
      },
      {
        prompt:
          "@iCloudMail Draft a warm thank you reply to my family's dinner invitation",
      },
      {
        prompt:
          "@iCloudMail Flag all unread messages from Apple Developer Support",
      },
    ],
  },
  {
    id: "icloud-calendar",
    name: "iCloud Calendar",
    developer: "By Apple Inc.",
    shortDescription: "Read and manage iCloud events",
    fullDescription:
      "Sync with your iPhone, iPad, and Mac calendars. Check personal reminders, family schedules, holiday calendars, and invitations.",
    category: "New & Noteworthy",
    iconBg: "#ffffff",
    iconType: "icloudcalendar",
    samplePrompts: [
      {
        prompt:
          "@iCloudCalendar What personal events are on my calendar for this upcoming weekend?",
      },
      {
        prompt:
          "@iCloudCalendar Add an event 'Doctor Appointment' on Monday at 9:30 AM with a 30m alert",
      },
      {
        prompt:
          "@iCloudCalendar Show all birthdays and anniversaries coming up in the next 30 days",
      },
    ],
  },
  {
    id: "tripsy",
    name: "Tripsy",
    developer: "By Tripsy App",
    shortDescription: "Plan and organize your trips",
    fullDescription:
      "All-in-one travel planner. Organize flight confirmations, hotel bookings, walking tours, restaurant reservations, and daily sightseeing schedules.",
    category: "New & Noteworthy",
    iconBg: "#ff6a00",
    iconType: "tripsy",
    samplePrompts: [
      {
        prompt:
          "@Tripsy Create a 4-day travel itinerary for Tokyo including Shinjuku, Shibuya, and culinary gems",
      },
      {
        prompt:
          "@Tripsy Organize our Paris flight and hotel confirmation details into a clean schedule",
      },
      {
        prompt:
          "@Tripsy Suggest the best walking route for historic museums in Florence on a rainy afternoon",
      },
    ],
  },
  {
    id: "sonos",
    name: "Sonos",
    developer: "By Sonos, Inc.",
    shortDescription: "Control your Sonos system",
    fullDescription:
      "Control whole-home sound. Play playlists, podcasts, or radio stations in specific rooms, adjust volume, group speakers, and check now-playing info.",
    category: "New & Noteworthy",
    iconBg: "#000000",
    iconType: "sonos",
    samplePrompts: [
      {
        prompt:
          "@Sonos Play relaxing acoustic guitar in the Living Room at 40% volume",
      },
      {
        prompt:
          "@Sonos Group the Kitchen and Patio speakers and play the Weekend Chillout playlist",
      },
      {
        prompt:
          "@Sonos What song is currently playing on the Office speaker?",
      },
    ],
  },
  {
    id: "figma",
    name: "Figma",
    developer: "By Figma, Inc.",
    shortDescription: "Inspect designs, components & styles",
    fullDescription:
      "Connect design systems with code. Inspect frames, extract typography tokens, export vector SVGs, and generate Tailwind React components from Figma nodes.",
    category: "New & Noteworthy",
    iconBg: "#000000",
    iconType: "figma",
    samplePrompts: [
      {
        prompt:
          "@Figma Inspect the Header Component from our design file and output Tailwind CSS styles",
      },
      {
        prompt:
          "@Figma List all primary and secondary color tokens defined in the design system",
      },
      {
        prompt:
          "@Figma Generate a production React component matching the card component mockup",
      },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    developer: "By Spotify AB",
    shortDescription: "Play music, search artists and playlists",
    fullDescription:
      "Search songs, artists, and playlists. Control playback, discover new music, generate workout soundtracks, and view real-time lyrics.",
    category: "New & Noteworthy",
    iconBg: "#1db954",
    iconType: "spotify",
    samplePrompts: [
      {
        prompt:
          "@Spotify Play 'Deep Focus' lo-fi beats for studying and coding",
      },
      {
        prompt:
          "@Spotify What are the top trending tracks globally right now?",
      },
      {
        prompt:
          "@Spotify Create a high-energy 60-minute electronic workout playlist",
      },
    ],
  },
  {
    id: "wolfram-alpha",
    name: "WolframAlpha",
    developer: "By Wolfram Research",
    shortDescription: "Computational intelligence & math",
    fullDescription:
      "Compute complex mathematics, physics formulas, chemical reactions, astronomical data, algorithmic step-by-step solutions, and statistical models.",
    category: "New & Noteworthy",
    iconBg: "#dd1100",
    iconType: "wolframalpha",
    isInstalledByDefault: true,
    samplePrompts: [
      {
        prompt:
          "@WolframAlpha Calculate the definite integral of x^2 * sin(x) from 0 to pi with step-by-step working",
      },
      {
        prompt:
          "@WolframAlpha Compare GDP per capita and population growth of Japan and Germany over 20 years",
      },
      {
        prompt:
          "@WolframAlpha Solve the differential equation dy/dx + 2y = e^(-x) with initial condition y(0)=1",
      },
    ],
  },

  // --- Small Business ---
  {
    id: "shopify",
    name: "Shopify",
    developer: "By Shopify Inc.",
    shortDescription: "Manage e-commerce store, products, orders",
    fullDescription:
      "Monitor sales metrics, average order value, inventory levels, abandoned checkouts, and customer reviews. Create discounts and track shipments.",
    category: "Small Business",
    iconBg: "#96bf48",
    iconType: "shopify",
    samplePrompts: [
      {
        prompt:
          "@Shopify Show today's gross sales, total orders, and top-selling product variants",
      },
      {
        prompt:
          "@Shopify Which products are low on inventory (less than 10 units in stock)?",
      },
      {
        prompt:
          "@Shopify Create a 15% discount code 'SAVE15' valid for all orders over $50",
      },
    ],
  },
  {
    id: "zapier",
    name: "Zapier",
    developer: "By Zapier, Inc.",
    shortDescription: "Automate tasks across 5,000+ apps",
    fullDescription:
      "Trigger multi-step automated workflows between Google Sheets, Slack, Webhooks, CRM systems, and AI models with zero manual coding.",
    category: "Small Business",
    iconBg: "#ff4f00",
    iconType: "zapier",
    isInstalledByDefault: true,
    samplePrompts: [
      {
        prompt:
          "@Zapier Trigger a Zap when a new row is added to Google Sheets to post in Slack",
      },
      {
        prompt:
          "@Zapier Check the execution history and error rate for my active Zaps",
      },
      {
        prompt:
          "@Zapier Automate sending an email receipt whenever a Stripe charge succeeds",
      },
    ],
  },
  {
    id: "quickbooks",
    name: "QuickBooks",
    developer: "By Intuit Inc.",
    shortDescription: "Invoicing, accounting & expenses",
    fullDescription:
      "Track profit & loss, send customized invoices to clients, reconcile bank transactions, and forecast business cash flow with accounting accuracy.",
    category: "Small Business",
    iconBg: "#2ca01c",
    iconType: "quickbooks",
    samplePrompts: [
      {
        prompt:
          "@QuickBooks Generate a Profit & Loss statement for Q3 showing net income and operating expenses",
      },
      {
        prompt:
          "@QuickBooks Draft and send invoice #1084 for $2,400 to Horizon Tech with Net 30 terms",
      },
      {
        prompt:
          "@QuickBooks Show unpaid customer invoices past their due date",
      },
    ],
  },
  {
    id: "supabase",
    name: "Supabase",
    developer: "By Supabase, Inc.",
    shortDescription: "PostgreSQL database and auth",
    fullDescription:
      "Execute SQL queries, inspect table schemas, review auth user signups, generate row-level security (RLS) policies, and query database records.",
    category: "Small Business",
    iconBg: "#3ecf8e",
    iconType: "supabase",
    samplePrompts: [
      {
        prompt:
          "@Supabase Run query: SELECT count(*), plan FROM users GROUP BY plan;",
      },
      {
        prompt:
          "@Supabase Generate a secure Row-Level Security policy for team workspaces",
      },
      {
        prompt:
          "@Supabase Inspect schema columns and foreign keys for the orders table",
      },
    ],
  },
  {
    id: "twilio",
    name: "Twilio",
    developer: "By Twilio Inc.",
    shortDescription: "SMS, voice, and messaging workflows",
    fullDescription:
      "Send transactional SMS alerts, two-factor auth codes, WhatsApp notifications, and review delivery logs across global telecom networks.",
    category: "Small Business",
    iconBg: "#f22f46",
    iconType: "twilio",
    samplePrompts: [
      {
        prompt:
          "@Twilio Send an SMS alert to +1-555-0199: 'Your order #8271 has shipped!'",
      },
      {
        prompt:
          "@Twilio Show delivery rate and bounced messages for recent SMS campaigns",
      },
      {
        prompt:
          "@Twilio Draft a WhatsApp business template for appointment confirmations",
      },
    ],
  },
  {
    id: "google-maps",
    name: "Google Maps",
    developer: "By Google LLC",
    shortDescription: "Places, routes, ETA & geo lookup",
    fullDescription:
      "Search top-rated restaurants, calculate driving directions with live traffic ETA, find nearby businesses, and inspect place details and opening hours.",
    category: "Small Business",
    iconBg: "#ffffff",
    iconType: "googlemaps",
    samplePrompts: [
      {
        prompt:
          "@GoogleMaps Find the highest rated Italian coffee shops near Central Park open now",
      },
      {
        prompt:
          "@GoogleMaps What is the driving time and optimal route from SFO to San Jose with traffic?",
      },
      {
        prompt:
          "@GoogleMaps Show opening hours and customer reviews for The French Laundry",
      },
    ],
  },
  {
    id: "posthog",
    name: "PostHog",
    developer: "By PostHog, Inc.",
    shortDescription: "Product analytics & session replays",
    fullDescription:
      "Track active users, feature flag rollouts, conversion funnels, heatmaps, and discover where users drop off during product onboarding.",
    category: "Small Business",
    iconBg: "#ff5722",
    iconType: "posthog",
    samplePrompts: [
      {
        prompt:
          "@PostHog Show 30-day active users (DAU/MAU) and retention curve for signups",
      },
      {
        prompt:
          "@PostHog Analyze the checkout funnel: where are users dropping off?",
      },
      {
        prompt:
          "@PostHog Create a feature flag 'new-pricing-page' enabled for 20% of users",
      },
    ],
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    developer: "By Mixpanel, Inc.",
    shortDescription: "Funnel tracking and retention analytics",
    fullDescription:
      "Perform deep behavioral analytics. Segment users by cohort, track lifetime value (LTV), analyze event retention, and build executive KPI dashboards.",
    category: "Small Business",
    iconBg: "#7856ff",
    iconType: "mixpanel",
    samplePrompts: [
      {
        prompt:
          "@Mixpanel Compare 7-day retention between users who completed onboarding vs those who skipped",
      },
      {
        prompt:
          "@Mixpanel Show top conversion channels for our paid marketing campaigns",
      },
      {
        prompt:
          "@Mixpanel Break down active sessions by country, device, and operating system",
      },
    ],
  },
  {
    id: "myai-video",
    name: "My AI Video Studio",
    developer: "By My AI Pro",
    shortDescription: "AI video storyboards & scene generation",
    fullDescription:
      "Generate multi-shot cinematic video storyboards, coherent visual scenes, text overlays, and promotional product reels directly inside your project.",
    category: "New & Noteworthy",
    iconBg: "#0f172a",
    iconType: "myaivideo",
    isInstalledByDefault: true,
    samplePrompts: [
      {
        prompt:
          "@VideoStudio Generate a 5-scene 16:9 product launch trailer with cinematic lighting and motion captions",
      },
      {
        prompt:
          "@VideoStudio Create an explainer storyboard for our mobile app onboarding walkthrough",
      },
      {
        prompt:
          "@VideoStudio Draft scene prompts and voiceover script for a 30-second social ad",
      },
    ],
  },
  {
    id: "runway",
    name: "Runway Gen-3",
    developer: "By Runway AI, Inc.",
    shortDescription: "Text-to-video & cinematic AI synthesis",
    fullDescription:
      "Transform project briefs and reference stills into dynamic AI video shots, camera motion choreography, and VFX-ready B-roll clips.",
    category: "New & Noteworthy",
    iconBg: "#111827",
    iconType: "runway",
    samplePrompts: [
      {
        prompt:
          "@Runway Generate a slow aerial dolly shot transitioning into our sleek product showcase",
      },
      {
        prompt:
          "@Runway Turn our hero product concept into a 10-second loopable motion banner",
      },
      {
        prompt:
          "@Runway Suggest camera keyframes and lighting prompts for a tech commercial",
      },
    ],
  },
  {
    id: "luma-video",
    name: "Luma Dream Machine",
    developer: "By Luma Labs",
    shortDescription: "High-speed realistic AI video clips",
    fullDescription:
      "Synthesize smooth, physically coherent 1080p video clips from text prompts or start/end keyframes for marketing and creative workflows.",
    category: "New & Noteworthy",
    iconBg: "#020617",
    iconType: "luma",
    samplePrompts: [
      {
        prompt:
          "@Luma Create a smooth 5-second camera orbit video clip around a futuristic EV concept",
      },
      {
        prompt:
          "@Luma Plan start and end keyframe prompts for our brand hero reel",
      },
    ],
  },
  {
    id: "kling-video",
    name: "Kling AI Video",
    developer: "By Kuaishou Technology",
    shortDescription: "Long-form physics-accurate AI video",
    fullDescription:
      "Produce detailed character motion, complex natural physics, and dramatic 16:9 or 9:16 AI video sequences ready for reels and ads.",
    category: "New & Noteworthy",
    iconBg: "#064e3b",
    iconType: "kling",
    samplePrompts: [
      {
        prompt:
          "@Kling Storyboard a vertical 9:16 social reel highlighting our new product features",
      },
      {
        prompt:
          "@Kling Generate cinematic slow-motion product reveal direction and audio cues",
      },
    ],
  },
];
