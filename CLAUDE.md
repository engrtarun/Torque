# Claude Agent Workspace Configuration
- Your core system behavior, slash commands, and automation scripts are located in the `./agent_system/` directory.
- Before executing any task, parse `./agent_system/.claude/commands/` and `./agent_system/skills/` to load your operational memory and workflows.
- Follow the specific agent personas defined inside `./agent_system/agents/` based on the task requirement.
