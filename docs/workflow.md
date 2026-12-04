# Workflow

## The loop for each task
1. **Pick a task** from `docs/tasks/` (or its GitHub issue). Read the acceptance criteria.
2. **Plan first.** Write a 3-5 line plan in the issue before coding: files you'll touch, the main types, how you'll test it. This is the part interviewers ask about.
3. **Branch:** `git switch -c 03-runbook-search`.
4. **Build.** Use Claude Code however you like, but decide the design yourself. A good split:
   - You write: types/interfaces, the core logic of the task, and at least one test by hand.
   - Agent helps with: boilerplate, more test cases, refactors you've decided on, explaining errors.
5. **Self-review the diff** with the PR template checklist before asking for review.
6. **Open a PR** that links the issue (`Closes #3`). Fill in the template.
7. **Review.** Ask for a review in the project thread with the PR link. Review comments use these labels:
   - `blocking:` must change before merge
   - `suggestion:` worth doing, your call
   - `question:` explain your reasoning (in a reply, not just a code change)
   - `nit:` style, optional
8. **Respond to every comment**, push fixes, then merge (squash) once CI is green and blocking comments are resolved.

## Branch protection (set up once)
Settings → Branches → add a rule for `main`: require a pull request before merging, and require status checks to pass (add the CI check after task 01 creates it).

## Commit messages
Imperative, short subject: `Add keyword runbook search`. Body explains why if it's not obvious.
