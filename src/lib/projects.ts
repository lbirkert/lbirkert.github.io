export type Project = {
  title: string;
  year: string;
  category: string;
  summary: string;
  href: string;
  image?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "The Alchemist Assistant",
    year: "2026",
    category: "Game dev",
    summary: "A Bevy game jam game about brewing potions and getting employee of the month back.",
    href: "/blog/posts/the-alchemists-assistant/",
    featured: true
  },
  {
    title: "LightDrive",
    year: "2026",
    category: "Web app",
    summary: "Self hosted file storage with sharing, collaboration, previews and a REST API.",
    href: "/blog/posts/lightdrive/",
    featured: true
  },
  {
    title: "FlewUI",
    year: "2026",
    category: "Svelte library",
    summary: "Design tokens, form helpers and ready made components for Svelte 5 apps.",
    href: "/blog/posts/flewui/"
  },
  {
    title: "Water-PICS",
    year: "2026",
    category: "Embedded systems",
    summary: "Pressure based irrigation valves that need no batteries out in the field.",
    href: "/blog/posts/water-pics/",
    image: "/images/water-pics.webp",
    featured: true
  },
  {
    title: "OpenChord",
    year: "2025",
    category: "Web app",
    summary: "An offline first app for importing PDF song sheets and transposing them.",
    href: "/blog/posts/openchord/",
    featured: true
  },
  {
    title: "DMEasy",
    year: "2026",
    category: "Embedded systems",
    summary: "A digital pager with encrypted infrared messages and a 3D printed case.",
    href: "/blog/posts/dmeasy/",
    image: "/images/dmeasy.webp",
    featured: true
  },
  {
    title: "Ackerduino",
    year: "2025",
    category: "IoT",
    summary: "Soil monitoring stations that share readings over a low power mesh network.",
    href: "/blog/posts/ackerduino/",
    image: "/images/ackerduino.webp",
    featured: true
  },
  {
    title: "Scrumly",
    year: "2025",
    category: "Web app",
    summary: "A small self hostable SCRUM board for teams without a GitHub account.",
    href: "/blog/posts/scrumly/"
  },
  {
    title: "digit-recognition",
    year: "2024",
    category: "Machine learning",
    summary: "A digit classifier trained with numpy and backpropagation, no ML framework.",
    href: "/blog/posts/digit-recognition/"
  },
  {
    title: "DCS",
    year: "2024",
    category: "Robotics",
    summary: "A school robot built to carry loads alone or coupled to another unit.",
    href: "/blog/posts/dcs/",
    featured: true
  },
  {
    title: "DCSG0_TURTL",
    year: "2024",
    category: "Arduino library",
    summary: "The radio, navigation, gyro and logging library behind the DCS vehicles.",
    href: "/blog/posts/dcsg0-turtl/"
  },
  {
    title: "Physik GFS: Coulomb Gesetz",
    year: "2024",
    category: "School project",
    summary: "A Manim starting point for a physics presentation about Coulomb's law.",
    href: "/blog/posts/physik-gfs-coulomb-gesetz/"
  },
  {
    title: "asyncino",
    year: "2023",
    category: "Arduino library",
    summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches.",
    href: "/blog/posts/asyncino/",
    featured: true
  },
  {
    title: "svelte-ogl",
    year: "2023",
    category: "WebGL",
    summary: "A fully typed Svelte component port of the OGL WebGL library.",
    href: "/blog/posts/svelte-ogl/"
  },
  {
    title: "ZMC",
    year: "2023",
    category: "Systems",
    summary: "An asynchronous Minecraft reverse proxy in Zig for several servers on one IP.",
    href: "/blog/posts/zmc/",
    featured: true
  },
  {
    title: "TVideo",
    year: "2023",
    category: "Systems",
    summary: "A video player that draws frames inside a terminal with ANSI colours.",
    href: "/blog/posts/tvideo/"
  },
  {
    title: "UnicodeExplorer",
    year: "2023",
    category: "Web toy",
    summary: "An almost infinite scroller through every Unicode code point.",
    href: "/blog/posts/unicodeexplorer/"
  }
];
