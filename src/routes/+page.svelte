<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";
  let typed = 0;
  let phase: "typing" | "highlight" = "typing";

  $: lucasProgress = Math.min(typed, 5) / 5;
  $: birkertProgress = Math.max(0, Math.min(typed - 6, 7)) / 7;
  $: done = typed === word.length;

  onMount(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typed = word.length;
      phase = "highlight";
      return;
    }

    const interval = setInterval(() => {
      typed += 1;
      if (typed >= word.length) {
        clearInterval(interval);
        setTimeout(() => (phase = "highlight"), 320);
      }
    }, 75);

    return () => clearInterval(interval);
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero" class:done class:highlight={phase === "highlight"}>
    <h1
      class="title-stage"
      aria-label="Lucas Birkert"
      style={`--a-progress: ${lucasProgress}; --b-progress: ${birkertProgress};`}
    >
      <span class="caret" aria-hidden="true"></span>
      <span class="slot a">
        <span class="mask">
          <svg viewBox="0 0 444 150" aria-hidden="true" focusable="false">
            <text x="-14" y="120" textLength="444" lengthAdjust="spacingAndGlyphs">
              LUCAS
            </text>
          </svg>
        </span>
      </span>
      <span class="slot b">
        <span class="mask">
          <svg viewBox="0 0 564 150" aria-hidden="true" focusable="false">
            <text x="-14" y="120" textLength="564" lengthAdjust="spacingAndGlyphs">
              BIRKERT
            </text>
          </svg>
        </span>
      </span>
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

  .title-stage {
    display: flex;
    gap: 2%;
    position: relative;
    width: 100%;
    margin: 0;
  }

  .caret {
    position: absolute;
    left: 0;
    top: 0;
    width: 3px;
    height: 100%;
    background: var(--ink);
    opacity: 0;
  }

  .highlight .caret {
    opacity: 1;
    animation: blink 0.9s steps(1, end) infinite;
  }

  @keyframes blink {
    50% {
      opacity: 0;
    }
  }

  .slot {
    display: block;
    position: relative;
  }

  .slot.a {
    width: calc(43% * var(--a-progress));
  }

  .slot.b {
    width: calc(55% * var(--b-progress));
  }

  .mask {
    position: relative;
    display: block;
    width: 100%;
    height: clamp(95px, 13vw, 150px);
    overflow: hidden;
  }

  .mask svg {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: auto;
    display: block;
  }

  .slot.a .mask svg {
    width: calc(var(--content) * 0.43);
  }

  .slot.b .mask svg {
    width: calc(var(--content) * 0.55);
  }

  .mask text {
    font-family: var(--mono);
    font-size: 142px;
    font-weight: 700;
    letter-spacing: -0.05em;
    fill: var(--ink);
  }

  .highlight .slot.a .mask {
    background: var(--ink);
  }

  .highlight .slot.a text {
    fill: #fff66c;
  }

  .extras {
    opacity: 0;
    transition: opacity 0.4s ease 0.2s;
  }

  .hero.done .extras {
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
    .caret {
      animation: none;
    }

    .extras {
      transition: none;
    }
  }
</style>
