<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";
  let typed = 0;
  let phase: "waiting" | "typing" | "highlight" = "waiting";

  $: done = phase === "highlight";

  onMount(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typed = word.length;
      phase = "highlight";
      return;
    }

    let timer: ReturnType<typeof setTimeout>;

    const type = () => {
      typed += 1;

      if (typed < word.length) {
        timer = setTimeout(type, 45 + Math.random() * 110);
      } else {
        timer = setTimeout(() => (phase = "highlight"), 420);
      }
    };

    timer = setTimeout(type, 550);
    return () => clearTimeout(timer);
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero" class:done>
    <h1 class="title" class:highlight={done} aria-label="Lucas Birkert">
      {word.slice(0, typed)}
    </h1>

    <div class="extras">
      <p class="tagline">Design Good Software Solutions</p>
      <div class="socials">
        <a href="https://github.com/lbirkert">github</a>
        <a href="https://discord.gg/Cq2UpzeTnm">discord</a>
        <a href="mailto:lucasbirkert@gmail.com">email</a>
      </div>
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

  <section id="projects" class="gallery">
    <ProjectGallery level={2} />
  </section>

  <section id="contact" class="contact">
    <div class="section-head">
      <h2>contact</h2>
    </div>
    <p><a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a></p>
    <p><a href="https://github.com/lbirkert">github.com/lbirkert</a></p>
  </section>
</main>

<style>
  main {
    width: min(900px, 92%);
    margin: 0 auto;
  }

  #top {
    display: block;
  }

  .hero {
    --content: min(900px, 92vw);
    position: relative;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    min-height: clamp(280px, 36vw, 420px);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: clamp(60px, 10vw, 120px) calc((100vw - var(--content)) / 2)
      clamp(40px, 6vw, 70px);
    background: #fff66c;
  }

  .title {
    position: relative;
    isolation: isolate;
    display: block;
    width: 100%;
    margin: 0;
    color: var(--ink);
    font-family: var(--mono);
    font-size: clamp(52px, 10vw, 128px);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.06em;
    white-space: nowrap;
  }

  .title::after {
    content: "";
    display: inline-block;
    width: 3px;
    height: 0.95em;
    margin-left: 0.06em;
    vertical-align: -0.12em;
    background: var(--ink);
    animation: blink 0.8s steps(1, end) infinite;
  }

  .title.highlight {
    color: var(--ink);
    isolation: auto;
  }

  .title.highlight::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    width: 38.5%;
    height: 100%;
    background: #fff66c;
    mix-blend-mode: difference;
    pointer-events: none;
  }

  .title.highlight::after {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    margin-left: 0;
    background: #fff66c;
  }

  @keyframes blink {
    50% {
      opacity: 0;
    }
  }

  .extras {
    opacity: 0;
    transition: opacity 0.4s ease;
  }

  .done .extras {
    opacity: 1;
  }

  .tagline {
    font-size: 14px;
    margin: 12px 0 18px;
  }

  .socials {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 13px;
  }

  .about,
  .gallery,
  .contact {
    padding: 54px 0 60px;
  }

  .contact {
    padding-bottom: 90px;
  }

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: var(--line) solid var(--ink);
    padding-bottom: 6px;
    margin-bottom: 18px;
  }

  .section-head h2 {
    font-size: 26px;
  }

  .contact p {
    font-size: 14px;
    margin-bottom: 6px;
  }

  @media (prefers-reduced-motion) {
    .title::after {
      animation: none;
    }

    .extras {
      transition: none;
    }
  }
</style>
