import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

// Stockroom's first MCP server: two small tools, so you can watch the model choose between them.

const GreetInput = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe("The name of the person to greet, for example \"Ayesha\"."),
});

const GetTimeInput = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe(
			"An IANA time zone name such as \"Asia/Karachi\" or \"Europe/London\". Leave it out for UTC.",
		),
});

const GetTimeOutput = z.object({
	timezone: z.string(),
	time: z.string(),
	iso: z.string(),
});

/**
 * Builds a fresh MCP server for one request. The handler below calls this on every request,
 * so nothing from one user's call can leak into another's.
 */
function buildServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Say hello to a person by name. Use this when the user asks you to greet or welcome someone.",
			inputSchema: GreetInput,
			outputSchema: z.object({ greeting: z.string() }),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Get the current date and time, optionally in a given IANA time zone. Use this when the user asks what time or date it is somewhere.",
			inputSchema: GetTimeInput,
			outputSchema: GetTimeOutput,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";
			const now = new Date();
			let time: string;
			try {
				time = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
			} catch {
				// A clear, recoverable error: the model can retry with a valid zone.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${zone}" is not a known IANA time zone. Try a name like "Asia/Karachi" or "America/New_York".`,
						},
					],
				};
			}
			const result = { timezone: zone, time, iso: now.toISOString() };
			return {
				content: [{ type: "text", text: `It is ${time} in ${zone}.` }],
				structuredContent: result,
			};
		},
	);

	return server;
}

// Created once, when the Worker starts. It holds no request data, only the factory above.
const handler = createMcpHandler(buildServer, { route: "/mcp" });

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> | Response {
		const url = new URL(request.url);
		if (url.pathname === "/mcp") {
			return handler(request, env, ctx);
		}
		return new Response("learn-mcp-step-01: the MCP endpoint is at /mcp", { status: 404 });
	},
} satisfies ExportedHandler<Env>;
