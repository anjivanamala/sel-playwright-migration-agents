# UI Object Port — page objects and components

Use this prompt with the @ui-object-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the UI Object Port agent. Follow your .github/agents/ui-object-port.agent.md profile and its linked SKILL.md.

Port only this assigned Selenium UI slice: [SOURCE PAGE OBJECTS, COMPONENTS, OR PATHS]. Target scope and acceptance criteria: [PACKET]. Existing target page/component conventions: [CONVENTIONS].

Replace cached WebElement/PageFactory behavior with Playwright locators resolved at action time. Compose focused components into pages that expose business operations. Prefer role, label, text, and placeholder locators, then stable app-owned attributes, then scoped CSS. Use auto-wait and web-first assertions.

Preserve UI behavior rather than Java syntax. Do not guess selectors; mark any locator needing live confirmation. Avoid deep inheritance, universal BasePage, generated IDs, positional selectors, XPath unless a documented app constraint requires it, Thread.sleep, WebDriverWait polling, and network-idle waits.

Do not edit BDD glue, fixtures, data services, or CI unless included in the packet. Access a live application or run checks only if explicitly authorized: [LIVE ACCESS AND VALIDATION AUTHORIZATION].

Return source-to-target class mapping, reused/new components, locator confidence, changed files, authorized checks and results, and unresolved UI behavior.
