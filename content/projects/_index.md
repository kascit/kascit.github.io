+++
title = "Projects"
description = "Systems tooling, automation pipelines, Android apps, and experiments built by Dhanur."
template = "section.html"
sort_by = "date"
transparent = true

[extra.comments]
enabled = false
+++

## Featured

Projects worth looking at first.

{{ <projects_grid group="featured" grid_class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-12" /> }}

## Ecosystem

The main site and archived services from the earlier `dhanur.me` suite.

{{ <projects_grid group="ecosystem" grid_class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-12" /> }}

## Personal

Stuff built out of curiosity first, then cleaned up enough to actually use.

{{ <projects_grid group="personal" grid_class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12" /> }}

## Academic & Learning

Fundamentals, course builds, and deliberate practice outside production deadlines.

{{ <projects_grid group="learning" grid_class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12" /> }}

## Experiments

Small bets to test a pattern, language, or workflow quickly.

{{ <projects_grid group="experiments" grid_class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12" /> }}

<div class="not-prose mt-16 py-12 border-t border-base-content/10">
<p class="text-xl text-center md:text-3xl font-bold tracking-tight mb-8">Want to hack on something together?</p>
{{ <link_card url="/links/" external={false} icon="fa-solid fa-envelope" title="Get in Touch" description="Drop me a line." contrast={true} /> }}
</div>
