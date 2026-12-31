/* ============================================================
   SINGLE SOURCE OF TRUTH for all site content.
   Edit here — both the desktop UI (desktop.js) and the
   terminal (script.js) render from this object.
   ============================================================ */

window.SITE_CONTENT = {
  about: {
    name: "Sid Premkumar",
    fullName: "Sidhartha Premkumar",
    url: "https://sidpremkumar.com/",
    photo: "/images/linkedin-dp.jpeg",
    systemSoftware: "Sid OS 15.0",
    location: "New York, NY",
    occupation: "Head of Platform @ Vitalize",
    jobTitle: "Head of Platform",
    employer: { name: "Vitalize", url: "https://vitalize.care" },
    builtInMemory: "A strong passion for computers",
    bio: "(forever) A student with a strong passion for computers and a desire to change the world.",
    /* Plain-language summary for search engines (schema.org Person.description).
       Names the companies and city that set this Sid Premkumar apart from namesakes. */
    summary:
      "Sid Premkumar (Sidhartha Premkumar) is Head of Platform at Vitalize in Brooklyn, New York. " +
      "He founded Skippy, an AI site reliability agent acquired by Vitalize, and co-founded Lytix (Y Combinator W24).",
    /* One line that tells this Sid Premkumar apart from others with the name
       (schema.org disambiguatingDescription). */
    disambiguation: "Software engineer in Brooklyn, New York. Head of Platform at Vitalize, founder of Skippy and co-founder of Lytix (Y Combinator W24).",
    education: [{ degree: "Master of Science", school: "Boston University", url: "https://www.bu.edu/" }],
    links: [
      { label: "GitHub", url: "https://github.com/sidpremkumar", primary: true },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/sid-premkumar/" },
      { label: "YouTube", url: "https://www.youtube.com/@sidpremkumar4272" },
      { label: "Email", url: "mailto:sid.premkumar@gmail.com" },
    ],
    /* Profiles that identify the same person (used for schema.org sameAs). */
    sameAs: [
      "https://github.com/sidpremkumar",
      "https://www.linkedin.com/in/sid-premkumar/",
      "https://www.youtube.com/@sidpremkumar4272",
      "https://x.com/sidpremkumar",
      "https://www.instagram.com/therealsidpremkumar/",
      "https://www.awsistoohard.com/about",
    ],
  },

  work: [
    {
      title: "Head of Platform",
      company: "Vitalize",
      url: "https://vitalize.care",
      location: "New York",
      period: "October 2026 – Present",
      start: "2026-10",
      image: "/images/vitalize_logo.jpeg",
      details: [
        "Leading the infrastructure and platform team at Vitalize",
      ],
      link: {
        label: "Moving fast without breaking things: Building AI-native infrastructure for healthcare",
        url: "https://vitalize.care/blog/moving-fast-without-breaking-things",
      },
    },
    {
      title: "Founder",
      company: "Skippy",
      location: "New York",
      period: "November 2025 – October 2026",
      start: "2025-11",
      end: "2026-10",
      extra: "Acquired by Vitalize",
      image: "/images/skippy_logo.jpeg",
      details: [
        "Built Skippy, an AI site reliability agent that triages production alerts the way a senior on-call engineer would: investigating each one, handling the routine ones, and paging a human only when it matters",
        "Alongside Skippy, ran infrastructure consulting for engineering teams at fintech, healthcare and manufacturing companies, from seed to Series B",
        "Skippy was acquired by Vitalize in October 2026",
      ],
    },
    {
      title: "Senior Software Engineer",
      company: "Reach",
      location: "New York",
      period: "February 2025 – November 2025",
      start: "2025-02",
      end: "2025-11",
      image: "/images/reach_logo.jpeg",
      details: [
        "Built out the core email and SMS feature",
        "Added support for custom automations triggered by dates, profile data changes and more",
        "Added a white-labeled interactive email editor",
        "Scaled sending to thousands of emails and SMS messages daily",
      ],
    },
    {
      title: "Co-Founder / CTO",
      company: "Lytix",
      location: "New York",
      period: "January 2024 – January 2025",
      start: "2024-01",
      end: "2025-01",
      extra: "Y Combinator W24",
      image: "/images/lytix_logo.jpeg",
      details: [
        "Part of the Y Combinator W24 batch to build a product from scratch",
        "Designed and built an LLM observability product that scaled to 400,000+ messages per day at peak",
        "Built a microservice framework using Kubernetes (EKS) and Kafka (Strimzi) that automatically adapts to different levels of traffic",
        "Led exploratory calls with prospects, along with the setup and support of customers",
      ],
    },
    {
      title: "Software Engineer 4",
      company: "Titan",
      location: "New York",
      period: "July 2022 – January 2024",
      start: "2022-07",
      end: "2024-01",
      image: "/images/titan_invest_logo.jpeg",
      details: [
        "Launched a new investment strategy used by over 3,000 clients that moved over $2 million in funds",
        "Led a migration from EC2 to ECS while supporting 55,000 active clients",
        "Implemented DDoS protection that significantly reduced the number of incidents",
        "Updated the internal network to follow AWS best practices (subnet isolation, robust security groups, IAM role permission scoping, etc.)",
      ],
    },
    {
      title: "Senior Software Engineer",
      company: "BastionZero",
      location: "New York",
      period: "January 2021 – June 2022",
      start: "2021-01",
      end: "2022-06",
      image: "/images/bastionzero_logo.jpeg",
      details: [
        "Fully rearchitected infrastructure to enable the product to dynamically scale",
        "Led a team of 4 engineers to migrate from EC2/CloudFormation to EKS/Terraform",
        "Managed several engineers, coordinating their projects and successful delivery",
        "Designed and built a Kubernetes product that tunneled requests through a bastion",
        "Led the technical side of onboarding and integrating new customers, and represented the technical team in sales and support calls",
      ],
    },
  ],

  /* Each project gets a card in the Projects window. The card image
     is GitHub's auto-generated social preview for `repo`; set
     image: "..." to override, or repo: null for a plain tile. */
  projects: [
    {
      name: "nojit",
      repo: "sidpremkumar/nojit",
      image: "/blog/images/palworld-iphone/px-banner.png",
      url: "https://github.com/sidpremkumar/nojit",
      description:
        "Run Windows PC games on iPhone without JIT, by translating them ahead of time on a Mac.",
      lang: "C",
      stars: "4",
    },
    {
      name: "bcommit",
      repo: "sidpremkumar/bcommit",
      url: "https://github.com/sidpremkumar/bcommit",
      description: "Local LLM commit message + PR builder.",
      lang: "Go",
      stars: "2",
    },
    {
      name: "BetterTabbing",
      repo: "sidpremkumar/BetterTabbing",
      image: "https://raw.githubusercontent.com/sidpremkumar/BetterTabbing/master/assets/better-tab-demo.gif",
      url: "https://github.com/sidpremkumar/BetterTabbing",
      description: "Redesigning the macOS cmd+tab experience.",
      lang: "Swift",
      stars: "2",
    },
    {
      name: "BetterDraw",
      repo: "sidpremkumar/BetterDraw",
      image: "https://raw.githubusercontent.com/sidpremkumar/BetterDraw/main/docs/screenshots/overview.png",
      url: "https://github.com/sidpremkumar/BetterDraw",
      description: "Drawing, but better.",
      lang: "TypeScript",
      stars: "3",
    },
    {
      name: "BetterPasting",
      repo: "sidpremkumar/BetterPasting",
      image: "https://raw.githubusercontent.com/sidpremkumar/BetterPasting/main/assets/demo.png",
      url: "https://github.com/sidpremkumar/BetterPasting",
      description:
        "Fast, keyboard-driven clipboard history manager for macOS with fuzzy search.",
      lang: "Swift",
    },
    {
      name: "terraprem",
      repo: "sidpremkumar/terraprem",
      image: "https://raw.githubusercontent.com/sidpremkumar/terraprem/main/assets/terraplan-demo.gif",
      url: "https://github.com/sidpremkumar/terraprem",
      description: "Terraform Cloud clone with no public IP.",
      lang: "Go",
      stars: "4",
    },
    {
      name: "mta-dashboard",
      repo: "sidpremkumar/mta-dashboard",
      image: "https://raw.githubusercontent.com/sidpremkumar/mta-dashboard/main/readme-assets/mta-dashboard-example.png",
      url: "https://github.com/sidpremkumar/mta-dashboard",
      description: "Display live MTA & weather data.",
      lang: "TypeScript",
    },
    {
      name: "Optimodel",
      repo: "Lytix-Labs/optimodel",
      url: "https://github.com/Lytix-Labs/optimodel",
      description: "Guards and protection agnostic to your model or provider.",
      lang: "Python",
      stars: "40",
    },
    {
      name: "pd2slack",
      repo: "sidpremkumar/pd2slack",
      image: "https://raw.githubusercontent.com/sidpremkumar/pd2slack/master/.github/src/pagerDutySchedule.jpeg",
      url: "https://github.com/sidpremkumar/pd2slack",
      description: "Sync PagerDuty on-call schedules with Slack user groups.",
      lang: "Python",
      stars: "5",
    },
    {
      name: "HNews",
      repo: "sidpremkumar/hnews",
      image: "https://raw.githubusercontent.com/sidpremkumar/hnews/master/readmeAssets/MainScreen.png",
      url: "https://github.com/sidpremkumar/hnews",
      description:
        "Open source Hacker News iOS and Android client written in React Native.",
      lang: "TypeScript",
      stars: "11",
    },
    {
      name: "Sync2Jira",
      repo: "release-engineering/Sync2Jira",
      url: "https://github.com/release-engineering/Sync2Jira",
      description:
        "Service to sync upstream tickets and PRs with downstream JIRA tickets.",
      lang: "Python",
      stars: "19",
    },
    {
      name: "Fancy",
      repo: "sidpremkumar/fancy",
      image: "https://raw.githubusercontent.com/sidpremkumar/fancy/master/fancy_header.jpg",
      url: "https://github.com/sidpremkumar/fancy",
      description: "How smart is your music?",
      lang: "Python",
    },
    {
      name: "Woof-Are-You",
      repo: "sidpremkumar/woof-are-you",
      image: "https://raw.githubusercontent.com/sidpremkumar/woof-are-you/master/docs/woofareyou_banner.jpeg",
      url: "https://github.com/sidpremkumar/woof-are-you",
      description: "Have you ever wondered what type of dog you are?",
      lang: "Python",
    },
  ],

  /* Live contribution skyline + language breakdown, regenerated daily
     by a GitHub Action in github.com/sidpremkumar/sidpremkumar. */
  skyline: {
    src: "https://raw.githubusercontent.com/sidpremkumar/sidpremkumar/main/skyline.svg",
    href: "https://github.com/sidpremkumar",
    alt: "Isometric skyline of Sid Premkumar's GitHub contributions over the last 12 months, with total commits and a breakdown of the languages he writes",
  },

  skills: [
    {
      category: "Infrastructure",
      items: [
        "Kubernetes — container orchestration & deployment",
        "Terraform — infrastructure as code",
        "AWS — VPC, CloudFormation, EC2, EKS, ECS, and many more",
        "GCP — GKE, IAM, Compute Engine, and many more",
        "Bare metal Linux — server provisioning & OS setup",
      ],
    },
    {
      category: "Languages",
      items: [
        "Golang — backend services & CLI tools",
        "TypeScript — full-stack development",
        "Python — automation & data processing",
        "Swift — native macOS & iOS apps",
        "Rust — systems programming & performance-critical tools",
        "C# — .NET applications",
      ],
    },
    {
      category: "Frameworks & Technologies",
      items: [
        "Grafana LGTM — Loki, Grafana, Tempo & Mimir observability",
        "Kafka — event streaming & message queues",
        "Effect — typed functional programming for TypeScript",
        "Prisma — next-generation ORM",
        "NextJS — React framework for production",
        "React & React Native — web + mobile",
        "Electron — cross-platform desktop apps",
        "Tauri — lightweight Rust-based desktop apps",
      ],
    },
  ],

  /* Apps window — App Store style listings. Add new apps here. */
  apps: [
    {
      name: "Old Fashion Tracker",
      subtitle: "Find, rate and remember the best Old Fashioned",
      platform: "iPhone",
      category: "Food & Drink",
      appCategory: "LifestyleApplication",
      price: "Free",
      released: "2026-12-04",
      icon: "/images/old-fashion-tracker/icon.png",
      appStoreUrl: "https://apps.apple.com/us/app/old-fashion-tracker/id6839415409",
      description:
        "A beautiful way to find, rate and remember the best Old Fashioned wherever you are. See every rated bar on a live map, log a pour in seconds with stars, bourbon or rye, price and a photo, and pin every drink on a 3D passport globe. Earn badges, follow friends and share a postcard of any review. Sign in with Apple, no ads, no tracking. For adults of legal drinking age.",
      screenshots: [
        { src: "/images/old-fashion-tracker/01-passport.jpg", alt: "Passport globe with every Old Fashioned pinned and connected" },
        { src: "/images/old-fashion-tracker/02-explore.jpg", alt: "Map of rated bars with scores" },
        { src: "/images/old-fashion-tracker/03-rate.jpg", alt: "Rating screen with a glass that reacts to your stars" },
        { src: "/images/old-fashion-tracker/04-place.jpg", alt: "A bar's page with its score, price and reviews" },
        { src: "/images/old-fashion-tracker/05-feed.jpg", alt: "Friends feed of Old Fashioneds" },
        { src: "/images/old-fashion-tracker/06-badges.jpg", alt: "Badges like First Pour and Jet Setter" },
      ],
    },
    {
      name: "Batalla Naval",
      subtitle: "Spanish verb battleship",
      platform: "iPhone",
      category: "Education",
      appCategory: "EducationalApplication",
      price: "Free",
      released: "2026-10-31",
      icon: "/batalla-naval/img/icon.png",
      appStoreUrl: "https://apps.apple.com/us/app/batallanaval/id6823384106",
      siteUrl: "/batalla-naval/",
      description:
        "Battleship where every shot is a Spanish verb. Conjugate to fire, listen to defend. Five tenses, 26 high-frequency verbs, graded like speech rather than spelling. No account, no ads, nothing leaves your phone.",
      screenshots: [
        { src: "/batalla-naval/img/01-conjugate-to-fire.jpg", alt: "Batalla Naval board mid-game with a hit" },
        { src: "/batalla-naval/img/03-listen.jpg", alt: "Enemy turn announcing a conjugated Spanish verb" },
        { src: "/batalla-naval/img/04-graded-like-speech.jpg", alt: "Lenient grading that accepts answers that sound right" },
        { src: "/batalla-naval/img/05-know-what-you-miss.jpg", alt: "Stats screen with a tense by pronoun heatmap" },
      ],
      tech: ["Swift", "SwiftUI", "Apple Intelligence"],
    },
  ],

  /* Videos window — short films from YouTube. id = YouTube video id. */
  youtube: {
    channel: "https://www.youtube.com/@sidpremkumar4272/videos",
    handle: "@sidpremkumar4272",
  },
  videos: [
    { id: "-vaFLAwcvjs", title: "Oktoberfest 2026", date: "2026-10-08", seconds: 194 },
    { id: "hBMBXp80LSk", title: "Brooklyn Bridge", date: "2024-06-11", seconds: 143 },
    { id: "5TNmp0MlEkI", title: "California 2024", date: "2024-04-21", seconds: 176 },
    { id: "pC9EnDnBZ2Y", title: "Miami 2022", date: "2022-07-27", seconds: 107 },
    { id: "SGdjVyqqzuQ", title: "India In Pictures", date: "2022-07-27", seconds: 71 },
    { id: "7UHpic12Bq8", title: "Blue Hills Reservation - 2021", date: "2021-11-08", seconds: 118 },
    { id: "qiRzXPWMlfE", title: "California In Photos - 2021", date: "2021-10-22", seconds: 108 },
    { id: "tn8P2l8m0GI", title: "Chicago - 2021", date: "2021-09-06", seconds: 168 },
    { id: "SXhsyjwfTLk", title: "Cherry Plain - 2021", date: "2021-08-16", seconds: 93 },
    { id: "a3hvBqEvy_o", title: "Richmond - 2021", date: "2021-08-10", seconds: 140 },
    { id: "c8xQhIZ1OWk", title: "NYC - 2021", date: "2021-08-01", seconds: 97 },
    { id: "qTpC3cWKjCE", title: "Mexico", date: "2021-07-20", seconds: 197 },
    { id: "tKDIjTCkd34", title: "CDMX 1", date: "2021-07-07", seconds: 94 },
    { id: "dOXKNoa9JzU", title: "CDMX 0", date: "2021-07-05", seconds: 52 },
    { id: "gKIuKIfM6bE", title: "Loop", date: "2021-06-21", seconds: 138 },
    { id: "7VqM8hjlRa0", title: "Return To Work", date: "2021-06-18", seconds: 57 },
    { id: "3jCPx_0ugw8", title: "Ark", date: "2021-06-12", seconds: 176 },
    { id: "QbuipY_R7J8", title: "Work", date: "2021-06-03", seconds: 20 },
    { id: "fA6LVbaaK1w", title: "Night", date: "2021-05-31", seconds: 67 },
    { id: "0qiBwbmEMgQ", title: "Plus 2", date: "2021-05-26", seconds: 146 },
    { id: "lEt8HcVrTAs", title: "untitled_1", date: "2021-05-03", seconds: 151 },
    { id: "PqpGpas5Cbc", title: "Two", date: "2021-04-26", seconds: 171 },
    { id: "ONO1khuRXRU", title: "Mixed (DJI FPV)", date: "2021-03-28", seconds: 121 },
    { id: "DJpxDPF0NMQ", title: "Slow (DJI FPV Drone)", date: "2021-03-06", seconds: 106 },
    { id: "cmZ00GNOsig", title: "Closer", date: "2021-02-02", seconds: 155 },
    { id: "0vZUP2LwYwY", title: "Geese", date: "2021-01-30", seconds: 58 },
    { id: "8jktJBprj8g", title: "Rips", date: "2021-01-18", seconds: 142 },
    { id: "sOnVBXsH24I", title: "Bubble", date: "2021-01-10", seconds: 128 },
    { id: "cmrUeJWgIHU", title: "Draw", date: "2020-12-01", seconds: 56 },
    { id: "FmsfCFDBbiQ", title: "Bird", date: "2020-10-15", seconds: 190 },
  ],

  /* Writing aggregated across every site. Grouped by source site;
     each site has a name, domain, accent color (used as the
     "favicon" dot in the browser UI) and an optional "all posts"
     link shown at the end of its group. */
  writing: [
    {
      site: "Vitalize Blog",
      domain: "vitalize.care",
      color: "#30b0c7",
      allPostsUrl: "https://vitalize.care/blog",
      posts: [
        {
          title: "Moving fast without breaking things: Building AI-native infrastructure for healthcare",
          date: "October 29, 2026",
          url: "https://vitalize.care/blog/moving-fast-without-breaking-things",
          description:
            "Vitalize acquires Skippy and brings me on to lead Platform: how an AI SRE agent scales reliability for health systems.",
        },
      ],
    },
    {
      site: "Sailor Blog",
      domain: "awsistoohard.com",
      color: "#0a84ff",
      allPostsUrl: "https://www.awsistoohard.com/blog",
      posts: [
        {
          title: "LLMs Are Already The Next Calculators",
          date: "March 24, 2026",
          url: "https://www.awsistoohard.com/blog/llms-are-the-next-calculators",
          description:
            "Why large language models are becoming everyday computational tools.",
        },
        {
          title: "No DNS Terraform Cloud clone",
          date: "December 18, 2025",
          url: "https://www.awsistoohard.com/blog/reverse-engineering-terraform-cloud",
          description:
            "A Terraform Cloud clone without any DNS record requirements.",
        },
        {
          title: "Gzip Is Cracked",
          date: "December 2, 2025",
          url: "https://www.awsistoohard.com/blog/gzip-is-cracked",
          description:
            "An experiment to see the literal bytes compressed by Gzip.",
        },
        {
          title: "You only live once, self host a NAT Gateway",
          date: "November 16, 2025",
          url: "https://www.awsistoohard.com/blog/self-hosting-nat-gateway",
          description: "Self-hosting a NAT Gateway, because YOLO.",
        },
      ],
    },
    {
      site: "Lytix Blog",
      domain: "blog.lytix.co",
      color: "#af52de",
      allPostsUrl: "https://blog.lytix.co/posts",
      posts: [
        {
          title: "Cost Of Self Hosting Llama-3 8B-Instruct",
          date: "June 13, 2024",
          url: "https://blog.lytix.co/posts/self-hosting-llama-3",
          description:
            "The real math on self-hosting an LLM vs. paying per token.",
        },
        {
          title: "Guaranteed Cheapest LLM Calls With No Vendor Lock-In",
          date: "July 8, 2024",
          url: "https://blog.lytix.co/posts/cheapest-llm-calls",
          description:
            "Routing every call to the cheapest provider that can serve it.",
        },
        {
          title: "What's the difference between LLM API Providers?",
          date: "July 14, 2024",
          url: "https://blog.lytix.co/posts/difference-between-api-providers",
          description:
            "Comparing Bedrock, TogetherAI and friends on cost and behavior.",
        },
        {
          title: "Handling Hallucinations",
          date: "July 22, 2024",
          url: "https://blog.lytix.co/posts/handling-hallucinations",
          description: "Practical patterns for catching LLM hallucinations.",
        },
        {
          title: "Pushing the Boundaries of Web Animations with Cursor",
          date: "September 15, 2024",
          url: "https://blog.lytix.co/posts/building-animations-with-cursor",
          description: "Building web animations with an AI pair programmer.",
        },
        {
          title: "Using lytix to observe lytix",
          date: "September 30, 2024",
          url: "https://blog.lytix.co/posts/lytix-to-observe-lytix",
          description: "Dogfooding our own LLM observability platform.",
        },
        {
          title: "Custom Multi-Modal Evaluations",
          date: "October 16, 2024",
          url: "https://blog.lytix.co/posts/lytix-custom-evaluations",
          description:
            "LLM-as-a-judge, expanded to video and image inputs.",
        },
      ],
    },
  ],
};
