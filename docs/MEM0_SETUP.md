# Mem0 Setup for All Agents

Mem0 gives each agent a shared, persistent memory. A decision made in Claude Code can be found by Codex tomorrow. Mem0 is for building the app. It isn't part of the app.

## Step 0: Get a key

1. Sign up at Mem0 and open API Keys.
2. Copy the key. Don't paste it into any file in this repo.
3. Export it in the shell you start each tool from:

```bash
export MEM0_API_KEY="your_key_here"
```

Add it to `~/.zshrc` or `~/.bashrc` so every new terminal has it. Free plan limits shown in the dashboard are 50,000 adds and 10,000 retrievals.

## Step 1: Claude Code (official plugin)

Inside Claude Code, run:

```
/plugin marketplace add mem0ai/mem0
/plugin install mem0@mem0-plugins
```

Restart Claude Code, then run `/plugin` to confirm Mem0 is listed.

## Step 2: Codex (official MCP)

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.mem0]
url = "https://mcp.mem0.ai/mcp"
```

Restart Codex. Codex reads the key from the environment variable you exported in Step 0.

## Step 3: Antigravity (official plugin)

```bash
npx degit mem0ai/mem0/integrations/antigravity-plugin ~/.gemini/config/plugins/mem0
```

Check it registered:

```bash
agy mcp list
```

If `mem0` isn't listed, register it manually:

```bash
agy mcp add mem0 python3 ~/.gemini/config/plugins/mem0/core/mcp_server.py
```

Start Antigravity from the repo folder so it picks up the project:

```bash
MEM0_CWD="$PWD" agy
```

Note: Antigravity has had plugin-loading bugs. If hooks don't fire, use the manual step above.

## Step 4: Hermes (community plugin)

Hermes has a Mem0 plugin built by a third party, not by Mem0 itself. Review its source before installing.

```bash
hermes plugins install hermes-pro/mem0 --no-enable
hermes memory setup
```

Choose `mem0_hermes` and pick an embedder. The default runs locally.

## Step 5: Use one shared project identifier

Every agent must save and search memories under the same project name, `chalak-diary`. Add this line to your first prompt in each tool if the plugin doesn't pick it up automatically:

> Use "chalak-diary" as the memory identifier for everything in this project.

Mem0 uses user and agent IDs to scope memories. If one tool saves under a different ID, the others won't find it. Check each tool's memory view after the first save to confirm.

## Step 6: Verify

In Claude Code, ask: "Save to memory that chalak-diary uses React and Vite." Then open Codex in the same repo and ask: "What stack does chalak-diary use?" If it answers correctly, sharing works.

## Safety rules

- Don't store API keys, passwords, phone numbers or real earnings data in memory.
- Use test data only in the demo.
- Mem0 is a cloud service. Anything saved leaves your machine.
