<script lang="ts">
  import Project from "$lib/Project.svelte";
  import { projects } from "$lib/projects";

  $: featured = projects.filter((project) => project.featured);
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <section class="terminal">
    <div class="bar"><span>lucas@portfolio:~</span><span>bash</span></div>
    <div class="screen">
      <p class="command"><span>$</span> whoami</p>
      <h1>Lucas Birkert</h1>
      <p class="command"><span>$</span> cat about.txt</p>
      <p>Software for the web and microcontrollers. Write-ups on the blog.</p>
      <p class="command"><span>$</span> ls</p>
      <div class="links">
        <a class="button" href="#work">work</a>
        <a class="button" href="/projects">projects</a>
        <a class="button" href="/blog/">blog</a>
      </div>
    </div>
  </section>

  <section id="work">
    <div class="section-head">
      <h2>work</h2>
      <span>09 entries</span>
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

  .terminal {
    border: var(--line) solid var(--ink);
    margin: clamp(40px, 8vw, 90px) 0;
  }

  .bar {
    display: flex;
    justify-content: space-between;
    background: var(--ink);
    color: var(--paper);
    padding: 6px 12px;
    font-size: 12px;
    text-transform: lowercase;
  }

  .screen {
    padding: 26px 28px 32px;
  }

  .command {
    font-weight: 700;
    font-size: 13px;
    margin-bottom: 8px;
  }

  .command span {
    margin-right: 6px;
  }

  h1 {
    font-size: clamp(42px, 9vw, 88px);
    letter-spacing: -0.06em;
    margin-bottom: 26px;
  }

  .screen > p:not(.command) {
    max-width: 54ch;
    margin-bottom: 26px;
  }

  .links {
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

  @media (max-width: 560px) {
    .screen {
      padding: 18px;
    }
  }
</style>
