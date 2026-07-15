# ⚡ TORQUE AI ROUTER ENGINE

> **CRITICAL INSTRUCTION:** Do not read the whole repository. Follow this evaluation loop for EVERY SINGLE prompt.

## PHASE 1: INTENT CLASSIFICATION
Analyze the user's prompt and categorize it into exactly ONE of these execution intents:
- [BUGFIX] -> Errors, stack traces, or broken browser loops.
- [FEATURE] -> New UI components or native Android bridge updates.
- [REFACTOR] -> Code simplification, performance tuning, or cleanup.

## PHASE 2: ACTIVE ROLE SELECTION
Based on the intent, contextually load ONLY the single corresponding file. Do not assume or hallucinate parameters from other files:
1. If [BUGFIX] -> Read ONLY `agent_system/agents/test-engineer.md` or `agent_system/skills/debugging-and-error-recovery/SKILL.md`
2. If [FEATURE] -> Read ONLY `agent_system/skills/frontend-ui-engineering/SKILL.md` or `android/app/build.gradle` (if native code).
3. If [REFACTOR] -> Read ONLY `agent_system/skills/code-simplification/SKILL.md`.

## PHASE 3: EXECUTION LOOP
- Execute the task strictly within the boundaries of the selected skill file.
- Reset this state for the next message loop.
