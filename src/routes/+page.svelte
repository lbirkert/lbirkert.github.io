<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  let done = false;

  onMount(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done = true;
      return;
    }

    const timer = setTimeout(() => (done = true), 60);
    return () => clearTimeout(timer);
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero" class:done>
    <h1 class="title-stage" aria-label="Lucas Birkert">
      <span class="slot a">
        <span class="mask">
          <span class="logo-rect" aria-hidden="true"></span>
          <svg viewBox="0 0 444 150" aria-hidden="true" focusable="false">
            <text x="-14" y="120" textLength="444" lengthAdjust="spacingAndGlyphs">
              LUCAS
            </text>
          </svg>
        </span>
      </span>
      <span class="slot b">
        <span class="mask">
          <span class="logo-rect" aria-hidden="true"></span>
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
    background: #fff8dc;
  }

  .title-stage {
    display: flex;
    gap: 2%;
    width: 100%;
    margin: 0;
    padding-left: 0;
  }

  .slot {
    display: block;
    position: relative;
    transition: width 0.85s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .slot.a {
    width: 28px;
  }

  .slot.b {
    width: 62px;
    transition-delay: 0.18s;
  }

  .hero.done .slot.a {
    width: 43%;
  }

  .hero.done .slot.b {
    width: 55%;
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

  .logo-rect {
    position: absolute;
    left: 0;
    top: 0;
    display: block;
    height: 100%;
    background: var(--ink);
    transition: opacity 0.35s ease;
  }

  .slot.a .logo-rect {
    width: 28px;
  }

  .slot.b .logo-rect {
    width: 62px;
  }

  .hero.done .logo-rect {
    opacity: 0;
  }

  .extras {
    opacity: 0;
    transition: opacity 0.4s ease 0.7s;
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
    .title-stage,
    .slot,
    .logo-rect,
    .extras {
      transition: none;
    }
  }
</style>
