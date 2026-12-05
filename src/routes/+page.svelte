<script lang="ts">
  import Project from "$lib/Project.svelte";

  const projects = [
    {
      index: "01",
      title: "Water-PICS",
      year: "2026",
      kind: "Embedded systems",
      summary:
        "A water pressure management system that switches irrigation valves by pressure instead of batteries in the field.",
      href: "/blog/posts/water-pics/"
    },
    {
      index: "02",
      title: "Ackerduino",
      year: "2025",
      kind: "IoT",
      summary:
        "Low cost soil monitoring stations that share measurements over a mesh network and survive on three AA cells.",
      href: "/blog/posts/ackerduino/"
    },
    {
      index: "03",
      title: "The Alchemist Assistant",
      year: "2026",
      kind: "Game dev",
      summary:
        "A Bevy game jam game about a failed trader brewing potions. Built with Faervan in nine days.",
      href: "/blog/posts/the-alchemists-assistant/"
    },
    {
      index: "04",
      title: "LightDrive",
      year: "2026",
      kind: "Web app",
      summary:
        "Self hosted cloud storage with sharing, collaboration, previews and a documented REST API.",
      href: "/blog/posts/lightdrive/"
    },
    {
      index: "05",
      title: "OpenChord",
      year: "2025",
      kind: "Web app",
      summary:
        "An offline first app for church musicians to import PDF song sheets and transpose them on the fly.",
      href: "/blog/posts/openchord/"
    },
    {
      index: "06",
      title: "DMEasy",
      year: "2026",
      kind: "Embedded systems",
      summary:
        "A digital pager with encrypted infrared messages, replay protection and a 3D printed case.",
      href: "/blog/posts/dmeasy/"
    },
    {
      index: "07",
      title: "asyncino",
      year: "2023",
      kind: "Arduino library",
      summary:
        "Non blocking delay, pulseIn and pin listeners for Arduino, so a sketch can wait without stopping.",
      href: "/blog/posts/asyncino/"
    },
    {
      index: "08",
      title: "ZMC",
      year: "2023",
      kind: "Systems",
      summary:
        "An asynchronous Minecraft reverse proxy in Zig that serves several worlds on one IP address.",
      href: "/blog/posts/zmc/"
    },
    {
      index: "09",
      title: "DCS",
      year: "2024",
      kind: "Robotics",
      summary:
        "A two person robotic carrier with mesh radio control, dead reckoning and an Arduino library for the whole stack.",
      href: "/blog/posts/dcs/"
    }
  ];
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <header class="hero">
    <p class="eyebrow">Portfolio / 2026</p>
    <h1>Lucas<br />Birkert</h1>
    <p class="intro">
      I build software for the web and for microcontrollers. The write-ups live on
      the blog.
    </p>
    <div class="actions">
      <a class="button" href="#work">Selected work</a>
      <a class="button" href="/blog/">All posts</a>
    </div>
  </header>

  <section id="work">
    <div class="section-head">
      <h2>Work</h2>
      <span>01 / 09</span>
    </div>
    <ul>
      {#each projects as project}
        <li>
          <Project {...project} />
        </li>
      {/each}
    </ul>
    <a class="all" href="/blog/">All project write-ups</a>
  </section>
</main>

<style>
  main {
    width: min(1100px, 92%);
    margin: 0 auto;
  }

  .hero {
    padding: clamp(70px, 14vw, 160px) 0 clamp(60px, 10vw, 110px);
    border-bottom: var(--line) solid var(--ink);
  }

  .eyebrow {
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    margin-bottom: 24px;
  }

  h1 {
    font-size: clamp(72px, 16vw, 190px);
    letter-spacing: -0.07em;
  }

  .intro {
    max-width: 42ch;
    margin: 28px 0 36px;
    font-size: clamp(18px, 2.4vw, 24px);
    font-weight: 500;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  section {
    padding: 70px 0 90px;
  }

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: var(--line) solid var(--ink);
    padding-bottom: 10px;
    margin-bottom: -1px;
  }

  .section-head h2 {
    font-size: clamp(40px, 7vw, 72px);
  }

  .section-head span {
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
  }

  ul {
    list-style: none;
  }

  li + li {
    margin-top: -1px;
  }

  .all {
    display: inline-block;
    margin-top: 30px;
    font-family: var(--mono);
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
  }
</style>
