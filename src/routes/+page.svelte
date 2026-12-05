<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  let intro = true;

  onMount(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      intro = false;
      return;
    }

    const timer = setTimeout(() => (intro = false), 850);
    return () => clearTimeout(timer);
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero" class:intro>
    <div class="mark" aria-hidden="true">
      <span></span>
      <span></span>
    </div>

    <div class="content">
      <h1 class="title-wrap" class:show={!intro} aria-label="Lucas Birkert">
        <svg viewBox="0 0 1000 150" aria-hidden="true" focusable="false">
          <text x="0" y="120" textLength="1000" lengthAdjust="spacingAndGlyphs">
            LUCAS BIRKERT
          </text>
        </svg>
      </h1>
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

  <section class="gallery">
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
    width: min(980px, 92%);
    margin: 0 auto;
  }

  #top {
    display: block;
  }

  .hero {
    position: relative;
    min-height: clamp(280px, 36vw, 420px);
    display: flex;
    align-items: flex-end;
    padding: clamp(60px, 10vw, 120px) 0 clamp(40px, 6vw, 70px);
  }

  .mark {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 10px;
    background: var(--paper);
    z-index: 2;
    transition: opacity 0.3s ease 0.25s;
  }

  .mark span {
    display: block;
    width: clamp(90px, 18vw, 170px);
    height: clamp(50px, 10vw, 92px);
    background: var(--ink);
    transition: transform 0.75s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.45s ease;
  }

  .hero.intro .mark span:first-child {
    transform: translateY(-8px);
  }

  .hero.intro .mark span:last-child {
    transform: translateY(8px);
  }

  .hero:not(.intro) .mark {
    opacity: 0;
    pointer-events: none;
  }

  .hero:not(.intro) .mark span:first-child {
    transform: translate(-40%, -35%) scaleX(6);
    opacity: 0;
  }

  .hero:not(.intro) .mark span:last-child {
    transform: translate(40%, 35%) scaleX(6);
    opacity: 0;
  }

  .content {
    width: 100%;
    opacity: 0;
    transition: opacity 0.45s ease 0.2s;
  }

  .hero:not(.intro) .content {
    opacity: 1;
  }

  .title-wrap {
    display: block;
    margin: 0;
    clip-path: inset(0 100% 0 0);
    transition: clip-path 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s;
  }

  .title-wrap.show {
    clip-path: inset(0 0 0 0);
  }

  .title-wrap svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .title-wrap text {
    font-family: var(--mono);
    font-size: 142px;
    font-weight: 700;
    letter-spacing: -0.05em;
    fill: var(--ink);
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
    .mark,
    .mark span,
    .content,
    .title-wrap {
      transition: none;
    }
  }
</style>
