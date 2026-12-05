<svelte:head>
  <title>Contact / Lucas Birkert</title>
</svelte:head>

<main class="terminal">
  <div class="bar"><span>lucas@portfolio:~</span><span>contact</span></div>
  <div class="screen">
    <p class="command"><span>$</span> cat contact.txt</p>
    <h1>contact</h1>
    <p><a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a></p>
    <p><a href="https://github.com/lbirkert">github.com/lbirkert</a></p>
  </div>
</main>

<style>
  .terminal {
    border: var(--line) solid var(--ink);
    width: min(720px, 92%);
    margin: clamp(40px, 8vw, 90px) auto;
  }

  .bar {
    display: flex;
    justify-content: space-between;
    background: var(--ink);
    color: var(--paper);
    padding: 6px 12px;
    font-size: 12px;
  }

  .screen {
    padding: 24px 26px 30px;
  }

  .command {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .command span {
    margin-right: 6px;
  }

  h1 {
    font-size: clamp(38px, 7vw, 62px);
    margin-bottom: 20px;
  }

  p {
    font-size: 14px;
  }
</style>
