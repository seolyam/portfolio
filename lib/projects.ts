export type TextSegment = {
  text: string;
  bold?: boolean;
};

export type Metric = {
  value: string;
  label: string;
};

export type SubProject = {
  title: string;
  repositoryUrl: string;
  liveUrl?: string;
  description: string;
  stack: string[];
};

export type ProjectStatus = "Live" | "In development" | "Archived";

export type ProjectListing = "selected" | "also";

export type Cover = {
  src: string;
  mobileSrc?: string;
  alt: string;
  caption?: string;
};

export type CraftDetail = {
  title: string;
  body: string;
  plate?: number;
};

export type CaseStudy = {
  context: string;
  role: string;
  idea?: string;
  craft: CraftDetail[];
  outcome: string;
};

/** A capture of the work, shown as a figure plate. */
export type Plate = {
  src: string;
  alt: string;
  caption?: string;
  /** Short name for a slideshow's controls (e.g. "Wardrobe"); needed when there are several. */
  label?: string;
};

export type Project = {
  slug: string;
  title: string;
  shortTitle?: string;
  listing: ProjectListing;
  summary: string;
  cover?: Cover;
  credit?: string;
  pairedSlug?: string;
  caseStudy?: CaseStudy;
  logoSrc: string;
  role: string;
  status: ProjectStatus;
  repositoryUrl?: string;
  liveUrl?: string;
  /** Community invite (e.g. Discord), shown beside Source and Live. */
  communityUrl?: string;
  description?: TextSegment[];
  metrics?: Metric[];
  stack?: string[];
  featured?: boolean;
  /** One plate is a still figure; several play as a slideshow, the first as its cover. */
  plates?: Plate[];
  subItems?: SubProject[];
};

