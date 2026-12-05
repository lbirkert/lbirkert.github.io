---
title: "Scrumly"
date: 2025-10-21
category: "Web app"
summary: "A small self hostable SCRUM board for teams without a GitHub account."
---

I want a scrum board for people who work together but do not live in GitHub. Scrumly is self hostable, uses one shared password and keeps the workflow small enough that a team can start using it in an afternoon.

## March 2023: spec first, then database

On 2 March I start with markdown specs for Comment, Login, Member, Project, Role, Team and Issue. They still carry the old name `KOTW teams`. The same day I initialize Prisma, add a unique constraint to the login field, build login and add an issues page. The create-svelte demo pages go away immediately.

## March 2023: collaboration layers

Between 15 and 25 March I add comments, then make reopen and close work without JavaScript. A scrum board, a markdown renderer, member invites, avatars, a random generator and a loading indicator follow. The pattern is clear in the commit log: I keep adding ways for a small team to see what is happening without sending emails.

## April and May 2023: the model rewrite

In April I refactor the team models and introduce a new task and scrum system. Composite keys keep tasks tied to their project.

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

I add task import and a converter for the old scrumblr format, then start on snapshots. The fixes in this stretch are practical: a 500 on SSR code, an assignment bug, and a case where the done state changed without a real change.

## Summer 2023 to 2025: polish and rename

I add an experimental light theme, fix white mode, add a member page, adjust mobile padding, remove the tab bar and make the scrum view fullscreen. In 2024 the project becomes Scrumly. The package name changes from `kotw-teams` to `scrumly`, the old page title goes away and logos arrive. By October 2025 I add more logging and update the README.

## Links

- [Source](https://github.com/lbirkert/scrumly)
