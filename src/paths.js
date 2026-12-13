// Where each experiment keeps its networks and logs.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const WITH = process.env.WITH_PHYSICS_DIR ?? path.join(root, "experiments", "with-physics");
export const WITHOUT = process.env.WITHOUT_PHYSICS_DIR ?? path.join(root, "experiments", "without-physics");
// v00, v01... were made with physics, p00, p01... without
export const networkFile = (version) => path.join(version[0] === "p" ? WITHOUT : WITH, "networks", `${version}.json`);
