import { o as __toESM } from "../_runtime.mjs";
import { o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/plugins-VzOyk6gl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function PluginsRedirectPage() {
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		navigate({
			to: "/projects",
			replace: true
		});
	}, [navigate]);
	return null;
}
export { PluginsRedirectPage as component };
