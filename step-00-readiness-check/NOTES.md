# Step 00 notes: readiness check

## Tool versions

Run these in a terminal on your own computer (or ask Claude to) and fill in what they print.

| Tool | Version | OK? |
| --- | --- | --- |
| `node --version` | v24.24.0 | Yes (upgraded from v22.23.5) |
| `npm --version` | 10.9.9 | Yes |
| `git --version` | 2.56.0.windows.4 | Yes |
| `npx cf --version` | 1.2.0 | Yes (from step-01's own packages) |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes, once this is committed, tagged `step-00-done` and pushed | Forked and cloned with GitHub Desktop |
| 2. The terminal | Yes, with help | Upgraded Node to 24; fixed PowerShell's script policy; learned that `$env:` variables last only in the window that set them |
| 3. Reading TypeScript | 2 of 3, with help | Got questions 1 and 3 right after a line-by-line walkthrough comparing TypeScript with Python; `await` explained. To read: [14.8 Async and await](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/async-and-await/#what-does-await-do) |
| 4. HTTP, JSON and APIs | Yes | Read status 200, content-type and default_branch `main`; also read a 403 rate-limit response and its X-RateLimit headers |
| 5. SQL basics | Mostly | Got the right row (Karachi Foods) but not its sales total (500); `orders.customer_id` is a foreign key to `customers.id`. To read: [19.2 Tables, rows and keys](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/tables-rows-and-keys-from-zero/) and [19.3 GROUP BY and sum](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/reading-sql/#block-3-count-rows-or-count-values) |
| 6. Keeping secrets safe | Partly, with help | Found the .gitignore lines and knew to rotate a leaked key first; learned that keys live in `.dev.vars` locally and in `cf workers secrets update` once deployed. To read: [Field guide F0](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/field-guide-connectors/#f0-keys-on-your-computer) and [17.8 Where do the secrets live?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/securing-a-remote-server/#where-do-the-secrets-live) |
| 7. Working with Claude in a Claude project | Yes | Project has my folder, my fork and "never commit or push" instructions; used the build-mcp-server skill (answer: a remote server over Streamable HTTP); asked Claude what it can reach and learned a prompt rule is not a permission; no commits I didn't make |

## Reflection

- What I learned:
Learned how to set up GitHub Desktop and fork a repository.

Started a Claude project by adding instructions, connecting local folders, and setting up the project environment.

Learned how to interact with the Claude project coordinator and manage threads.

Learned how to run terminal commands and understand their output.

Learned the basics of TypeScript and SQL.

Learned how to protect sensitive information and prevent it from being pushed to a public repository.


- What was hard and how I got past it:

The hardest part was understanding TypeScript syntax because it was new to me. I overcame this by asking Claude to explain it using Python as a reference.

- What I will learn next on my own:

Typscript 
