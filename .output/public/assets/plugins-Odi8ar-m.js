import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { qt as useNavigate } from "./index-CLPoAEha.js";
// src/routes/_authenticated/plugins.tsx?tsr-split=component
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
