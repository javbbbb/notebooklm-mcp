#!/bin/bash
# Wrapper to ensure the MCP server runs from its own directory
# (Claude Desktop ignores the cwd config key, leaving cwd as / which is read-only)
cd "$(dirname "$0")"
exec /usr/local/bin/node dist/index.js "$@"
