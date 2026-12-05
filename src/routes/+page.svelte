<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  let intro = true;

  onMount(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      intro = false;
      return;
    }

    const timer = setTimeout(() => (intro = false), 60);
    return () => clearTimeout(timer);
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero" class:done={!intro}>
    <img
      class="intro-logo"
      src="/brand/logo/svg/logo_intro.svg"
      alt=""
      aria-hidden="true"
    />

    <h1 class="title-row" aria-label="Lucas Birkert">
      <span class="word lucas">
        <svg viewBox="0 0 420 150" aria-hidden="true" focusable="false">
          <text x="0" y="120" textLength="420" lengthAdjust="spacingAndGlyphs">
            LUCAS
          </text>
        </svg>
      </span>
      <span class="word birkert">
        <svg viewBox="0 0 480 150" aria-hidden="true" focusable="false">
          <text x="0" y="120" textLength="480" lengthAdjust="spacingAndGlyphs">
            BIRKERT
          </text>
        </svg>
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
    position: relative;
    min-height: clamp(280px, 36vw, 420px);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: clamp(60px, 10vw, 120px) 0 clamp(40px, 6vw, 70px);
  }

  .intro-logo {
    position: absolute;
    left: 50%;
    top: 45%;
    width: clamp(110px, 22vw, 190px);
    height: auto;
    transform: translate(-50%, -50%);
    transition: opacity 0.35s ease 0.1s;
  }

  .hero.done .intro-logo {
    opacity: 0;
  }

  .title-row {
    display: flex;
    gap: 2%;
    width: 100%;
    margin: 0;
    overflow: hidden;
  }

  .word {
    display: block;
    width: 0;
    overflow: hidden;
    transition: width 0.85s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .hero.done .word.lucas {
    width: 43%;
  }

  .hero.done .word.birkert {
    width: 55%;
    transition-delay: 0.18s;
  }

  .word svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .word text {
    font-family: var(--mono);
    font-size: 142px;
    font-weight: 700;
    letter-spacing: -0.05em;
    fill: var(--ink);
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
    .intro-logo,
    .word,
    .extras {
      transition: none;
    }
  }
</style>
