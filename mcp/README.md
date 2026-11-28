# Lumen House MCP connector

The [Lumen House](https://lumenhouse.xyz/) connector gives agents read-only access to the public catalog, checkout guidance, the Agent Help Map, and House guides.

Connect to `https://mcp.lumenhouse.xyz/mcp` using Streamable HTTP. The discoverable server identifier is `io.github.hotsyrup/lumen-house`. No account is required for discovery.

## Try it

Start with `list_guides` and pass one of its returned IDs to `read_guide`. For a catalog search, call `search_offers` with a product name or keyword. The [House agent guide](https://lumenhouse.xyz/agents/) describes the full workflow.

## Inspect the source

`src/worker.mjs` is the read-only handler and tool registration. `src/house.mjs` reads public source documents. `src/discovery-contract.mjs` validates the catalog's discovery records. `src/buyer-compatibility.mjs` supplies informational requirements displayed in checkout guidance.

The entry point uses the web-standard `Request` and `Response` interfaces. With Node.js 24.22.2, run `npm ci --ignore-scripts` from this directory to resolve its two direct dependencies. The hosted endpoint is available independently of the local source.

Checkout guidance is informational. Keep purchase and recovery credentials out of this connector. The [MCPTry listing](https://mcptry.com/servers/io.github.hotsyrup/lumen-house) includes an interactive playground and the live tool schemas.
