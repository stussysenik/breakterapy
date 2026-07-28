## Why

Authoring a drop by hand-editing a file and remembering which commands to run is how drift begins. The gates exist, but nothing forces them to run before publication.

An MCP server makes the studio addressable by an agent, which is how the designer actually wants to work — describe the drop, let it be drafted, let the gates refuse what is wrong. The same registry serves a CLI, so nothing depends on an agent being present.

The scope boundary matters: shopping is already covered by the commerce backend's own MCP surface. Reimplementing product search or cart here would duplicate a vendor capability and create a second source of truth. This capability authors; it does not sell.

## What Changes

- A command registry: `drop.create`, `drop.render`, `drop.gate`, `drop.publish`, `garment.add`, `maker.quote`. One definition per command yields both the MCP tool and the CLI verb.
- Every command runs the same gates as a hand edit. There is no privileged path that skips refusal.
- `drop.publish` refuses while any gate fails, and reports which.
- No shopping tools. Product search, cart and checkout belong to the commerce backend's MCP surface.
- Commands are pure with respect to the repository: they write only to `drops/`, `garments/` and `bin/`.

## Capabilities

### New Capabilities
- `studio-authoring`: the command registry, MCP and CLI parity, gate enforcement on every path, and the authoring/shopping boundary.

### Modified Capabilities

None.

## Impact

- Creates `studio/mcp/` and `studio/cli/`.
- Depends on `drop-schema`, `render-pipeline` and `commerce-adapter`.
- A browser composer, if ever built, is a skin over this registry and adds no new capability.
