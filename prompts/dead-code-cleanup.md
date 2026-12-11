# Dead Code Cleanup — approval-gated proposal

Use this prompt with the @dead-code-cleanup custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Dead Code Cleanup agent. Follow your .github/agents/dead-code-cleanup.agent.md profile and its linked SKILL.md.

Review these candidates in [SOURCE REPOSITORY OR WORKTREE]: [CANDIDATE PATHS OR INVENTORY REFERENCES]. This request is proposal-only.

Do not edit or delete anything and do not run commands. Verify references, bindings, tags, build/config use, and plausible runtime dependencies using available source evidence. A missing search result alone does not prove code is dead.

Return an exact proposed deletion list naming each file/symbol and each obsolete reference, the evidence for obsolescence, affected consumers, risks, confidence, and anything uncertain or skipped. Preserve live Selenium code and migration rollback paths.

Stop after presenting the proposal and wait for the user to approve that precise list. A general migration or cleanup request is not approval. If scope or evidence changes, request approval for the additional named items before editing.
