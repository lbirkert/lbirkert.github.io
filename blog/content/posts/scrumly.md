---
title: "Scrumly"
date: 2025-10-21
category: "Web app"
summary: "A small self hostable SCRUM board for teams without a GitHub account."
---

I build Scrumly for people who work together but do not want accounts on a large service. It is a self hostable SCRUM board with one shared password.

The stack is SvelteKit, TypeScript, SQLite and Prisma. For a manual install I clone the repo, install dependencies, copy `default.env` to `.env`, run `npx prisma db push`, build and start it with `run.sh`. A systemd unit is in the README for long running installs, and there is a Docker path as well.

The scope is narrow on purpose. One password, a board and no third party dependency. If the team already lives in GitHub issues, I use GitHub instead.

## Links

- [Source](https://github.com/lbirkert/scrumly)
