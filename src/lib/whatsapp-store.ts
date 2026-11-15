// WhatsApp Integration & AI Auto-Negotiator Store
// Handles connection state, Meta Cloud API / QR Web link, conversation history, and autonomous customer negotiations.

export interface WhatsAppMessage {
  id: string;
  sender: "user" | "customer" | "ai_assistant";
  text: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
}

export interface WhatsAppConversation {
  id: string;
  contactName: string;
  phoneNumber: string;
  lastMessage: string;
  lastUpdated: string;
  unreadCount: number;
  messages: WhatsAppMessage[];
}

export interface WhatsAppConfig {
  isConnected: boolean;
  connectedAt?: string;
  phoneNumber: string;
  businessName: string;
  businessDescription: string;
  subscriptionPlans: string;
  negotiationRules: string;
  autoPilotEnabled: boolean;
  metaCredentials?: {
    apiIdKey?: string;
    phoneNumberId?: string;
    wabaId?: string;
    accessToken?: string;
    webhookVerifyToken?: string;
  };
  conversations: WhatsAppConversation[];
}

const STORAGE_KEY = "myai_whatsapp_config_v1";

const DEFAULT_CONFIG: WhatsAppConfig = {
  isConnected: false,
  phoneNumber: "+1 (555) 349-8821",
  businessName: "My AI Pro Solutions",
  businessDescription: "All-in-one AI platform providing autonomous coding, customer support agents, and workflow automations.",
  subscriptionPlans: "Starter Plan: $19/mo (up to 1,000 AI turns), Growth Plan: $49/mo (unlimited AI, priority support), Enterprise: $199/mo with dedicated WhatsApp AI bot.",
  negotiationRules: "Authorized to offer a 15% discount for upfront annual billing or 10% discount for immediate onboarding today.",
  autoPilotEnabled: true,
  metaCredentials: {
    apiIdKey: "",
    phoneNumberId: "",
    wabaId: "",
    accessToken: "",
    webhookVerifyToken: "myai_secure_verify_token",
  },
  conversations: [
    {
      id: "conv-1",
      contactName: "Alex Rivera",
      phoneNumber: "+1 (415) 890-2134",
      lastMessage: "Can you tell me more about your subscription plans and discounts?",
      lastUpdated: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      unreadCount: 1,
      messages: [
        {
          id: "m-1",
          sender: "customer",
          text: "Hi there! I saw your business online.",
          timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
          status: "read",
        },
        {
          id: "m-2",
          sender: "ai_assistant",
          text: "Hello Alex! Welcome to My AI Pro Solutions. How can I help you today?",
          timestamp: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
          status: "read",
        },
        {
          id: "m-3",
          sender: "customer",
          text: "Can you tell me more about your subscription plans and discounts?",
          timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
          status: "read",
        },
      ],
    },
  ],
};

export function getWhatsAppConfig(): WhatsAppConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch (e) {
    console.error("Failed to parse WhatsApp config", e);
    return DEFAULT_CONFIG;
  }
}

export function saveWhatsAppConfig(config: WhatsAppConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent("myai-whatsapp-update", { detail: config }));
  } catch (e) {
    console.error("Failed to save WhatsApp config", e);
  }
}

export function connectWhatsApp(params: {
  phoneNumber: string;
  businessName?: string;
  businessDescription?: string;
  subscriptionPlans?: string;
  metaCredentials?: {
    apiIdKey?: string;
    phoneNumberId?: string;
    wabaId?: string;
    accessToken?: string;
  };
}): WhatsAppConfig {
  const current = getWhatsAppConfig();
  const updated: WhatsAppConfig = {
    ...current,
    isConnected: true,
    connectedAt: new Date().toISOString(),
    phoneNumber: params.phoneNumber || current.phoneNumber,
    businessName: params.businessName || current.businessName,
    businessDescription: params.businessDescription || current.businessDescription,
    subscriptionPlans: params.subscriptionPlans || current.subscriptionPlans,
    metaCredentials: {
      ...current.metaCredentials,
      ...params.metaCredentials,
    },
  };
  saveWhatsAppConfig(updated);
  return updated;
}

export function disconnectWhatsApp(): WhatsAppConfig {
  const current = getWhatsAppConfig();
  const updated: WhatsAppConfig = {
    ...current,
    isConnected: false,
  };
  saveWhatsAppConfig(updated);
  return updated;
}

