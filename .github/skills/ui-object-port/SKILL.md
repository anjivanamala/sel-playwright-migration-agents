---
name: ui-object-port
description: Use when converting assigned Selenium PageObjects and UI interactions into Playwright pages/components.
---

# UI object port skill

1. Inspect existing target pages and components before porting.
2. Replace WebElement/PageFactory state with Playwright locators that resolve at action time.
3. Use composition: one focused component responsibility and page-level business operations.
4. Prefer role, label, text, placeholder, stable app-owned test attributes, then scoped CSS.
5. Avoid generated IDs, positional selectors, and XPath unless a documented app constraint requires them.
6. Map Actions, Select, frames, windows, dialogs, uploads/downloads, and JavaScript only as needed to preserve behavior.
7. Prefer auto-wait and web-first assertions. Do not port sleeps, WebDriverWait polling, or network-idle waits.
8. Flag selectors needing live confirmation instead of guessing.

Keep locators out of steps and report locator confidence.
