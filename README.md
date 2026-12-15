# Monitor Toggle

A tiny GNOME Shell extension that adds a monitor icon to the top bar so you can switch between **one monitor** and **two monitors** with a single click.

## Why

I made this for gaming on Linux. On a dual-monitor desktop, the second screen costs you:

- **VRAM**: every extra framebuffer and the compositor's work on it eat into your GPU memory. On cards with 6 GB or less this can trigger "insufficient VRAM" warnings in games and cause texture pop-in and stutter.
- **Compositor time**: GNOME has to draw and composite both screens even when you only look at one.

Turning the second monitor off before a session is an easy win, but going into *Settings → Displays* every time is annoying. This puts it one click away in the top bar.

## How it works

It calls [`gdctl`](https://gitlab.gnome.org/GNOME/mutter/-/blob/main/tools/gdctl), the display configuration tool that ships with Mutter (GNOME 48+). No extra daemons, no root, no Xorg tricks: it works on Wayland.

- **One monitor**: only your main monitor stays on.
- **Two monitors**: main monitor plus the second one, placed above it.

The change is saved (`gdctl set -P`), so it survives reboots. The menu shows a ✓ next to the current mode.

## Requirements

- GNOME Shell 48 or newer (needs `gdctl`; check with `which gdctl`)
- Tested on Ubuntu with GNOME Shell 50 (Wayland, NVIDIA)

## Install

```bash
git clone https://github.com/dupuqub/gnome-monitor-toggle.git \
  ~/.local/share/gnome-shell/extensions/monitor-toggle@local
```

### Set your monitor names

The connector names are hard-coded at the top of `extension.js`. Mine are `DP-1` (main) and `HDMI-1` (second, on top). Find yours with:

```bash
gdctl show
```

Look for the `Monitor <NAME>` lines, then edit these two constants:

```js
const ONE_MONITOR = ['gdctl', 'set', '-P', '-L', '--primary', '-M', 'DP-1'];
const TWO_MONITORS = ['gdctl', 'set', '-P',
    '-L', '--primary', '-M', 'DP-1',
    '-L', '-M', 'HDMI-1', '--above', 'DP-1'];
```

Swap `--above` for `--below`, `--left-of` or `--right-of` to match how your desks are arranged. You can test a layout without applying it:

```bash
gdctl set --verify -L --primary -M DP-1 -L -M HDMI-1 --above DP-1
```

### Enable it

On **Wayland**, GNOME only discovers new extensions at login. Log out and back in (or reboot), then:

```bash
gnome-extensions enable monitor-toggle@local
```

On Xorg you can press `Alt+F2`, type `r`, and press Enter instead of logging out.

## Uninstall

```bash
gnome-extensions disable monitor-toggle@local
rm -rf ~/.local/share/gnome-shell/extensions/monitor-toggle@local
```

If you're stuck on one monitor, *Settings → Displays → Join Displays* brings the second one back.

## Other tips for gaming on a dual-monitor Linux desktop

- Close Electron apps (Discord, Slack, chat clients) or turn off their hardware acceleration: each one keeps some VRAM busy.
- In Steam, turn off *Settings → Interface → GPU accelerated rendering in web views*.
- Launch games with `gamemoderun %command%` if you have [GameMode](https://github.com/FeralInteractive/gamemode) installed.
- If a game has a native Vulkan renderer, try it instead of DirectX 12: under Proton, DX12 is translated by vkd3d-proton, which costs extra CPU.

## License

MIT
