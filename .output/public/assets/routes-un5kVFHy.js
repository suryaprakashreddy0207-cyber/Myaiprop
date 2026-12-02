import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { qt as useNavigate, tt as LoaderCircle } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { r as getActiveUserSession } from "./user-session-BtXpMigD.js";
import { i as ensureAuthReady, n as auth } from "./firebase-BxXcowVJ.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
// src/routes/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function IndexPage() {
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		let active = true;
		ensureAuthReady().catch(() => null).finally(() => {
			if (!active) return;
			const isLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
			const session = getActiveUserSession();
			if (isLoggedOut || !session && !auth.currentUser) {
				navigate({
					to: "/auth",
					replace: true
				});
				return;
			}
			navigate({
				to: "/chat/$threadId",
				params: { threadId: "default" },
				replace: true
			});
		});
		return () => {
			active = false;
		};
	}, [navigate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-[#060c1d] text-blue-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 animate-spin text-blue-400" })
	});
}
export { IndexPage as component };
