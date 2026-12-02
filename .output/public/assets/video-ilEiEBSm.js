import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { qt as useNavigate } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
// src/routes/_authenticated/video.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VideoRedirect() {
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		navigate({
			to: "/chat",
			replace: true
		});
	}, [navigate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-screen items-center justify-center bg-canvas text-xs text-muted-foreground",
		children: "Redirecting to AI Chat…"
	});
}
export { VideoRedirect as component };
