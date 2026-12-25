# Articles on the site, and pages for Mukhauta and DailyDiff

Approved in conversation on 2026-12-25.

**Why:** a recruiter who clicks "Blog" on the résumé should land on shlokbam.in and see the best work first.

## Goals, in order (test after each)
1. **Facts:** new résumé PDF and `/resume` page; CGPA 9.01 becomes 9.11 everywhere, including the assistant and MCP data.
2. **Articles:** the 12 journal articles become `/writing/<slug>` pages, same slugs, in this site's design, with their drawings. "Open the journal" goes.
3. **`/work/mukhauta`:** problem, demo, how it works, what went wrong, results against Presidio, limits.
4. **`/work/dailydiff`:** rewritten for the multi-agent team merged 2026-12-25. Old test scores carry their date.
   The June article stays and links here.
5. **Home and Work:** Mukhauta and DailyDiff first. The LMS stays as a normal project.
6. **Résumé links:** Shlok points both "Blog" links to the new pages and exports the PDF; it is then added to the site.
7. **Journal:** its address only forwards to the matching page here. Site, server and database go last.

## Rules
- All 14 long reads (12 articles, Mukhauta, DailyDiff) share one page format that matches the portfolio's theme.
- Mukhauta scores always say "first run" or "after fixes". Nothing from its private notes file is quoted as such.
- No number appears that the project's own files don't support.
- Every page is prerendered, with its own title, description and sitemap entry.
- The site, assistant and MCP server keep reading one content source.
- Nothing is deleted or put live without asking Shlok first.

## Not included
A redesign, a CMS, comments, or rewriting the old articles.

## Approaches
- **Journal address:** forward (picked: sent résumés keep working) or delete (cleaner, breaks those links).
- **Articles:** stored as files here and prerendered (picked: fast, no server), or fetched from the journal's API
  (keeps the server that is going away).

## Left to the builder
Markdown rendering, file layout, page visuals within the existing design system.
