/* ============================================================
   SINGLE SOURCE OF TRUTH for all site content.
   Edit here — both the desktop UI (desktop.js) and the
   terminal (script.js) render from this object.
   ============================================================ */

window.SITE_CONTENT = {
  about: {
    name: "Sid Premkumar",
    photo: "images/linkedin-dp.jpeg",
    systemSoftware: "Sid OS 15.0",
    location: "New York, NY",
    occupation: "Co-Founder / CTO @ Lytix (YC W24)",
    builtInMemory: "A strong passion for computers",
    bio: "(forever) A student with a strong passion for computers and a desire to change the world.",
    links: [
      { label: "GitHub", url: "https://github.com/sidpremkumar", primary: true },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/sid-premkumar/" },
      { label: "Email", url: "mailto:sid.premkumar@gmail.com" },
    ],
  },

  work: [
    {
      title: "Co-Founder / CTO",
      company: "Lytix",
      location: "New York",
      period: "January 2024 – Present",
      extra: "Y Combinator W24",
      image: "images/lytix_logo.jpeg",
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
      image: "images/titan_invest_logo.jpeg",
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
      image: "images/bastionzero_logo.jpeg",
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

  skills: [
    {
      category: "Infrastructure",
      items: [
        "Kubernetes — container orchestration & deployment",
        "Terraform — infrastructure as code",
        "AWS — VPC, CloudFormation, EC2, EKS, ECS, and many more",
        "GCP — GKE, IAM, Compute Engine, and many more",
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

  /* Writing aggregated across every site. Grouped by source site;
     each site has a name, domain, accent color (used as the
     "favicon" dot in the browser UI) and an optional "all posts"
     link shown at the end of its group. */
  writing: [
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

/* All posts across every site, flattened and sorted newest-first.
   Each entry carries its site's name/domain/color for attribution. */
window.getWritingByDate = function () {
  var flat = [];
  window.SITE_CONTENT.writing.forEach(function (siteGroup) {
    siteGroup.posts.forEach(function (post) {
      flat.push({
        title: post.title,
        date: post.date,
        url: post.url,
        description: post.description,
        site: siteGroup.site,
        domain: siteGroup.domain,
        color: siteGroup.color,
      });
    });
  });
  flat.sort(function (a, b) {
    return new Date(b.date) - new Date(a.date);
  });
  return flat;
};
