# Monitor Toggle

Extensão do GNOME Shell (50) que coloca um ícone na barra de cima para alternar entre:

- **1 monitor (jogo)**: só o DP-1 ligado
- **2 monitores**: DP-1 (principal, embaixo) + HDMI-1 (em cima)

Usa o `gdctl` do Mutter. Os nomes dos conectores estão no topo de `extension.js`.

## Instalação

```bash
git clone <repo> ~/.local/share/gnome-shell/extensions/monitor-toggle@local
```

Saia da sessão e entre de novo (Wayland), depois:

```bash
gnome-extensions enable monitor-toggle@local
```
