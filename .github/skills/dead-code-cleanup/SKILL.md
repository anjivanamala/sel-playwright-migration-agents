---
name: dead-code-cleanup
description: Use to propose and remove confirmed obsolete code only after approval of the exact deletion list.
---

# Approval-gated dead-code cleanup skill

## Propose phase

- Start from inventory evidence and an exact cleanup packet.
- Check references, step bindings, tags, build/config/CI entry points, and active module status.
- List exact files/symbols and necessary reference removals; include evidence, risk, and confidence.
- Make no changes. Wait for explicit approval of that exact list.

## Approved removal phase

- Recheck each approved candidate before deleting.
- Remove only approved files/symbols and specifically listed obsolete references.
- Stop if a dependency is still live, evidence is ambiguous, or scope must expand; seek new approval.
- Preserve live Selenium modules and do not run commands.

Report removed and skipped items separately. Do not claim validation.
