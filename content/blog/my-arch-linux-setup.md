+++
title = "I Use Arch BTW: My Setup and Why I Keep Coming Back"
date = 2025-12-29
description = "Notes on daily-driving Arch/CachyOS with Hyprland, Neovim, Docker, and Tailscale."

[extra]
thumbnail_image = "images/thumbs/arch.jpg"

[taxonomies]
tags = ["linux", "hyprland", "tooling", "systems"]
categories = ["engineering"]
+++

Yes, I'm that person. I run an Arch-based setup (currently CachyOS) and I like knowing what's actually running on my machine.

After daily-driving it for dev work, here's the lean version of what stuck — and what I stopped overengineering.

## Why Arch / CachyOS

Strip away the memes and it comes down to three things:

- **Rolling packages** without hunting for third-party PPAs every time a toolchain moves forward.
- **The AUR** when you need an obscure CLI or driver without building from a random tarball by hand.
- **Zero mystery services** — if something is running in the background, I put it there (or I know how to kill it).

The tradeoff is real: you have to pay attention during updates and read the [Arch Wiki](https://wiki.archlinux.org/) when hardware acts up. Worth it for me.

## What's Running

- **Distro:** CachyOS (Arch base, optimized kernel/packages out of the box)
- **Compositor:** Hyprland on Wayland — tiling is hard to give up once muscle memory kicks in
- **Editor:** Neovim (Lua config with `lazy.nvim`, LSPs via Mason, Treesitter, and Telescope)
- **Networking:** Tailscale to link my laptop, phone, and ARM cloud box without punching holes in firewalls
- **Containers:** Docker for anything stateful or messy so the host OS stays clean

## Packages I Install First

```bash
# Core dev stack
sudo pacman -S base-devel git lazygit neovim tmux docker docker-compose

# Modern CLI replacements that earn their keep
sudo pacman -S ripgrep fd bat eza fzf jq
```

A few aliases I actually use every day:

```bash
alias ls='eza --icons'
alias cat='bat'
alias vim='nvim'
alias lg='lazygit'
```

## Window Management: Hyprland

I keep keybinds dead simple — muscle memory beats cleverness:

```conf
# Mod = Super
Mod + Return      # Terminal
Mod + H/J/K/L     # Move focus
Mod + 1..9        # Workspaces
Mod + Q           # Close window
```

It looks clean, stays fast on battery, and keeps me off the trackpad.

## What I Stopped Doing

- **Over-ricing every pixel:** If a shell or bar config takes more maintenance than my actual projects, it gets cut.
- **Running random background daemons "just in case":** Every extra systemd unit is future noise. Keep only what earns its RAM.
- **Skipping dotfile backups:** Dotfiles live in git. Everything replaceable stays out of git.

## Honest Take

Is Arch objectively better than Fedora or Ubuntu? No. Would I recommend it if you just want a laptop that never asks questions? Also no.

But if you like tight control over your workstation and don't mind reading a man page occasionally, it's hard to beat.

\- Dhanur
