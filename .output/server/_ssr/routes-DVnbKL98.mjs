import { o as __toESM } from "../_runtime.mjs";
import { r as getActiveUserSession } from "./user-session-CT-EgRug.mjs";
import { a as ensureAuthReady, n as auth } from "./client-DNOrPZ9E.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { Dt as LoaderCircle } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DVnbKL98.js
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
