import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// These tests talk to the Worker the way an MCP client does: one JSON-RPC message per HTTP POST
// to /mcp. Since the 2026-07-28 spec there is no initialize handshake and no session, so every
// request carries its own protocol version and client details.
const PROTOCOL_VERSION = "2026-07-28";

type JsonRpcResponse = {
	jsonrpc: "2.0";
	id: number;
	result?: any; // The shape depends on the method, so each test checks the fields it needs.
	error?: { code: number; message: string };
};

async function callMcp(id: number, method: string, params: Record<string, unknown> = {}) {
	const headers: Record<string, string> = {
		"content-type": "application/json",
		accept: "application/json, text/event-stream",
		// Real clients always send Host; the handler checks it to block DNS-rebinding attacks.
		host: "localhost",
		"mcp-protocol-version": PROTOCOL_VERSION,
		// The 2026-07-28 transport repeats the method (and a tool's name) in headers, so a
		// gateway can route or block a call without reading the body. The server checks they match.
		"mcp-method": method,
	};
	if (typeof params.name === "string") headers["mcp-name"] = params.name;

	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers,
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientInfo": { name: "step-01-tests", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	return { status: response.status, body: await readJsonRpc(response) };
}

// The server may answer with plain JSON or with a short event stream; read either.
async function readJsonRpc(response: Response): Promise<JsonRpcResponse> {
	const text = await response.text();
	if ((response.headers.get("content-type") ?? "").includes("text/event-stream")) {
		const data = text
			.split("\n")
			.filter((line) => line.startsWith("data:"))
			.map((line) => line.slice(5).trim())
			.at(-1);
		return JSON.parse(data ?? "{}") as JsonRpcResponse;
	}
	return JSON.parse(text) as JsonRpcResponse;
}

describe("step 01 MCP server", () => {
	it("lists the greet and get_time tools", async () => {
		const { status, body } = await callMcp(1, "tools/list");
		expect(status).toBe(200);
		const names = body.result.tools.map((tool: { name: string }) => tool.name).sort();
		expect(names).toEqual(["get_time", "greet"]);
	});

	it("greets a person by name", async () => {
		const { body } = await callMcp(2, "tools/call", { name: "greet", arguments: { name: "Ayesha" } });
		expect(body.result.structuredContent).toEqual({ greeting: "Hello, Ayesha! Welcome to Stockroom." });
	});

	it("rejects a greet call with no name", async () => {
		const { body } = await callMcp(3, "tools/call", { name: "greet", arguments: {} });
		// Zod validation fails before the tool runs, and the model gets an error it can fix.
		expect(body.result?.isError ?? body.error !== undefined).toBe(true);
	});

	it("tells the time in a named time zone", async () => {
		const { body } = await callMcp(4, "tools/call", {
			name: "get_time",
			arguments: { timezone: "Asia/Karachi" },
		});
		expect(body.result.structuredContent.timezone).toBe("Asia/Karachi");
	});

	it("returns a recoverable error for an unknown time zone", async () => {
		const { body } = await callMcp(5, "tools/call", {
			name: "get_time",
			arguments: { timezone: "Mars/Olympus" },
		});
		expect(body.result.isError).toBe(true);
		expect(body.result.content[0].text).toContain("not a known IANA time zone");
	});

	it("keeps no state between requests: 20 concurrent greets each get their own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `User${i}`);
		const responses = await Promise.all(
			names.map((name, i) => callMcp(100 + i, "tools/call", { name: "greet", arguments: { name } })),
		);
		responses.forEach(({ body }, i) => {
			expect(body.id).toBe(100 + i);
			expect(body.result.structuredContent.greeting).toBe(`Hello, ${names[i]}! Welcome to Stockroom.`);
		});
	});

	it("answers 404 outside /mcp", async () => {
		const response = await exports.default.fetch("http://localhost/");
		expect(response.status).toBe(404);
	});
});
