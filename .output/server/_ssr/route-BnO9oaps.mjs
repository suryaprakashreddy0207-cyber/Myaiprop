import { o as __toESM } from "../_runtime.mjs";
import { I as useFirebaseAuth } from "./router-B7OpMlde.mjs";
import { r as getActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { n as auth } from "./client-B7V_UhXt.mjs";
import { n as stripBasePath } from "./ssr.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, g as Outlet, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { jt as LoaderCircle, k as Sparkles } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/route-BnO9oaps.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProtectedContent() {
	const { isAuthenticated, loading, user, session } = useFirebaseAuth();
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setMounted(true);
	}, []);
	const liveAuthenticated = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") !== "true" && Boolean(isAuthenticated || user || auth.currentUser || session || getActiveUserSession());
	(0, import_react.useEffect)(() => {
		if (!mounted || loading) return;
		if (!liveAuthenticated) {
			const cleanPath = stripBasePath(pathname || "/");
			navigate({
				to: "/auth",
				search: { redirect: cleanPath && cleanPath !== "/" ? cleanPath : void 0 },
				replace: true
			});
		}
	}, [
		mounted,
		loading,
		liveAuthenticated,
		navigate,
		pathname
	]);
	if (!mounted || loading && !liveAuthenticated || !liveAuthenticated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#141414] font-sans text-neutral-200 select-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col items-center space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex size-12 items-center justify-center rounded-2xl bg-white text-[#141414] shadow-lg",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-6" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center space-x-2 text-neutral-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium tracking-wide",
					children: "Verifying session…"
				})]
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col min-h-[100dvh] w-full bg-[#141414] text-neutral-100",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 flex flex-col min-h-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
		})
	});
}
function ProtectedRouteLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedContent, {});
}
export { ProtectedRouteLayout as component };
