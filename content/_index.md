+++
title = "Home"
description = "Systems, automation, Linux, and side projects by Dhanur."
template = "landing.html"

[extra]
version = "v1.0"

# -----------------------------------------------------------------------------
# HERO SECTION
# -----------------------------------------------------------------------------
[extra.hero]
title = "Hey, I'm Dhanur"
# badge = "Tinkerer"
description = "Part engineering notebook, part sandbox, part controlled chaos. Expect backend systems, automation tooling, Linux quirks, and projects that were definitely supposed to be simpler."
image_dark = "/images/landing/whood.jpg"
image_light = "/images/landing/whood-light.jpg"

cta_buttons = [
    { text = "View Projects", url = "/projects/", style = "primary" },
    { text = "Read Blog", url = "/blog/", style = "secondary" },
]

# -----------------------------------------------------------------------------
# FEATURES SECTION
# -----------------------------------------------------------------------------
[extra.features_section]
title = "What I Actually Build"
description = "Practical systems, stubborn automation, and weekend experiments that got out of hand."

[[extra.features_section.features]]
title = "Backend & Systems"
desc = "APIs, background workers, and CLI tools written in Python, Rust, Go, TypeScript, and Java."
icon = "fa-solid fa-code"

[[extra.features_section.features]]
title = "Self-Hosted & Edge Infra"
desc = "Linux servers, Docker stacks, Tailscale meshes, and Cloudflare Workers kept lean enough to debug half-asleep."
icon = "fa-solid fa-cloud"

[[extra.features_section.features]]
title = "Trading & Automation"
desc = "Market trackers, scrapers, alert pipelines, and bots built to run unattended without blowing up."
icon = "fa-solid fa-diagram-project"

[[extra.features_section.features]]
title = "Prototypes & Rabbit Holes"
desc = "Android apps, AI tooling, applied cryptography, and quick tests that turned into full repos."
icon = "fa-brands fa-github"

[[extra.features_section.features]]
title = "Graphics & Simulation"
desc = "Game-adjacent engines, procedural experiments, and low-level detours just to make pixels behave."
icon = "fa-brands fa-linux"

[[extra.features_section.features]]
title = "Field Notes"
desc = "Short writeups on configs, fixes, and tools so I stop re-solving the same bugs six months later."
icon = "fa-solid fa-pen-nib"

# -----------------------------------------------------------------------------
# SHOWCASE SECTION
# -----------------------------------------------------------------------------
[extra.showcase_section]
title = "Around the Site"
subtitle = "Code, notes, and whatever I'm currently breaking."

[[extra.showcase_section.tabs]]
name = "Projects"
title = "Built & Shipped"
description = "Systems tooling, automation pipelines, Android apps, and experiments worth keeping around."

[[extra.showcase_section.tabs]]
name = "Blog"
title = "Notes & Writeups"
description = "Setup logs, debugging notes, and things worth saving outside my shell history."

[[extra.showcase_section.tabs]]
name = "About"
title = "Who Runs This"
description = "Stack, focus areas, and what I do when I step away from the terminal."

# -----------------------------------------------------------------------------
# CALL TO ACTION
# -----------------------------------------------------------------------------
[extra.final_cta_section]
title = "Say Hi"
description = "Working on something interesting or just want to talk shop? Drop a message."
button = { text = "Find Me", url = "/links/" }
+++
