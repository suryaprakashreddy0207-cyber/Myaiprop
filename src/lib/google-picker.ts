import { getCachedGoogleToken, connectGoogleWorkspace } from "./google-auth";

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

let gapiLoadPromise: Promise<void> | null = null;

export function loadGooglePickerApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.picker) return Promise.resolve();
  if (gapiLoadPromise) return gapiLoadPromise;

  gapiLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://apis.google.com/js/api.js"]');
    const onLoad = () => {
      if (!window.gapi) {
        reject(new Error("gapi not available"));
        return;
      }
      window.gapi.load("picker", {
        callback: () => {
          resolve();
        },
        onerror: () => reject(new Error("Failed to load Google Picker")),
      });
    };

    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://apis.google.com/js/api.js";
      script.async = true;
      script.defer = true;
      script.onload = onLoad;
      script.onerror = () => reject(new Error("Failed to load Google API script"));
      document.body.appendChild(script);
    } else {
      if (window.gapi?.load) {
        onLoad();
      } else {
        existing.addEventListener("load", onLoad);
      }
    }
  });

  return gapiLoadPromise;
}

export interface PickedGoogleFile {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes?: number;
}

export async function openGooglePicker({
  onPicked,
  onCancel,
}: {
  onPicked: (file: PickedGoogleFile) => void;
  onCancel?: () => void;
}) {
  let token = getCachedGoogleToken();
  if (!token) {
    const connected = await connectGoogleWorkspace();
    if (!connected) {
      onCancel?.();
      return;
    }
    token = getCachedGoogleToken();
  }

  if (!token) {
    throw new Error("Google access token unavailable. Please sign in to Google Drive.");
  }

  await loadGooglePickerApi();

  if (!window.google?.picker) {
    throw new Error("Google Picker API could not be loaded");
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  const docsView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS)
    .setIncludeFolders(true)
    .setSelectFolderEnabled(false);

  const imagesView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS_IMAGES);
  const uploadView = new window.google.picker.DocsUploadView();

  const picker = new window.google.picker.PickerBuilder()
    .addView(docsView)
    .addView(imagesView)
    .addView(uploadView)
    .setOAuthToken(token)
    .setOrigin(pickerOrigin)
    .setCallback((data: any) => {
      if (data.action === window.google.picker.Action.PICKED) {
        const doc = data.docs?.[0];
        if (doc) {
          onPicked({
            id: doc.id,
            name: doc.name,
            url: doc.url,
            mimeType: doc.mimeType,
            sizeBytes: doc.sizeBytes,
          });
        }
      } else if (data.action === window.google.picker.Action.CANCEL) {
        onCancel?.();
      }
    })
    .build();

  picker.setVisible(true);
}
