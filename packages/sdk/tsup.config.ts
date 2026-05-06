import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/attestation/index.ts", "src/mandate/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
});
