import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../dist/styles.css");
const css = readFileSync(dist, "utf8").replaceAll('url("../fonts/', 'url("./fonts/');
writeFileSync(dist, css);
