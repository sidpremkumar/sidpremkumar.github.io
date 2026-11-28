class Terminal {
  constructor() {
    this.output = document.querySelector("#output .output-wrapper");
    this.input = document.getElementById("terminal-input");
    this.typewriterSpeed = 4;
    this.lineDelay = 10;
    this.commandHistory = [];
    this.historyIndex = -1;
    this.instantType = false;

    // Available commands and their descriptions
    this.commands = {
      help: "Display available commands",
      about: "Display welcome message",
      skills: "List my technical skills",
      work: "Show my work history",
      projects: "View my projects",
      writing: "Read my blog posts",
      apps: "See my App Store apps",
      videos: "Watch my videos",
      clear: "Clear the terminal",
    };

    // Add new property to track rendering state
    this.isRendering = false;

    // Bind event listeners
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.input.addEventListener("keydown", (e) => this.handleKeyPress(e));

    // Add click handler to skip animation
    document.addEventListener("click", () => {
      if (this.isRendering) {
        this.instantType = true;
      }
    });
  }

  async handleKeyPress(e) {
    // Prevent command execution while rendering
    if (e.key === "Enter" && this.isRendering) {
      e.preventDefault();
      return;
    }

    if (e.key === "Enter") {
      const command = this.input.value.trim().toLowerCase();
      this.commandHistory.push(command);
      this.historyIndex = this.commandHistory.length;

      // Disable input during command execution
      this.isRendering = true;
      this.input.disabled = true;

      // Create command line with input
      await this.typeText(`> ${command}`, 0);

      // Process command
      await this.processCommand(command);

      // Re-enable input after command execution
      this.isRendering = false;
      this.input.disabled = false;
      this.input.focus();

      // Clear input
      this.input.value = "";
    } else if (e.key === "ArrowUp") {
      if (!this.isRendering) {
        e.preventDefault();
        this.navigateHistory("up");
      }
    } else if (e.key === "ArrowDown") {
      if (!this.isRendering) {
        e.preventDefault();
        this.navigateHistory("down");
      }
    }
  }

  navigateHistory(direction) {
    if (direction === "up" && this.historyIndex > 0) {
      this.historyIndex--;
      this.input.value = this.commandHistory[this.historyIndex];
    } else if (
      direction === "down" &&
      this.historyIndex < this.commandHistory.length - 1
    ) {
      this.historyIndex++;
      this.input.value = this.commandHistory[this.historyIndex];
    } else if (direction === "down") {
      this.historyIndex = this.commandHistory.length;
      this.input.value = "";
    }
  }

  async processCommand(command) {
    switch (command) {
      case "help":
        await this.showHelp();
        break;
      case "about":
        await this.showAbout();
        break;
      case "skills":
        await this.showSkills();
        break;
      case "work":
        await this.showWork();
        break;
      case "projects":
        await this.showProjects();
        break;
      case "writing":
      case "blog":
        await this.showWriting();
        break;
      case "apps":
        await this.showApps();
        break;
      case "videos":
      case "youtube":
        await this.showVideos();
        break;
      case "clear":
        this.clearTerminal();
        break;
      case "":
        break;
      default:
        await this.typeText(
          `Command not found: ${command}. Type 'help' for available commands.`
        );
    }
    this.smoothScrollToBottom();
  }

  async showHelp() {
    await this.typeText("**Available commands:**");
    for (const [command, description] of Object.entries(this.commands)) {
      await this.typeText(`  ${command.padEnd(10)} - ${description}`);
    }
  }

  async showAbout() {
    await this.typeLines(Terminal.welcomeLines());
  }

  async showSkills() {
    const lines = [];
    for (const group of window.SITE_CONTENT.skills) {
      lines.push(`**${group.category}**`, "------------");
      for (const item of group.items) lines.push(`\u2022 ${item}`);
      lines.push("");
    }
    await this.typeLines(lines);
  }

  async showWork() {
    // Oldest first, like a changelog
    for (const job of [...window.SITE_CONTENT.work].reverse()) {
      await this.typeLines([
        "",
        { type: "image", src: job.image, alt: `${job.company} Logo` },
        `**${job.title.toUpperCase()}** @ **${job.company.toUpperCase()}**`,
        `\ud83d\udccd ${job.location}`,
        `\u23f0 ${job.period}${job.extra ? " \u00b7 " + job.extra : ""}`,
        "",
        ...job.details.map((d) => `\u2022 ${d}`),
        "",
        "-----------------------------------",
      ]);
    }
  }

  async showProjects() {
    await this.typeText("**My Open Source Projects**");
    await this.typeText("----------------------");
    await this.typeText("");

    for (const project of window.SITE_CONTENT.projects) {
      const lines = [
        `**${project.name}**`,
        project.description,
        `\ud83d\udee0\ufe0f  ${project.lang}${project.stars ? ` \u00b7 \u2b50 ${project.stars}` : ""}`,
        `\ud83d\udd17 GitHub: ${project.url}`,
        "",
        "-----------------------------------",
        "",
      ];
      await this.typeLines(lines);
    }
  }

  async showWriting() {
    await this.typeText("**Writing**");
    await this.typeText("----------------------");
    await this.typeText("");

    for (const post of window.SiteRender.writingByDate(window.SITE_CONTENT)) {
      await this.typeLines([
        `**${post.title}**`,
        `\ud83d\udcc5 ${post.date} \u00b7 ${post.domain}`,
        post.description || "",
        `\ud83d\udd17 ${post.url}`,
        "",
      ]);
    }
    for (const siteGroup of window.SITE_CONTENT.writing) {
      if (siteGroup.allPostsUrl) {
        await this.typeText(
          `All posts on ${siteGroup.site}: ${siteGroup.allPostsUrl}`
        );
      }
    }
  }

  async showApps() {
    await this.typeText("**Apps**");
    await this.typeText("----------------------");
    for (const app of window.SITE_CONTENT.apps) {
      await this.typeLines([
        "",
        { type: "image", src: app.icon, alt: `${app.name} icon` },
        `**${app.name}** \u2014 ${app.subtitle}`,
        `\ud83d\udcf1 ${app.platform} \u00b7 ${app.category} \u00b7 ${app.price}`,
        app.description,
        `\ud83d\udd17 ${app.appStoreUrl}`,
      ]);
    }
  }

  async showVideos() {
    await this.typeText("**Videos**");
    await this.typeText("----------------------");
    for (const v of window.SITE_CONTENT.videos) {
      await this.typeText(`${v.date}  ${v.title}  https://youtu.be/${v.id}`);
    }
    await this.typeText("");
    await this.typeText(`Channel: ${window.SITE_CONTENT.youtube.channel}`);
  }

  // Shared welcome/about lines built from SITE_CONTENT
  static welcomeLines() {
    const about = window.SITE_CONTENT.about;
    return [
      "Portfolio v2.0.0 loaded successfully.",
      about.bio,
      `Account: ${about.name}`,
      `Location: ${about.location}`,
      "",
      { type: "image", src: about.photo, alt: about.name },
      "Type 'help' to see available commands.",
      "**-----------------------------------**",
      "**work** - View Work History",
      "**projects** - View Projects",
      "**writing** - Read Blog Posts",
      "**apps** - See My Apps",
      "**videos** - Watch My Videos",
      "**skills** - View Technical Skills",
      "**about** - View About Me",
      "**clear** - Clear the terminal",
      "**-----------------------------------**",
    ];
  }

  clearTerminal() {
    this.output.innerHTML = "";
  }

  // Types out text with a typewriter effect
  async typeText(text, speed = this.typewriterSpeed) {
    const line = document.createElement("div");
    line.classList.add("terminal-line");
    this.output.appendChild(line);

    // Handle both bold text and URLs
    // Match both **bold** and URLs starting with http:// or https://
    const segments = text.split(/(\*\*.*?\*\*|https?:\/\/[^\s]+)/g);

    if (this.instantType || speed === 0) {
      segments.forEach((segment) => {
        if (segment.startsWith("**") && segment.endsWith("**")) {
          const bold = document.createElement("span");
          bold.classList.add("font-bold");
          bold.textContent = segment.slice(2, -2);
          line.appendChild(bold);
        } else if (segment.match(/^https?:\/\//)) {
          const link = document.createElement("a");
          link.href = segment;
          link.target = "_blank";
          link.textContent = segment;
          link.classList.add("text-blue-400", "hover:underline");
          line.appendChild(link);
        } else {
          line.appendChild(document.createTextNode(segment));
        }
      });
      this.smoothScrollToBottom();
      return line;
    }

    // Type each segment with formatting
    for (const segment of segments) {
      if (segment.startsWith("**") && segment.endsWith("**")) {
        const bold = document.createElement("span");
        bold.classList.add("font-bold");
        const boldText = segment.slice(2, -2);

        const chunkSize = 3;
        for (let i = 0; i < boldText.length; i += chunkSize) {
          const chunk = boldText.slice(i, i + chunkSize);
          bold.textContent += chunk;
          this.smoothScrollToBottom();
          await this.sleep(speed);
        }
        line.appendChild(bold);
      } else if (segment.match(/^https?:\/\//)) {
        const link = document.createElement("a");
        link.href = segment;
        link.target = "_blank";
        link.classList.add("text-blue-400", "hover:underline");

        const chunkSize = 3;
        for (let i = 0; i < segment.length; i += chunkSize) {
          const chunk = segment.slice(i, i + chunkSize);
          link.textContent += chunk;
          this.smoothScrollToBottom();
          await this.sleep(speed);
        }
        line.appendChild(link);
      } else {
        const chunkSize = 3;
        for (let i = 0; i < segment.length; i += chunkSize) {
          const chunk = segment.slice(i, i + chunkSize);
          line.appendChild(document.createTextNode(chunk));
          this.smoothScrollToBottom();
          await this.sleep(speed);
        }
      }
    }

    this.smoothScrollToBottom();
    return line;
  }

  // Helper function for delays
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Types multiple lines with delays between them
  async typeLines(lines) {
    for (let line of lines) {
      await this.typeContent(line);
      if (!this.instantType) {
        await this.sleep(this.lineDelay);
      }
    }
  }

  // Initialize the welcome message
  async initialize() {
    this.isRendering = true;
    this.input.disabled = true;
    this.instantType = false;

    await this.typeLines(Terminal.welcomeLines());

    this.isRendering = false;
    this.input.disabled = false;
    this.input.focus();
  }

  // First, let's create a new method to handle different types of content
  async typeContent(content) {
    if (typeof content === "string") {
      return await this.typeText(content);
    } else if (content.type === "image") {
      const container = document.createElement("div");
      container.classList.add("terminal-line", "my-4");

      const img = document.createElement("img");
      img.src = content.src;
      img.alt = content.alt || "";
      img.classList.add("max-h-64", "rounded-lg");

      // Add load event listener to scroll after image loads
      img.onload = () => this.smoothScrollToBottom();

      container.appendChild(img);
      this.output.appendChild(container);
      this.smoothScrollToBottom();
      await this.sleep(this.lineDelay);
      return container;
    }
  }

  // Update smoothScrollToBottom to force scroll to bottom
  smoothScrollToBottom() {
    requestAnimationFrame(() => {
      const output = document.getElementById("output");
      output.scrollTop = output.scrollHeight;
    });
  }
}

// The desktop (desktop.js) instantiates the Terminal when its window is
// first opened. Clicking inside the terminal refocuses the input.
document.addEventListener("DOMContentLoaded", () => {
  const terminalEl = document.getElementById("terminal");
  if (!terminalEl) return;
  terminalEl.addEventListener("click", () => {
    const input = document.getElementById("terminal-input");
    if (input && !input.disabled) input.focus();
  });
});
