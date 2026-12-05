---
title: "Scrumly"
date: 2025-10-21
category: "Web app"
summary: "A small self hosted SCRUM tool for teams without a GitHub account."
---

Scrumly is a self hostable SCRUM board for small teams. It exists for people who work together but do not want to create accounts on a large service, or who just need one shared password for a private instance.

The stack is SvelteKit, TypeScript, SQLite and Prisma. There is a Docker path and a manual one: clone the repo, install dependencies, copy `default.env` to `.env`, run `npx prisma db push`, build, and start it with `run.sh`. A systemd unit is documented for long running installs.

It is deliberately narrow. Single password authentication, a board, and no dependency on a third party. If your team already lives in GitHub issues, use GitHub instead.

## Links

- [Source](https://github.com/lbirkert/scrumly)
