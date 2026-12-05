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
    <p>Software for the web and microcontrollers. Write-ups on the blog.</p>
    <div class="actions">
      <a class="button" href="#work">work</a>
      <a class="button" href="/projects">projects</a>
      <a class="button" href="/blog/">blog</a>
    </div>
  </header>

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

  p {
    max-width: 54ch;
    font-size: 15px;
    margin-bottom: 26px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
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
