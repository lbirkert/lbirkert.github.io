---
title: "Scrumly"
date: 2025-10-21
category: "Web app"
summary: "A small self hostable SCRUM board for teams without a GitHub account."
---

Some teams work together without living in GitHub. Scrumly is a self hostable SCRUM board with one shared password, small enough to start using in an afternoon.

## March 2023: spec first, then database

Let's start on 2 March with markdown specs for Comment, Login, Member, Project, Role, Team and Issue. They still carry the old name `KOTW teams`. The same day Prisma is initialized, the login field gets a unique constraint, login works and an issues page exists. The create-svelte demo pages go away immediately.

## March 2023: collaboration layers

Next step is making the board useful for a team. Between 15 and 25 March comments arrive, then reopen and close work without JavaScript. A scrum board, a markdown renderer, member invites, avatars, a random generator and a loading indicator follow. The commit log shows a clear pattern: remove the need to send an email for every small update.

## April and May 2023: the model rewrite

In April the team models are refactored and a new task and scrum system goes in. Composite keys keep tasks tied to their project.

```prisma
model Scrum {
  id      String
  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  task    Task?   @relation(fields: [taskId, projectId], references: [id, projectId], onDelete: Cascade)
  content String?
  column  Int

  projectId String
  taskId    String?

  @@id([id, projectId])
}
```

Every task change writes a system comment. That gives the board a simple audit trail without a separate log viewer.

```ts
export async function system(
	projectId: string,
	taskId: string,
	action: SystemAction,
	authorId?: string
) {
	return await prisma.comment.create({
		data: {
			id: secret(5),
			authorId: authorId!,
			taskId: taskId,
			projectId: projectId,
			system: true,
			content: action
		}
	});
}
```

Task import and a converter for the old scrumblr format follow, then snapshots. The fixes in this stretch are practical: a 500 on SSR code, an assignment bug, and a done state changing without a real change. This shows what happens when a data model grows faster than its UI.

## Summer 2023 to 2025: polish and rename

An experimental light theme arrives, then white mode fixes, a member page, mobile padding, a removed tab bar and a fullscreen scrum view. In 2024 the project becomes Scrumly. The package name changes from `kotw-teams` to `scrumly`, the old page title goes away and logos arrive. By October 2025 more logging and an updated README follow.

## Links

- [Source](https://github.com/lbirkert/scrumly)
