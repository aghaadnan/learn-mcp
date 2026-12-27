import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

// The Worker's settings, in TypeScript instead of wrangler.jsonc.
export default defineConfig({
	worker: {
		// Every step deploys as its own Worker, so earlier steps stay live while they are graded.
		name: "learn-mcp-step-01",
		// The day this step was created, in UTC. A local date ahead of UTC is rejected.
		// No nodejs_compat flag: Node.js compatibility is on by default from 2026-08-04.
		compatibilityDate: "2026-12-19",
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
	},
});