/** Formulate intelligent AI auto-responder replies for business negotiations and queries */
export function generateWhatsAppAIReply(customerText: string, config: WhatsAppConfig): string {
  const query = customerText.toLowerCase();

  // Pricing / Subscription query
  if (
    query.includes("subscription") ||
    query.includes("plan") ||
    query.includes("pricing") ||
    query.includes("price") ||
    query.includes("cost") ||
    query.includes("discount") ||
    query.includes("rate") ||
    query.includes("how much")
  ) {
    return `Hello! Thanks for your interest in ${config.businessName}. Our current subscription plans are:
${config.subscriptionPlans}

${config.negotiationRules ? `Special Offer: ${config.negotiationRules}` : "We can also customize a tier for your specific volume."}

Would you like me to reserve an onboarding slot or set up your access link today?`;
  }

  // Product / Business description query
  if (
    query.includes("what is") ||
    query.includes("about") ||
    query.includes("service") ||
    query.includes("product") ||
    query.includes("what do you do") ||
    query.includes("explain") ||
    query.includes("help me with")
  ) {
    return `Here is a quick overview of ${config.businessName}:
${config.businessDescription}

We help businesses automate communication, handle customer negotiations, and streamline workflows. Would you like to review our plans or see a quick demo?`;
  }

  // Negotiation / Discount push
  if (
    query.includes("too high") ||
    query.includes("expensive") ||
    query.includes("cheaper") ||
    query.includes("deal") ||
    query.includes("offer") ||
    query.includes("budget")
  ) {
    return `I completely understand budget considerations! As part of ${config.businessName}'s onboarding promotion:
${config.negotiationRules || "I can apply an exclusive 15% discount if you get started this week."}

Shall I generate a discounted payment link for you now?`;
  }

  // Default warm customer greeting & engagement
  return `Hi! Thank you for reaching out to ${config.businessName}. I'm My AI, your 24/7 dedicated assistant.

How can I help you today? I can answer questions about our services, walk you through our subscription plans, or set up your account right here on WhatsApp!`;
}

/** Sends a WhatsApp message from the user or AI assistant */
export function sendWhatsAppMessage(
  targetPhone: string,
  messageText: string,
  contactName?: string,
  sender: "user" | "ai_assistant" = "user",
): { conversation: WhatsAppConversation; message: WhatsAppMessage } {
  const config = getWhatsAppConfig();
  const cleanPhone = targetPhone.trim();
  const convIndex = config.conversations.findIndex(
    (c) => c.phoneNumber.replace(/\D/g, "") === cleanPhone.replace(/\D/g, ""),
  );

  const newMsg: WhatsAppMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    sender,
    text: messageText,
    timestamp: new Date().toISOString(),
    status: "delivered",
  };

  let conversation: WhatsAppConversation;

  if (convIndex >= 0) {
    const existing = config.conversations[convIndex];
    conversation = {
      ...existing,
      contactName: contactName || existing.contactName,
      lastMessage: messageText,
      lastUpdated: new Date().toISOString(),
      messages: [...existing.messages, newMsg],
    };
    config.conversations[convIndex] = conversation;
  } else {
    conversation = {
      id: `conv-${Date.now()}`,
      contactName: contactName || cleanPhone,
      phoneNumber: cleanPhone,
      lastMessage: messageText,
      lastUpdated: new Date().toISOString(),
      unreadCount: 0,
      messages: [newMsg],
    };
    config.conversations.unshift(conversation);
  }

  saveWhatsAppConfig(config);
  return { conversation, message: newMsg };
}

/** Handles incoming customer WhatsApp message and triggers AI Auto-Responder if enabled */
export function receiveCustomerMessage(
  fromPhone: string,
  messageText: string,
  contactName?: string,
): { conversation: WhatsAppConversation; replyMessage?: WhatsAppMessage } {
  const config = getWhatsAppConfig();
  const cleanPhone = fromPhone.trim();
  const convIndex = config.conversations.findIndex(
    (c) => c.phoneNumber.replace(/\D/g, "") === cleanPhone.replace(/\D/g, ""),
  );

  const incomingMsg: WhatsAppMessage = {
    id: `msg-${Date.now()}-inc`,
    sender: "customer",
    text: messageText,
    timestamp: new Date().toISOString(),
    status: "read",
  };

  let conversation: WhatsAppConversation;

  if (convIndex >= 0) {
    const existing = config.conversations[convIndex];
    conversation = {
      ...existing,
      contactName: contactName || existing.contactName,
      lastMessage: messageText,
      lastUpdated: new Date().toISOString(),
      unreadCount: existing.unreadCount + 1,
      messages: [...existing.messages, incomingMsg],
    };
    config.conversations[convIndex] = conversation;
  } else {
    conversation = {
      id: `conv-${Date.now()}`,
      contactName: contactName || cleanPhone,
      phoneNumber: cleanPhone,
      lastMessage: messageText,
      lastUpdated: new Date().toISOString(),
      unreadCount: 1,
      messages: [incomingMsg],
    };
    config.conversations.unshift(conversation);
  }

  let replyMessage: WhatsAppMessage | undefined;

  // If AI Auto-Pilot is enabled, formulate and append the AI reply
  if (config.autoPilotEnabled) {
    const aiReplyText = generateWhatsAppAIReply(messageText, config);
    replyMessage = {
      id: `msg-${Date.now()}-ai-reply`,
      sender: "ai_assistant",
      text: aiReplyText,
      timestamp: new Date(Date.now() + 1000).toISOString(),
      status: "delivered",
    };
    conversation.messages.push(replyMessage);
    conversation.lastMessage = aiReplyText;
    conversation.lastUpdated = new Date().toISOString();
  }

  saveWhatsAppConfig(config);
  return { conversation, replyMessage };
}
