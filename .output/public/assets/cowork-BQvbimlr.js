import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { qt as useNavigate } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
// src/routes/_authenticated/cowork.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
function CoworkRedirectToChat() {
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		navigate({
			to: "/chat",
			replace: true
		});
	}, [navigate]);
	return null;
}
export { CoworkRedirectToChat as component };
