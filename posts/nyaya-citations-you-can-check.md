Most legal chatbots fail in a predictable way: they cite a section that doesn't exist, or one that exists but doesn't say what the model claims. For someone trying to understand their own case, a confident wrong citation is worse than no answer.

Nyaya starts from a different rule: **a citation only reaches the user if the system can point to the retrieved text it came from.**

## How an answer is built

1. A planner reads the question and decides which jurisdiction and area of law it belongs to, such as traffic, property or tax.
2. It routes the question to a specialist agent for that area. Each specialist searches its own corpus of statutes.
3. The specialist drafts an answer in a fixed shape: **Issue, Rule, Application, Counter-argument.**
4. Before anything is shown, every cited section is checked against the passages that were actually retrieved. A citation without a match is removed, and the answer says so.

## The corpus

The current build covers eight pairs of jurisdiction and legal domain, across parts of the US and India: 458 statute sections in total. Every section was downloaded from an official source by tooling in the repo. None were typed in from a model's memory. Keeping each jurisdiction's corpus and retrieval index separate means a new jurisdiction can be added without touching the others.

## What I'm still unsure about

The fixed structure makes answers easy to check, but some questions don't have a counter-argument worth stating. I'm still deciding whether that section should be allowed to be empty or should explain why nothing applies.

*Nyaya is in stealth, so the repo is private. Happy to talk about the architecture.*
