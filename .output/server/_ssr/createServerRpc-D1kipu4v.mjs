import { i as TSS_SERVER_FUNCTION } from "./server-BX_8C4e6.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-D1kipu4v.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
