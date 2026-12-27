import { defineConfig } from "tsup";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom"],
  injectStyle: false,
  esbuildOptions(options) {
    options.banner = {
      js: '"use client";',
    };
  },
  async onSuccess() {
    const dist = resolve(__dirname, "dist");
    mkdirSync(resolve(dist, "fonts"), { recursive: true });
    cpSync(resolve(__dirname, "src/fonts"), resolve(dist, "fonts"), { recursive: true });

    const fontsCss = readFileSync(resolve(__dirname, "src/styles/fonts.css"), "utf8").replaceAll(
      'url("../fonts/',
      'url("./fonts/',
    );
    writeFileSync(resolve(dist, "fonts.css"), fontsCss);
    writeFileSync(
      resolve(dist, "primitives.css"),
      readFileSync(resolve(__dirname, "src/styles/primitives.css"), "utf8"),
    );
    writeFileSync(
      resolve(dist, "semantic.css"),
      readFileSync(resolve(__dirname, "src/styles/semantic.css"), "utf8"),
    );
    writeFileSync(
      resolve(dist, "tokens.css"),
      '@import "./primitives.css";\n@import "./semantic.css";\n',
    );
    writeFileSync(
      resolve(dist, "tokens.json"),
      readFileSync(resolve(__dirname, "src/styles/tokens.json"), "utf8"),
    );
    writeFileSync(
      resolve(dist, "components.css"),
      readFileSync(resolve(__dirname, "src/styles/components.css"), "utf8"),
    );
    writeFileSync(
      resolve(dist, "base.css"),
      readFileSync(resolve(__dirname, "src/styles/base.css"), "utf8"),
    );
  },
});
