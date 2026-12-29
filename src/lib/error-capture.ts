// Captures the original Error out-of-band so server.ts can recover the stack
// when h3 has already swallowed the throw into a generic 500 Response.

let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;

export function isAbortError(error: unknown): boolean {
  if (error == null || typeof error !== "object") {
    return typeof error === "string" && error.toLowerCase().includes("aborted");
  }
  const e = error as {
    name?: unknown;
    code?: unknown;
    message?: unknown;
    cause?: unknown;
  };
  const msg = typeof e.message === "string" ? e.message.toLowerCase() : "";
  if (
    e.name === "AbortError" ||
    e.code === 20 ||
    e.code === "ECONNRESET" ||
    e.code === "ECONNABORTED" ||
    e.code === "ERR_STREAM_PREMATURE_CLOSE" ||
    e.code === "ERR_CANCELED" ||
    msg === "aborted" ||
    msg.includes("request aborted") ||
    msg.includes("socket hang up") ||
    msg.includes("operation was aborted") ||
    msg.includes("premature close")
  ) {
    return true;
  }
  return e.cause != null && e.cause !== error && isAbortError(e.cause);
}

function record(error: unknown) {
  if (isAbortError(error)) {
    return;
  }
  lastCapturedError = { error, at: Date.now() };
}

const CAPTURE_GUARD_KEY = "__myaipro_error_capture_registered__";
const g = globalThis as Record<string, unknown>;

if (!g[CAPTURE_GUARD_KEY]) {
  g[CAPTURE_GUARD_KEY] = true;
  if (typeof globalThis.addEventListener === "function") {
    globalThis.addEventListener("error", (event) => {
      const err = (event as ErrorEvent).error ?? event;
      if (isAbortError(err)) {
        event.preventDefault();
        return;
      }
      record(err);
    });
    globalThis.addEventListener("unhandledrejection", (event) => {
      const reason = (event as PromiseRejectionEvent).reason;
      if (isAbortError(reason)) {
        event.preventDefault();
        return;
      }
      record(reason);
    });
  }
  if (typeof process !== "undefined" && typeof process.on === "function") {
    process.on("unhandledRejection", (reason) => {
      if (isAbortError(reason)) return;
      record(reason);
    });
  }
}

export function consumeLastCapturedError(): unknown {
  if (!lastCapturedError) return undefined;
  if (Date.now() - lastCapturedError.at > TTL_MS) {
    lastCapturedError = undefined;
    return undefined;
  }
  const { error } = lastCapturedError;
  lastCapturedError = undefined;
  return error;
}
