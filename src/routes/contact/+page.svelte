<svelte:head>
  <title>Lucas Birkert / Contact</title>
</svelte:head>

<main>
  <h1>Contact</h1>
  <p>Email me at <a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a>.</p>
  <p>For code, see <a href="https://github.com/lbirkert">github.com/lbirkert</a>.</p>
</main>

<style>
  main {
    width: min(900px, 92%);
    margin: 0 auto;
    padding: clamp(70px, 12vw, 130px) 0;
  }

  h1 {
    font-size: clamp(52px, 10vw, 100px);
    margin-bottom: 28px;
  }

  p {
    max-width: 50ch;
    font-size: 18px;
    margin-bottom: 8px;
  }
</style>
