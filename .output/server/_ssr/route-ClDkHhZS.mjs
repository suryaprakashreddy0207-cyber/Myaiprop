import { o as __toESM } from "../_runtime.mjs";
import { L as useFirebaseAuth } from "./router-FkzyPdVV.mjs";
import { r as getActiveUserSession } from "./user-session-CT-EgRug.mjs";
import { n as auth } from "./client-DNOrPZ9E.mjs";
import { n as stripBasePath } from "./ssr.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, g as Outlet, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { Dt as LoaderCircle, O as Sparkles } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/route-ClDkHhZS.js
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
	(0, import_react.useEffect)(() => {
		if (!mounted || loading) return;
		if (!(!(typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true") && Boolean(user || auth.currentUser || session || getActiveUserSession() || isAuthenticated))) {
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
		isAuthenticated,
		user,
		session,
		navigate,
		pathname
	]);
	if (!mounted || loading || !isAuthenticated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen w-full flex-col items-center justify-center bg-[#060c1d] font-sans text-blue-100 select-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col items-center space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-[0_0_35px_rgba(59,130,246,0.5)] animate-pulse",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-7 fill-white text-white" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center space-x-2 text-blue-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium tracking-wide",
					children: "Verifying Firebase session…"
				})]
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col min-h-screen w-full bg-canvas text-ink",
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
