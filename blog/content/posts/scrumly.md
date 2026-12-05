---
title: "Scrumly"
date: 2025-10-21
category: "Web app"
summary: "A small self hostable SCRUM board for teams without a GitHub account."
---

Some teams work together without living in GitHub. Scrumly is a self hostable SCRUM board with one shared password, small enough to start using in an afternoon.

## Defining the data first

Begin with markdown specs for Comment, Login, Member, Project, Role, Team and Issue. Then initialize Prisma, give the login field a unique constraint and build the login and issue routes. Delete the template demo pages so the app has only one purpose.

## Adding collaboration layers

Next step is making the board useful for a team. Add comments, then make reopen and close work without JavaScript. A scrum board, a markdown renderer, member invites, avatars, a random generator and a loading indicator follow. The goal is to remove the need to send an email for every small update.

## Rewriting the model when it strains

Let's now focus on the task model. Composite keys keep tasks tied to their project.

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

Task import and a converter for the old format follow, then snapshots. Expect practical fixes along the way: a 500 on SSR code, an assignment bug, and a done state changing without a real change. This shows what happens when a data model grows faster than its UI.

## Polishing and renaming

Add an experimental light theme, white mode fixes, a member page, mobile padding, a removed tab bar and a fullscreen scrum view. When the old project name no longer fits, rename the package, remove the old page title and add logos. Logging and a fresh README finish the maintenance pass.

## Links

- [Source](https://github.com/lbirkert/scrumly)
