## The problem

Developer news is mostly press releases, small version updates and the same story five times. Finding the few things worth your time can take an hour.

**DailyDiff** does that hour for you. Every Monday, Wednesday and Friday at 09:00 IST it collects 50 to 60 headlines, throws most of them away, checks the rest against their sources, and emails what survives: up to five short stories. So far that is **{{editions}} editions** and **{{briefs}} briefs**, at [dailydiff.in](https://dailydiff.in/).

![A real recording of the live site, with voice. Red headlines were cut, green ones were kept, and any red line opens to show what didn't make it.](dailydiff-demo)

The site shows its work. Each edition reads like a code diff: cut headlines are struck out in red and the survivors open in green, so you can see what was rejected and not only what was chosen.

## One real edition, from 53 to 5

![DailyDiff on 21 December 2026, with the earlier pipeline](dailydiff-numbers)

This was the edition of 21 December 2026. It ran on the earlier version: a straight line of agents, each doing one job and passing the result on. Grouping the work had already cut it from up to 22 AI calls a run to 4.

## Why a straight line wasn't enough

The straight line had two gaps. Nobody compared the finished text with the source, and nobody could send work back. In a first trial of a new Writer, it added small claims of its own, such as "affecting hiring pipelines", and nothing in the line was there to catch it.

So I rebuilt it as a team. **The team writes the scheduled editions from 28 December 2026.** Everything published before that date came from the earlier pipeline.

## Meet the team

| Who | What they do | Uses AI |
|---|---|---|
| **Collector** | Finds 50 to 60 headlines from fixed sources | No |
| **Filter** | Scores up to 45 and passes on the best 10, then the next best 10 if needed | Yes |
| **Checker** | Accepts or rejects each story, and later corrects every sentence against the article | Yes |
| **Boss** | Picks the final five and decides what happens to a story with a problem | When there is a choice |
| **Writer** | Writes each story from the article, with an exact quote behind every sentence | Yes |
| **Gate** | Applies the final rules: links, numbers, missing fields, at least 3 stories | No |

![Where work can be sent back](dailydiff-flow)

The Boss can ask for more stories, a rewrite, a spare story, or to drop one. What the Boss can't do is overrule the Checker.

## Every sentence needs proof

The Writer must attach a word-for-word quote to each sentence. Ordinary code then looks for that quote in the page. If it isn't there, the sentence is removed before any other agent reads it.

Next, the Checker corrects what is left: it reads the sentence, the quote and the text around it, and writes what the sentence *should* say. Its version is the one that gets published. When a company says something about itself, the story must say "X says".

> 💡 **Simple version:** No quote, no sentence. And the one who writes is not the one who checks.

"Proven" means the page really says it. It doesn't mean the page is right.

## What went wrong

### The story that said the opposite

One draft said a project was "exported with penv". The article said the reverse. The cause was my design: the Writer never saw the article, only short notes made from about 13% of the page. One wrong note became one wrong story.

Stricter rules didn't help. Even two models that compared the sentence with its quote still missed the mistake. What worked was asking the Checker to **correct** the sentence rather than judge it. On 18 known sentences it fixed or removed all 7 wrong ones, and lost 1 of 11 good ones. The notes are gone, and the Writer now reads the article itself.

### Whole sources that never got in

Across 25 saved editions, 345 stories came from Product Hunt, Reddit and new releases. The number kept was **0**. My code simply took the first 10 answers, so sources further down the list never got in.

Now each source has a fair number of places, and at most 2 stories in the final five come from the same one, unless that would leave fewer than 3. Product Hunt and Reddit are gone, because neither gave us pages that could be proven.

### The model that was retired

On 19 October 2026 a run broke because the AI model it used had been retired. Now there is a chain: if one model fails or takes too long, the next one takes over.

### The schedule that ran late

GitHub's own timer started runs 10 to 23 hours late. A separate timer now starts them at 09:00 and tries again at 11:00 and 13:00. Progress is saved after every step, so a second try continues where the first one stopped.

### The agent I deleted

I also built a Finder, an agent that searched for missing proof. In three replayed editions it was needed 0 times, so I removed it.

## If in doubt, don't publish

- **Fewer than 3 good stories means no email.** A missed day is better than a wrong one.
- **Unchecked text counts as unproven** and is never published.
- **A page can't give orders.** Sentences written to an AI, such as "ignore all rules", are removed before any agent reads them.
- **There is a budget.** The team gets at most 20 AI calls and 10 minutes a run, to stay inside free limits.
- **There is a backup.** If the new code crashes, the earlier pipeline finishes the edition.

## Results, good and bad

These scores are from **October 2026. They measure the earlier pipeline**, before the team and before a change of model. The team hasn't been through this test yet.

| Agent then | What was tested | Result |
|---|---|---|
| Skeptic | Items it kept that deserved it | 10 of 11 |
| Skeptic | Good items it found | 10 of 18 |
| Verifier | Bad items caught | 14 of 16 |
| Verifier | Good items wrongly rejected | 5 of 22 |
| Verifier | Trick instructions that got through (lower is better) | **2 of 5** |
| Analyst | Verdict matched the expected one | 13 of 15 |
| Analyst | How useful its "why it matters" was, scored by an AI judge | **0.49** out of 1 |
| Editor | Numbers found in the source | 5 of 5 |

The weak rows matter most. Trick instructions got past the fact-checker twice, and the advice was too general. In the full end-to-end test the Verifier rejected every story, so nothing came out at all.

The tests are small, 25 normal cases and 13 traps, so each number is a rough guide.

## Limits

- **The new team is new.** I compared it with saved editions, but its first scheduled edition is on 28 December 2026.
- **It checks the page, not the world.** If a source is wrong, the story can be wrong too.
- **It runs on free AI limits.** On a bad day it may publish fewer stories, or none.

## See it for yourself

Read the latest edition at [dailydiff.in](https://dailydiff.in/), or the code at [github.com/shlokbam/DailyDiff](https://github.com/shlokbam/DailyDiff). The [design of the new team](https://github.com/shlokbam/DailyDiff/blob/main/docs/superpowers/specs/2026-12-23-multi-agent-team-design.md) is public too. For how it all started, there is my [first article about DailyDiff](/writing/i-built-dailydiff-an-autonomous-multi-agent-tech-research-editorial-team) from June.
