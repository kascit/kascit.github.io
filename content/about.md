+++
title = "About"
description = "About Dhanur — systems, backend engineering, self-hosted infra, Linux, and hands-on side projects."
template = "page.html"

[extra]
hide_page_meta = true
hide_page_taxonomies = true
back_url = "/"
back_title = "Home"
back_subtitle = "Back to"
next_url = "/projects/"
next_title = "Projects"
next_subtitle = "Next"

[extra.comments]
enabled = false

[taxonomies]
tags = ["python", "rust", "go", "java", "typescript", "c / c++", "sql", "bash", "node.js", "spring boot", "postgresql", "sqlite", "redis", "cloudflare workers", "docker", "tailscale", "linux", "ci/cd", "neovim", "hyprland", "git", "android", "ai systems", "computer graphics"]
+++
<div class="prose max-w-none prose-base-content lg:prose-lg mb-12">

I am a backend-leaning engineer with a soft spot for systems that behave under pressure and side projects that absolutely do not.

Most days are APIs, automation, and infra. Nights are for trading tools, Android builds, AI experiments, cryptography tangents, and graphics rabbit holes that started as "just a quick test."

</div>

<div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 not-prose">

<div class="card about-panel">
<div class="card-body">
<h2 class="card-title text-lg mb-5 border-b border-base-content/10 pb-3">
<i class="fa-solid fa-rocket text-primary" aria-hidden="true"></i> What I Focus On
</h2>
<ul class="space-y-5">
<li class="flex gap-3.5 items-start">
<div class="about-expertise-icon" aria-hidden="true"><i class="fa-solid fa-server text-sm" aria-hidden="true"></i></div>
<div class="min-w-0 pt-0.5">
<span class="font-semibold text-base-content block mb-1">Backend & Systems</span>
<span class="text-sm text-base-content/65 leading-relaxed">Services, workers, and CLIs built to stay boring under load — mostly Python, Rust, Go, TypeScript, and Java.</span>
</div>
</li>
<li class="flex gap-3.5 items-start">
<div class="about-expertise-icon" aria-hidden="true"><i class="fa-solid fa-cloud text-sm" aria-hidden="true"></i></div>
<div class="min-w-0 pt-0.5">
<span class="font-semibold text-base-content block mb-1">Self-Hosted & Edge Infra</span>
<span class="text-sm text-base-content/65 leading-relaxed">Lean Linux boxes, Docker, Tailscale, and Cloudflare Workers without unnecessary cloud bloat.</span>
</div>
</li>
<li class="flex gap-3.5 items-start">
<div class="about-expertise-icon" aria-hidden="true"><i class="fa-solid fa-code-branch text-sm" aria-hidden="true"></i></div>
<div class="min-w-0 pt-0.5">
<span class="font-semibold text-base-content block mb-1">Automation & Tooling</span>
<span class="text-sm text-base-content/65 leading-relaxed">Trading pipelines, market monitors, scrapers, and CI workflows that cut out repetitive work.</span>
</div>
</li>
<li class="flex gap-3.5 items-start">
<div class="about-expertise-icon" aria-hidden="true"><i class="fa-solid fa-terminal text-sm" aria-hidden="true"></i></div>
<div class="min-w-0 pt-0.5">
<span class="font-semibold text-base-content block mb-1">Low-Level & Experiments</span>
<span class="text-sm text-base-content/65 leading-relaxed">Linux ricing, performance tuning, Android apps, and occasional graphics detours.</span>
</div>
</li>
</ul>
</div>
</div>

<div class="card about-panel">
<div class="card-body">
<h2 class="card-title text-lg mb-5 border-b border-base-content/10 pb-3">
<i class="fa-solid fa-layer-group text-primary" aria-hidden="true"></i> Stack
</h2>
<div class="space-y-5 [content-visibility:auto]">
<div>
<h3 class="about-skill-heading"><i class="fa-solid fa-code text-[11px]" aria-hidden="true"></i> Languages</h3>
<div class="flex flex-wrap gap-2">
{{ <tag_chip name="Python" /> }}
{{ <tag_chip name="Rust" /> }}
{{ <tag_chip name="Go" label="Go language" /> }}
{{ <tag_chip name="Java" /> }}
{{ <tag_chip name="TypeScript" /> }}
{{ <tag_chip name="C / C++" /> }}
{{ <tag_chip name="SQL" /> }}
{{ <tag_chip name="Bash" /> }}
</div>
</div>
<div>
<h3 class="about-skill-heading"><i class="fa-solid fa-cubes text-[11px]" aria-hidden="true"></i> Frameworks & Data</h3>
<div class="flex flex-wrap gap-2">
{{ <tag_chip name="Node.js" /> }}
{{ <tag_chip name="Spring Boot" /> }}
{{ <tag_chip name="PostgreSQL" /> }}
{{ <tag_chip name="SQLite" /> }}
{{ <tag_chip name="Redis" /> }}
{{ <tag_chip name="Cloudflare Workers" /> }}
</div>
</div>
<div>
<h3 class="about-skill-heading"><i class="fa-solid fa-cloud-arrow-up text-[11px]" aria-hidden="true"></i> Infra & Workflow</h3>
<div class="flex flex-wrap gap-2">
{{ <tag_chip name="Linux" /> }}
{{ <tag_chip name="Docker" /> }}
{{ <tag_chip name="Tailscale" /> }}
{{ <tag_chip name="CI/CD" /> }}
{{ <tag_chip name="Git" /> }}
</div>
</div>
<div>
<h3 class="about-skill-heading"><i class="fa-solid fa-wrench text-[11px]" aria-hidden="true"></i> Environment & Interests</h3>
<div class="flex flex-wrap gap-2">
{{ <tag_chip name="Neovim" /> }}
{{ <tag_chip name="Hyprland" /> }}
{{ <tag_chip name="Android" /> }}
{{ <tag_chip name="AI Systems" /> }}
{{ <tag_chip name="Computer Graphics" label="Graphics" /> }}
</div>
</div>
</div>
</div>
</div>

</div>

## What Keeps Me Going

I like building things that feel obvious once they're done, even if they looked messy at the whiteboard stage. Lean systems, sharp tools, fewer 3 AM mysteries.

## Off the Keyboard

When I'm not coding, I'm usually on strategy games, sci-fi, or watching tsoding/Sebastian Lague deep dives and pretending I'll "just watch one."

## Keep In Touch

{{ <link_card url="/links/" external={false} icon="fa-solid fa-link" title="Socials and Communities" description="Find me around the internet." contrast={true} /> }}
