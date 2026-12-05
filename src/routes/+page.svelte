<script lang="ts">
  import Project from "$lib/Project.svelte";
  import { projects } from "$lib/projects";

  $: featured = projects.filter((project) => project.featured);
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <header class="hero">
    <h1>Lucas Birkert</h1>
    <div class="actions">
      <a class="button" href="#about">about</a>
      <a class="button" href="/projects">projects</a>
      <a class="button" href="/blog/">blog</a>
    </div>
  </header>

  <section id="about" class="about">
    <div class="section-head">
      <h2>about</h2>
    </div>
    <p>
      I started teaching myself programming in 2020. Most of my projects are web
      apps or embedded systems, with a few detours into games and low level code.
    </p>
  </section>

  <section id="work">
    <div class="section-head">
      <h2>work</h2>
      <span>{featured.length} entries</span>
    </div>
    <div class="rows">
      {#each featured as project, i}
        <Project
          index={String(i + 1).padStart(2, "0")}
          title={project.title}
          year={project.year}
          category={project.category}
          summary={project.summary}
          href={project.href}
        />
      {/each}
    </div>
    <a class="more" href="/projects">full project gallery</a>
  </section>
</main>

<style>
  main {
    width: min(980px, 92%);
    margin: 0 auto;
  }

  .hero {
    padding: clamp(70px, 12vw, 140px) 0 clamp(50px, 8vw, 90px);
    border-bottom: var(--line) solid var(--ink);
  }

  h1 {
    font-size: clamp(52px, 11vw, 110px);
    letter-spacing: -0.06em;
    margin-bottom: 22px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .about {
    padding: 54px 0 60px;
  }

  .about p {
    max-width: 60ch;
    margin-top: 18px;
    font-size: 15px;
  }

  section#work {
    padding-bottom: 80px;
  }

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: var(--line) solid var(--ink);
    padding-bottom: 6px;
  }

  .section-head h2 {
    font-size: 26px;
  }

  .section-head span {
    font-size: 12px;
  }

  .more {
    display: inline-block;
    margin-top: 24px;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
  }
</style>
