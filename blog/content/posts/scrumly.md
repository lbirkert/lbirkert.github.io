---
title: "Scrumly"
date: 2023-03-02
category: "Web app"
summary: "A small self hostable SCRUM board for teams without a GitHub account."
---

Some teams work together without living in GitHub. Let's look at Scrumly: a self hostable SCRUM board with one shared password, small enough to start using in an afternoon.

<img class="no-border" src="/blog/images/scrumly.webp" alt="Scrumly board with story, todo and doing columns" />

## Data first

First, we have to look at the data. Markdown specs come first for Comment, Login, Member, Project, Role, Team and Issue. Prisma follows, the login field gets a unique constraint and the login and issue routes arrive. The template demo pages go away so the app has only one purpose.

## Collaboration layers

To continue we have to look at collaboration. The board becomes useful for a team when comments arrive and reopen and close work without JavaScript. A scrum board, a markdown renderer, member invites, avatars, a random generator and a loading indicator follow. The goal is to remove the need to send an email for every small update.

## Rewriting the model when it strains

The task model is next. You may think the first pass holds, but actually composite keys are needed to keep tasks tied to their project.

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

Task import and a converter for the old format follow, then snapshots. Practical fixes arrive along the way: a 500 on SSR code, an assignment bug, and a done state changing without a real change. This shows what happens when a data model grows faster than its UI.

## Polishing and renaming

Finally, an experimental light theme arrives with white mode fixes, a member page, mobile padding, a removed tab bar and a fullscreen scrum view. When the old project name no longer fits, the package gets renamed, the old page title goes away and logos arrive. Logging and a fresh README finish the maintenance pass.

## Links

- [Demo project](https://scrumly.lbirkert.com/snapshots/view?4dhfxEKHZLDWRePF1HKC0betLyso2382)
- [Source](https://github.com/lbirkert/scrumly)