export const projects: Project[] = [
  {
    slug: "art-n-me",
    title: "Art N Me",
    listing: "selected",
    summary: "Order system, AI intake from customer chats, 3D customizer",
    cover: {
      src: "/images/artnme-plate.jpg",
      mobileSrc: "/images/artnme-home-m.jpg",
      alt: "The Art N Me homepage: a digital print studio hero beside a jersey proof.",
      caption: "Live in production for a working print shop in Silay City.",
    },
    caseStudy: {
      context:
        "A local printing business needed a public site and an internal order management system covering quotes, a live order board, a payment ledger, staff roles, reports and customer tracking links.",
      role: "Creator. Engineered the full-stack application, the 3D customizer and the AI workflows.",
      idea: "The model extracts, code decides, staff approve. AI drafts orders from customer chats and triages web quotes, while code sets every price, staff approve every save and the model never writes to the database.",
      craft: [
        {
          title: "Order system and storefront",
          body: "Built the full-stack order management system and public site with Next.js, TypeScript, Supabase and Drizzle ORM: quotes, a live order board, payment ledger, staff roles, reports and customer tracking links.",
          plate: 1,
        },
        {
          title: "3D apparel customizer",
          body: "Developed an interactive 3D apparel customizer with React Three Fiber and Three.js so users can upload graphics, configure colors and export 360° designs.",
          plate: 2,
        },
        {
          title: "Guarded AI intake and evals",
          body: "Integrated AI features with the AI SDK and Vercel AI Gateway: staff paste a customer chat in English, Tagalog or Hiligaynon for a prefilled order, web quotes are triaged into priced items, artwork is checked before print, and a read-only assistant answers questions over the shop's reports. Live evals track every change.",
          plate: 3,
        },
      ],
      outcome:
        "Live in production. Evaluated across 44 chats in 3 languages with 100% of products and quantities right and 0 prices changed by injection.",
    },
    logoSrc: "/images/artnme-logo.jpg",
    role: "Creator",
    status: "Live",
    repositoryUrl: "https://github.com/seolyam/artnme",
    liveUrl: "https://artnme.vercel.app",
    description: [
      { text: "Engineered a full-stack order management system and public site for a local printing business: quotes, a live order board, payment ledger, staff roles, reports and customer tracking links." },
      { text: "\n\nDeveloped a 3D interactive apparel customizer utilizing " },
      { text: "React Three Fiber and Three.js", bold: true },
      { text: ", enabling users to upload graphics, configure colors, and export 360° designs." },
      { text: "\n\nIntegrated " },
      { text: "AI features with the AI SDK and Vercel AI Gateway", bold: true },
      { text: ": staff paste a customer chat in English, Tagalog or Hiligaynon and get a prefilled order, web quotes are triaged into priced items, artwork is checked before print, and a read-only assistant answers questions over the shop's reports. The model extracts, code decides, staff approve: it never sets a price or writes to the database, and live evals track every change." },
    ],
    metrics: [
      { value: "44", label: "eval chats, 3 languages" },
      { value: "100%", label: "products and quantities right" },
      { value: "0", label: "prices changed by injection" },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Drizzle ORM", "Three.js", "AI SDK", "Playwright"],
    featured: true,
    plates: [
      {
        src: "/images/artnme-plate.jpg",
        alt: "The Art N Me homepage: a digital print studio hero beside a jersey proof.",
        caption: "Live in production for a working print shop in Silay City.",
        label: "Home",
      },
      {
        src: "/images/artnme-portfolio.jpg",
        alt: 'The Art N Me portfolio page: a "Real client work. Studio-grade output." heading above finished shirts and sublimated jerseys from production batches.',
        caption: "The storefront customers browse first: 79 real production pieces, filterable by print process.",
        label: "Storefront",
      },
      {
        src: "/images/artnme-customizer.jpg",
        alt: "The Art N Me 3D studio: an interactive white 3D T-shirt on a grid stage with Front and Back toggles beside a Design Wizard panel for blank colors and artwork.",
        caption: "Customers pick a blank, place their artwork and export a 360° design in the browser before staff see the order.",
        label: "3D customizer",
      },
      {
        src: "/images/artnme-quote.jpg",
        alt: 'The Art N Me quote page: a "Get a quote." three-step guide beside a Job Ticket form with a nine-item product grid, quantity selector and project details.',
        caption: "Every web quote lands here. AI triages it into items, but code sets the price and staff approve the save.",
        label: "Quote intake",
      },
    ],
  },
  {
    slug: "eclipse-web",
    title: "Eclipse Web",
    listing: "selected",
    summary: "Community site, 3D dressing room, two-way game sync",
    cover: {
      src: "/images/eclipse-web-home.jpg",
      mobileSrc: "/images/eclipse-web-home-m.jpg",
      alt: 'The Eclipse Web homepage: "A wardrobe for World of Warcraft" over game artwork, with Download and Community Gallery buttons.',
      caption: "The official site for the Eclipse community, built from the first commit.",
    },
    pairedSlug: "eclipse",
    caseStudy: {
      context:
        "Eclipse needed an official website for its community: a place to browse and publish character looks, test items in 3D and stay synced with the in-game client.",
      role: "Creator. Built Eclipse Web from the first commit, including the community gallery, 3D dressing room, two-way game sync and Discord bot.",
      idea: "Link the website and the Eclipse client both ways so saved loadouts back up to Your sets, any look on the site can be sent to the game, and studio pictures arrive ready to publish.",
      craft: [
        {
          title: "Community Wardrobe and Showcase",
          body: "Built a gallery for player-published looks with in-game pictures, filters for class, race and armor, and copyable look codes, alongside a searchable grid of 638 animated mounts filterable by flying and ground.",
          plate: 1,
        },
        {
          title: "3D dressing room",
          body: "Built a Three.js dressing room that renders game items directly on a character in the browser, with equipment slots naming each equipped item.",
          plate: 2,
        },
        {
          title: "Two-way game sync and Discord bot",
          body: "Built two-way sync between a linked game and the site using Next.js, TypeScript, Supabase, Three.js and Vitest: saved loadouts back up to Your sets, looks send directly to the game, studio pictures arrive on their set ready to publish, and a Discord bot posts each new look and answers /look and /wardrobe.",
          plate: 3,
        },
      ],
      outcome:
        "Live as the official website for Eclipse, synced both ways with the in-game overlay and connected to the community Discord.",
    },
    logoSrc: "/images/eclipse.png",
    role: "Creator",
    status: "Live",
    repositoryUrl: "https://github.com/seolyam/eclipse-web",
    liveUrl: "https://eclipsewow.vercel.app",
    description: [
      { text: "The official website for Eclipse, built from the first commit: a community Wardrobe and Showcase for sharing looks, and a " },
      { text: "3D dressing room", bold: true },
      { text: " that renders game items on a character in Three.js." },
      { text: "\n\nA linked game " },
      { text: "syncs both ways", bold: true },
      { text: " with the site: saved loadouts back up to Your sets, any look can be sent to the game, and pictures taken in the in-game studio arrive on their set ready to publish. A Discord bot posts each new look and answers /look and /wardrobe." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Three.js", "Vitest"],
    plates: [
      {
        src: "/images/eclipse-web-home.jpg",
        alt: 'The Eclipse Web homepage: "A wardrobe for World of Warcraft" over game artwork, with Download and Community Gallery buttons.',
        caption: "The official site for the Eclipse community, built from the first commit.",
        label: "Home",
      },
      {
        src: "/images/eclipse-web-gallery.jpg",
        alt: "The Community Gallery: player-published looks as cards with in-game pictures, filters for class, race and armor, and Copy code buttons.",
        caption: "Looks published from the game arrive with in-game pictures and a look code anyone can copy.",
        label: "Gallery",
      },
      {
        src: "/images/eclipse-web-dressing-room.jpg",
        alt: "The Dressing room: a 3D character holding two flaming greatswords between two columns of equipment slots, each naming its item.",
        caption: "Try any item in 3D on the site, then send the look straight to the game.",
        label: "Dressing room",
      },
      {
        src: "/images/eclipse-web-mounts.jpg",
        alt: "The Mounts page: a searchable grid of 638 animated mounts, filterable by flying and ground.",
        caption: "638 animated mounts, searchable and filterable by flying and ground.",
        label: "Mounts",
      },
    ],
  },
  {
    slug: "eclipse",
    title: "Eclipse",
    listing: "selected",
    summary: "C++ game overlay, 1,000+ concurrent players",
    cover: {
      src: "/images/eclipse-wardrobe.jpg",
      alt: "The Eclipse overlay's Wardrobe: slot buttons around a character preview and a grid of head appearances, 2,687 for that slot.",
      caption: "2,687 appearances for one slot. Eclipse changes how a character looks, never what it can do.",
    },
    credit: "Created by Kirazul; I co-maintain it.",
    pairedSlug: "eclipse-web",
    caseStudy: {
      context:
        "Eclipse is a free cosmetic overlay for World of Warcraft 3.3.5a: one C++ DLL that changes how a character looks, never what it can do. I co-maintain it with its creator, Kirazul, for 1,000+ concurrent players and a 900+ member Discord.",
      role: "Co-maintainer. Shipped rendering fixes, world styling, cosmetics, binary verification tooling and the overlay's half of the Eclipse Web sync across 160+ commits.",
      idea: "Keep the overlay strictly cosmetic while matching the original client down to individual frames and checking every client address against the game binary.",
      craft: [
        {
          title: "Text renderer and Direct3D 9 fixes",
          body: "Rebuilt the in-game text renderer to match the original client, verifying combat text over 31,869 frames, bit for bit, and fixed Direct3D 9 and ImGui rendering bugs.",
          plate: 2,
        },
        {
          title: "Cosmetics, world styling and web sync",
          body: "Added a ten-slot cosmetics system that other players can see, shipped per-zone world styling and wrote the overlay's half of the two-way sync with Eclipse Web.",
          plate: 1,
        },
        {
          title: "Reverse-engineering tooling and cleanup",
          body: "Built Python reverse-engineering tooling that checks every client address against the game binary, and removed 213 unused functions through linker analysis.",
        },
      ],
      outcome:
        "1,000+ concurrent users, 900+ Discord members, 160+ commits, 213 unused functions removed and 31,869 frames of combat text verified bit for bit.",
    },
    logoSrc: "/images/eclipse.png",
    role: "Co-maintainer",
    status: "Live",
    repositoryUrl: "https://github.com/Kirazul/Eclipse",
    communityUrl: "https://discord.gg/9CwbKjwUfZ",
    description: [
      { text: "A free cosmetic overlay for World of Warcraft 3.3.5a: one C++ DLL that changes how a character looks, never what it can do. I co-maintain it with its creator for " },
      { text: "1,000+ concurrent players", bold: true },
      { text: " and a " },
      { text: "900+ member Discord", bold: true },
      { text: "." },
      { text: "\n\nShipped per-zone world styling, fixed Direct3D 9 and ImGui rendering bugs, built Python reverse-engineering tooling that checks every client address against the game binary, and removed 213 unused functions through linker analysis." },
      { text: "\n\nRebuilt the in-game text renderer to match the original client, with combat text verified against it over " },
      { text: "31,869 frames, bit for bit", bold: true },
      { text: "; added a ten-slot cosmetics system that other players can see; and wrote the overlay's half of the sync with Eclipse Web." },
    ],
    metrics: [
      { value: "1,000+", label: "concurrent users" },
      { value: "900+", label: "Discord members" },
      { value: "160+", label: "commits" },
    ],
    stack: ["C++", "Python", "Direct3D 9", "ImGui"],
    plates: [
      {
        src: "/images/eclipse-wardrobe.jpg",
        alt: "The Eclipse overlay's Wardrobe: slot buttons around a character preview and a grid of head appearances, 2,687 for that slot.",
        caption: "2,687 appearances for one slot. Eclipse changes how a character looks, never what it can do.",
        label: "Wardrobe",
      },
      {
        src: "/images/eclipse-loadout.jpg",
        alt: "The Eclipse Loadout page: saved looks on the left, a Showcase and Share bar, and the current look on a character stage.",
        caption: "Saved looks back up to Your sets on the website through the two-way sync.",
        label: "Loadout",
      },
      {
        src: "/images/eclipse-spells.jpg",
        alt: "The Eclipse Spells page: Blizzard set to look like Emberfall, with spell visuals and colours listed to choose from.",
        caption: "Spell visuals swap on the client: here Blizzard plays as Emberfall.",
        label: "Spells",
      },
    ],
  },
  {
    slug: "gdgoc-events",
    title: "GDGOC Event Platform",
    shortTitle: "GDGoC Events",
    listing: "selected",
    summary: "Events and project showcase for a 550+ member chapter",
    cover: {
      src: "/images/gdgoc-home.jpg",
      mobileSrc: "/images/gdgoc-home-m.jpg",
      alt: "The GDGoC Events homepage: Google Developer Groups on Campus, University of St. La Salle, with 550+ members, 20+ events and 5+ projects.",
      caption: "The chapter's front door for 550+ members, with members, events and projects counted up front.",
    },
    caseStudy: {
      context:
        "Google Developer Groups on Campus at the University of St. La Salle needed an official event and project showcase platform for its 550+ member chapter.",
      role: "Lead developer (Web Development Lead, Aug 2024 to Apr 2026). Architected and built the chapter's web ecosystem end to end.",
      idea: "Deliver the chapter's events, internal tools and student project showcase on one web ecosystem built with Next.js, TypeScript, Tailwind CSS and Framer Motion.",
      craft: [
        {
          title: "Chapter web ecosystem",
          body: "Architected and built the chapter's web platform with Next.js, TypeScript, Tailwind CSS and Framer Motion to serve 550+ members and 1,000+ participants across 20+ events.",
          plate: 0,
        },
        {
          title: "Internal tools and project showcase",
          body: "Delivered internal tools and the project showcase end to end, from responsive interfaces to the services behind them, featuring 5+ projects.",
          plate: 1,
        },
      ],
      outcome:
        "Live for a 550+ member chapter, serving 1,000+ participants across 20+ events and 5+ showcased projects.",
    },
    logoSrc: "/images/gdg-logo.png",
    role: "Lead developer",
    status: "Live",
    repositoryUrl: "https://github.com/seolyam/event",
    liveUrl: "https://gdgoc-event.vercel.app",
    description: [
      { text: "Official event and project showcase platform for " },
      { text: "Google Developer Groups on Campus USLS", bold: true },
      { text: ", serving a 550+ member chapter across 20+ events and 5+ showcased projects." },
    ],
    metrics: [
      { value: "550+", label: "members" },
      { value: "20+", label: "events" },
      { value: "5+", label: "projects" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    plates: [
      {
        src: "/images/gdgoc-events.jpg",
        alt: "The GDGoC Events page: a searchable, filterable grid of chapter events with posters, dates, venues and Learn more buttons.",
        caption: "20+ events, searchable and filterable by type, each with its poster, date and venue.",
        label: "Events",
      },
      {
        src: "/images/gdgoc-projects.jpg",
        alt: 'The GDGoC Projects page: "Crafted Projects for the Community" above dark showcase cards for student builds including Quandary Countdown Website, The Capitol and Project Dagtaan.',
        caption: "Student and chapter builds showcased in one place.",
        label: "Projects",
      },
    ],
  },
  {
    slug: "umamin",
    title: "Umamin",
    listing: "selected",
    summary: "Encrypted anonymous messages, through 3M+ users",
    cover: {
      src: "/images/umamin-home.jpg",
      mobileSrc: "/images/umamin-home-m.jpg",
      alt: 'The Umamin homepage: "Say what you actually think." beside example anonymous posts, above 2022, 3M+, AES-256 and No ads.',
      caption: "A platform with 3M+ users. My part: QA and shipped features.",
    },
    credit: "Built by the Omsimos team; I ran QA and shipped feature updates.",
    caseStudy: {
      context:
        "Umamin is an open-source platform for AES-256 encrypted anonymous messages, started in the Philippines in 2022 and built by the Omsimos team.",
      role: "QA and contributor. I ran QA testing and shipped feature updates alongside the founders.",
      craft: [
        {
          title: "QA testing at scale",
          body: "Ran QA alongside the founders as Umamin passed 3 million users and 17.5 million page visits, which taught me to treat scale as a design input, not an afterthought.",
        },
        {
          title: "Feature updates",
          body: "Shipped feature updates in the TypeScript, React, Drizzle ORM and Turso codebase alongside the founders.",
        },
      ],
      outcome:
        "Ran QA and shipped feature updates as the platform passed 3M+ users and 17.5M+ page visits.",
    },
    logoSrc: "/images/umamin.png",
    role: "QA / Contributor",
    status: "Live",
    repositoryUrl: "https://github.com/omsimos/umamin",
    liveUrl: "https://umamin.link",
    description: [
      { text: "An open-source platform for AES-256 encrypted anonymous messages, started in the Philippines in 2022. I ran QA and shipped feature updates alongside the founders as it passed " },
      { text: "3 million users", bold: true },
      { text: " and " },
      { text: "17.5 million page visits", bold: true },
      { text: "." },
    ],
    metrics: [
      { value: "3M+", label: "users" },
      { value: "17.5M+", label: "page visits" },
    ],
    stack: ["TypeScript", "React", "Drizzle ORM", "Turso"],
  },
  {
    slug: "transmorpher",
    title: "Transmorpher Suite",
    listing: "also",
    summary: "v1.1.9 release work, loadout import and export",
    logoSrc: "/images/transmorpher.png",
    role: "Contributor / Hub creator",
    status: "Live",
    subItems: [
      {
        title: "Transmorpher",
        repositoryUrl: "https://github.com/Kirazul/Transmorpher",
        description:
          "A full client-side appearance and morphing suite for World of Warcraft: Wrath of the Lich King 3.3.5a.",
        stack: ["Lua", "C++"],
      },
      {
        title: "Transmorpher Hub",
        repositoryUrl: "https://github.com/seolyam/transmorpher-hub",
        liveUrl: "https://transmorpher-hub.vercel.app",
        description:
          "A community gallery for sharing WotLK (3.3.5a) transmog loadouts, with OAuth sign-in and social features.",
        stack: ["Next.js", "TypeScript", "Supabase"],
      },
    ],
    metrics: [{ value: "100+", label: "users" }],
  },
];
