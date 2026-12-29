declare module "espeak-ng" {
  const createEspeakNg: (opts?: Record<string, unknown>) => Promise<any>;
  export default createEspeakNg;
}
