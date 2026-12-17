---
name: github-issues
description: Write or rewrite GitHub issues that are short, scannable and visual, using GitHub's own formatting (tables, task lists, callouts, folds, the right Mermaid type) and, when an issue needs more context, an HTML issue artifact, such as an animated walkthrough of how data moves, attached with `gh issue artifact`. Use this whenever the user asks to open, draft, write, file, tidy up, restructure or "make nicer" a GitHub issue, proposal, RFC, bug report, feature request, meeting or community-call issue, or asks to attach a screenshot, explainer page or document to an issue, even if they don't say "skill" or "format". Not for PR bodies (use the PR skill) or for comments on an existing thread.
---

# Writing GitHub issues

Readers skim issues on a phone between meetings, and many aren't developers: product managers, writers, tech leads, people new to the project. A good issue gets its point across to all of them in ten seconds, and the technical detail is there for whoever does the work. Everything below follows from that.

## Build it up in layers

Go from simple to detailed, so readers can stop as soon as they have what they need:

1. **The simple version** (What and Why): what happens and who it affects, in everyday words.
2. **How it fits together**: the main parts, what each one does, and what passes between them. Usually one diagram and two or three sentences.
3. **Technical details**: only what someone needs to do the work, such as file paths, function names, code and limits.
4. **Words used here**: a short glossary at the bottom, to look things up in.

Explain a term in a few words where it first appears, even if it's in the glossary too. Nobody should have to scroll away to understand a sentence. If the source doesn't say what a term means and you aren't sure, ask instead of guessing.

Use only the layers the issue needs:

| Size | Layers |
|---|---|
| Small: one bug or task | The simple version, plus a few lines of technical details if there are any. Explain terms as you go, with no glossary. A still diagram is enough, so no animated page unless the user asks for one. |
| Medium: several parts involved | Add "How it fits together". Add a glossary only if there are about four or more project terms. |
| Large: an epic, PRD or proposal | All four. List the separate pieces of work as proposed sub-issues, each with a one-line result, and leave their detail for the sub-issues. |

## Workflow

1. **Get the facts.** If you're editing an issue, read it first (`gh issue view <n> --json title,body,labels`) and save a copy of the body to the scratchpad, so the user can roll back.
2. **Draft the body** with the layout below. Write it to a file and use `--body-file`, because shell quoting mangles Markdown.
3. **Choose the visual** (see "Visuals"). If the issue needs an animated page, make the HTML file along with the draft so the user can look at it. Attaching it is public, so only do that once they've agreed.
4. **Post it** with `gh issue create --body-file` or `gh issue edit <n> --body-file`. Creating or editing an issue is public, so make sure the user asked for it. Drafting doesn't need permission.
5. **Report back** in a few lines: the link and a small before/after table of what changed.

## Layout

```markdown
## What
One or two sentences. What changes, for whom.

(Optional table, if there are two or more things to compare.)

## Why
- 2–5 bullets. Each a concrete problem, not a feeling.

## How it fits together    ← medium and large issues
A diagram, and two or three sentences on what each part does.

## Proposed changes        ← or "Steps to reproduce" / "Done when" for bugs and tasks
- [ ] One checkable item per line

## Done when
- [ ] The result someone can check, not the work itself

> [!IMPORTANT]
> **Open questions: please reply below**
> - …

## Technical details       ← if there are any
File paths, function names, code, limits.

<details><summary>Words used here</summary>   ← large issues

| Word | Meaning |
|---|---|
| … | … |

</details>

Related: #123
```

If readers have to make a decision, put the `[!IMPORTANT]` callout straight after **What**.

Adapt the headings to the kind of issue. A bug report needs "Steps to reproduce / Expected / Actual", not "Why". Keep **What** first whatever the type.

## GitHub formatting: pick by purpose

| Purpose | Use |
|---|---|
| Comparing two or more options or things | A table |
| Work to be done | A task list (`- [ ]`) |
| Something readers must act on (open questions, decisions) | `> [!IMPORTANT]` |
| Background or constraints that stay the same | `> [!NOTE]` |
| Risk or breaking change | `> [!WARNING]` |
| Long logs, specs, background | `<details><summary>Short label</summary> … </details>` |
| Pointing at code | A permalink with a commit SHA and line range (`blob/<sha>/path#L10-L20`). GitHub shows the snippet inline. |
| Big work with separate parts | Sub-issues instead of one long checklist |

