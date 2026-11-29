import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { getRouterBasePath } from "./lib/base-path";

export const getRouter = () => {
  const queryClient = new QueryClient();
  const basepath = getRouterBasePath();

  const router = createRouter({
    routeTree,
    basepath: basepath === "/" ? undefined : basepath,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
