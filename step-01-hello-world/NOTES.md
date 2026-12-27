# Step 01 notes

**Live `/mcp` URL:** https://learn-mcp-step-01.agha-adnan.workers.dev/mcp

## What this server does

Two read-only tools, served at `/mcp` over Streamable HTTP by Cloudflare's stateless `createMcpHandler` and MCP SDK v2:

- `greet` takes a required `name` (1 to 100 characters) and returns a greeting.
- `get_time` takes an optional IANA `timezone` (for example `Asia/Karachi`) and returns the current time there, or a clear error the model can recover from if the zone is unknown.

The handler is created once at module level. Its factory, `buildServer()` in `src/index.ts`, builds a fresh `McpServer` for every request, so no request data is ever shared between users.

## Files

| File | What it is for |
| --- | --- |
| `package.json` | Scripts (`dev`, `test`, `typecheck`, `deploy`) and pinned dependencies |
| `cloudflare.config.ts` | The Worker's settings: name `learn-mcp-step-01`, compatibility date, logs |
| `vite.config.ts` | Tells `cf` to build the Worker with Cloudflare's Vite plugin |
| `vitest.config.ts` | Runs the tests inside the Workers runtime |
| `tsconfig.json` | Strict TypeScript, used only to type-check (`noEmit`) |
| `src/index.ts` | The MCP server and its two tools |
| `test/mcp.test.ts` | Seven tests, including 20 concurrent `greet` calls that prove the server keeps no state |

## Run, test and deploy

Ask Claude to run these from this folder; approve each command.

1. `npm install` (once, on your own computer).
2. `npm run typecheck` and `npm test`: both should pass (7 tests).
3. `npm run dev`, then open the MCP Inspector (`npx @modelcontextprotocol/inspector`) and connect it to `http://localhost:5173/mcp` with the Streamable HTTP transport. List the tools and call each one.
4. `npx cf auth login` (you approve it in the browser yourself), then `npm run deploy`. Put the printed URL, plus `/mcp`, at the top of this file.
5. Add the URL as a custom connector in Claude (**Customize → Connectors**) and as a custom MCP server in ChatGPT, ask each to greet you, and save the screenshots here as `claude.png` and `chatgpt.png`.

## Practice questions

Practice: 1 B,2 D,3 A,4 C,5 A,6 C,7 B,8 D,9 B,10 C
## Reflection

- What I learned:

1. I learned in this step that what MCP server is. How to depoly mcp locally and test it with inspector. I also leared how claude/chatgpt will connect with 
our remote mcp server using streamable HTTP
2. I got handson experience of develping a simple MCP server using Typescript language with the help of Claude.
3. Learned to define tools with name, description and input. Tool name and well defined descriction is very important for models beacasue right tool selection relies on name and description
4. Conccept of 'stateless' for cloudeflare workers and how workers do not mix data of recieved requests.
5. Deploy mcp to Cloudflare and get a public /mcp URL
6. Connect it to Claude and ChatGPT, and call a tool from a cha

- What was hard and how I got past it:

Hard part was understanding cloudeflare workers and I got past in class.

- What I will learn next on my own:

cloudeflare serivces
