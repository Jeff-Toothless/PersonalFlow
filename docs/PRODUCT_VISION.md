# PersonalFlow Product Vision

PersonalFlow is a personal planning and study companion that helps a user turn responsibilities into a realistic, adaptable plan. The Day 1 product deliberately starts with reliable local task management, a daily dashboard, and a due-date calendar.

## Planned product areas

- **Planning:** v0.2 combines actionable tasks and scheduled events in a Planner. Events have required start and end times and may span several calendar days. A read-only Tomorrow page summarizes the next day from existing Planner and Study records. Future work includes weekly planning, recurring events, adaptive rescheduling, and an explicit user-controlled planning profile.
- **Study:** Day 2 introduces local learning records and a transparent rule-based review plan. Future versions can adapt scheduling based on progress and workload.
- **Integrations:** Day 3 introduces manual structured email-analysis imports behind a separate module. Outlook Calendar and real email connectivity remain future work.

## Future email intelligence

The email module should remain separate from task management and scheduling. It should support summaries, relevance, requirements, action items, key dates, important links, priority classification, and suggested tasks or calendar events.

Consequential actions must require user confirmation. Any task or event created from an email must retain traceability to the source message so the user can verify why it exists. Extraction, confirmation, task creation, and scheduling should be distinct steps, making the system easier to test, audit, and replace as integrations evolve.

The current Inbox accepts user-supplied structured JSON only. It stores source IDs, action IDs, and optional source references so accepted suggestions can be traced and cannot silently create duplicate tasks. Missing fields remain explicitly unknown, and no real mailbox or AI provider is connected.

## Guiding principles

Build in small, feedback-led increments. Prefer clear module boundaries and replaceable services over premature infrastructure. AI should provide transparent assistance—not hidden automation—and the user remains the final decision-maker.

Task and event descriptions are stored as plain multiline text, so future search can index hashtags without changing today's records. Categories are user-defined, while familiar category names remain suggestions. Optional people and location fields are supported as simple text. No recurring events, notification engine, or separate daily-plan database exists yet.

## Current review rules

The Day 2 review schedule is provisional and deterministic—not AI-generated. Low confidence uses day offsets 1, 2, 4, and 7; medium uses 1, 3, 7, and 14; high uses 3, 7, 14, and 30. The four default durations are 10, 20, 20, and 15 minutes. These settings live in one configurable module so they can be tested and revised independently of the interface.
