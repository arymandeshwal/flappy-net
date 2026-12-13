@echo off
cd /d "%~dp0"
claude --continue --model claude-opus-5-5 --effort high --tools "" --strict-mcp-config --mcp-config tool.json --allowedTools mcp__game__run_network --setting-sources project --append-system-prompt-file TASK.md --disable-slash-commands --no-chrome