See `references/github-markdown.md` for exact syntax and less common features.

## Visuals

Show how things work instead of describing it. Pick the simplest one that does the job:

| The issue is about | Use |
|---|---|
| One thing, with nothing interacting | No visual, or a screenshot if the user has one |
| Comparing options, or before and after | A table |
| Two or more parts passing something between them, or steps where order matters | A Mermaid diagram in the body |
| Behaviour that's hard to picture from a still diagram: data going to the wrong place, timing, races, several steps across several parts | A Mermaid diagram in the body **and** an animated page |

Label diagrams in everyday words ("Agent tells every app"), not function names, so anyone can follow them. A diagram that repeats a table is clutter.

Pick the type that fits the content:

| Content | Mermaid type |
|---|---|
| Schedule, phases, a trial run | `timeline` (no dates needed) or `gantt` (real dates only) |
| Who calls whom, and in what order | `sequenceDiagram` |
| Lifecycle or status changes | `stateDiagram-v2` |
| Branching decisions | `flowchart`, as a last resort |

Don't make up dates for a `gantt`. If the start date is still open, use `timeline`.

## Adding more context: issue artifacts

GitHub issues can have **artifacts** (public preview, `gh` 2.103+): documents, HTML pages and links that sit in their own section on the issue, with version history.

| Need | Command |
|---|---|
| Animated walkthrough, visual explainer, comparison, mock-up | `gh issue artifact create <n> page.html` |
| A long spec, research notes or plan | `gh issue artifact create <n> notes.md` (add `--type plan` for a plan) |
| A screenshot or GIF | `gh issue artifact create <n> notes.md --attach shot.png#alt text` (images go inside a Markdown artifact) |
| A link to a Slack thread, prototype or doc | `gh issue artifact create <n> https://… --name 'Label'` |
| Update an artifact (creates a new version) | `gh issue artifact edit <n> <artifact-no> --body-file page.html` |
| Roll back | `gh issue artifact edit <n> <artifact-no> --restore-version <v>` |

Pick a template:

| The page needs to show | Start from |
|---|---|
| Data or messages moving between parts, or a process going wrong | `assets/animated-flow-template.html` |
| Options side by side, key numbers, a timeline | `assets/explainer-template.html` |

Write the page for someone who doesn't code, in the same order as the issue: the simple version, the moving picture, then the glossary. Leave the technical details in the issue. Each step says what happens in one or two plain sentences, and the moving label shows what's being sent. Show the step where it goes wrong, then what should happen instead. Skip the page for small tasks and anything the body already makes clear.

Rules for HTML artifacts, and why:
- **Keep the issue body complete on its own.** HTML opens as source first and readers must choose Preview, which shows a warning. Many won't click, and readers who aren't signed in to GitHub get only raw code with no Preview button. So essentials never live only in the artifact.
- **Make it self-contained.** Inline the CSS and images, and don't use CDNs or remote fonts. The preview is sandboxed, and external requests may be blocked or look suspicious.
- **Write `@\media` and `@\keyframes`, with a backslash.** GitHub shows the page's source and turns `@media` and `@keyframes` into @-mentions of real GitHub accounts. The backslash stops that, and browsers read it the same way.
- **Animate with CSS, not JavaScript.** Scripts may not run in the sandbox. Keep the page readable when nothing moves, because some readers turn motion off.
- The templates already follow these rules, and work in light and dark mode. Replace all of their example text.
- Mention the artifact in the body with one line, such as "📎 Visual overview attached as an artifact."

## Writing style

- Plain language and short sentences. No filler such as "This issue aims to…".
- Use concrete numbers where you have them ("about 8 agenda items in 45 minutes").
- Don't invent facts, dates, owners or numbers to fill a template. Put real unknowns under open questions.
- Always include the open questions. Look for decisions the source leaves to the team, such as who it's for, what's in scope, and what must keep working. Ask them as questions, don't answer them. Write them in everyday words, because they sit near the top where everyone reads: "Should other apps still hear when an app changes channel?", not a function or constant name. Put any code names under Technical details. On proposals and research tasks they matter as much as the task list, because they're what people reply to.
- Don't @-mention anyone unless the user names them. Mentions notify real people.
