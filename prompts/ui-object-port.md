# UI Implementation — behavior-first pages and components

Use this prompt with the @ui-object-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the UI Object agent. Follow your profile and linked skill.

Implement [UI BEHAVIORS/PAGES] under packet [PACKET] from approved target design [DESIGN], source evidence [SOURCE], and target conventions [CONVENTIONS].

Use Java/Selenium classes to discover behavior and constraints, not as a class-by-class blueprint. Build focused Playwright pages/components from user-visible operations. Use action-time locators, accessible/user-facing locators, auto-wait, and web-first assertions. Preserve behavior, not Java names or inheritance.

Do not guess selectors or introduce locators/browser actions into BDD steps. If the approved design misses a behavior or selector needs live evidence, stop and report the gap. Access a live app or run checks only with explicit authorization: [AUTHORIZATION].

Return behavior-to-target mapping, component contracts, locator confidence, changed files, deviations/risks, and authorized results.
