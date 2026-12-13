// Where each experiment keeps its networks and logs. Tests use other folders, set through
// variables such as WITH_PHYSICS_DIR.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { experimentOf } from "./experiments.js";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const folder = (id) => process.env[id.toUpperCase().replaceAll("-", "_") + "_DIR"] ?? path.join(root, "experiments", id);
export const networkFile = (version) => path.join(folder(experimentOf(version)), "networks", `${version}.json`);
