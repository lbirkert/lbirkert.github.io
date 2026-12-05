<script>
  import "@fontsource/inter";
  import "@fontsource/inter/latin-900.css";

  import "../app.css";
  import Navbar from "$lib/Navbar.svelte";
  import Footer from "$lib/Footer.svelte";
</script>

<svelte:head>
  <meta name="theme-color" content="#ffffff" />
  <meta
    name="description"
    content="Lucas Birkert. Software, embedded systems and other things I built."
  />
</svelte:head>

<Navbar />
<slot />
<Footer />
