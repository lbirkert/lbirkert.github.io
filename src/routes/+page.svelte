<script lang="ts">
  import ProjectGallery from "$lib/ProjectGallery.svelte";
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero">
    <h1>Lucas Birkert</h1>
    <div class="socials">
      <a href="https://github.com/lbirkert">github</a>
      <a href="https://discord.gg/Cq2UpzeTnm">discord</a>
      <a href="mailto:lucasbirkert@gmail.com">email</a>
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
    width: min(1100px, 92%);
    margin: 0 auto;
  }

  #top {
    display: block;
  }

  .hero {
    padding: clamp(70px, 12vw, 140px) 0 clamp(50px, 8vw, 90px);
  }

  h1 {
    font-size: clamp(52px, 11vw, 110px);
    letter-spacing: -0.06em;
    margin-bottom: 18px;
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
</style>
