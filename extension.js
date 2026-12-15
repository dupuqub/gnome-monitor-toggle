import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// Layouts. DP-1 = main monitor (bottom), HDMI-1 = second monitor (on top).
const ONE_MONITOR = ['gdctl', 'set', '-P', '-L', '--primary', '-M', 'DP-1'];
const TWO_MONITORS = ['gdctl', 'set', '-P',
    '-L', '--primary', '-M', 'DP-1',
    '-L', '-M', 'HDMI-1', '--above', 'DP-1'];

const Indicator = GObject.registerClass(
class Indicator extends PanelMenu.Button {
    _init() {
        super._init(0.0, 'Monitor Toggle');

        this.add_child(new St.Icon({
            icon_name: 'video-display-symbolic',
            style_class: 'system-status-icon',
        }));

        this._one = new PopupMenu.PopupMenuItem('1 monitor (jogo)');
        this._one.connect('activate', () => this._run(ONE_MONITOR));
        this.menu.addMenuItem(this._one);

        this._two = new PopupMenu.PopupMenuItem('2 monitores');
        this._two.connect('activate', () => this._run(TWO_MONITORS));
        this.menu.addMenuItem(this._two);

        this._monitorsId = Main.layoutManager.connect('monitors-changed',
            () => this._sync());
        this._sync();
    }

    _sync() {
        const n = Main.layoutManager.monitors.length;
        this._one.setOrnament(n === 1
            ? PopupMenu.Ornament.CHECK : PopupMenu.Ornament.NONE);
        this._two.setOrnament(n >= 2
            ? PopupMenu.Ornament.CHECK : PopupMenu.Ornament.NONE);
    }

    _run(argv) {
        try {
            const proc = Gio.Subprocess.new(argv,
                Gio.SubprocessFlags.STDERR_PIPE | Gio.SubprocessFlags.STDOUT_SILENCE);
            proc.communicate_utf8_async(null, null, (p, res) => {
                try {
                    const [, , stderr] = p.communicate_utf8_finish(res);
                    if (!p.get_successful())
                        Main.notifyError('Monitor Toggle', stderr || 'gdctl falhou');
                } catch (e) {
                    Main.notifyError('Monitor Toggle', e.message);
                }
            });
        } catch (e) {
            Main.notifyError('Monitor Toggle', e.message);
        }
    }

    destroy() {
        if (this._monitorsId) {
            Main.layoutManager.disconnect(this._monitorsId);
            this._monitorsId = 0;
        }
        super.destroy();
    }
});

export default class MonitorToggleExtension extends Extension {
    enable() {
        this._indicator = new Indicator();
        Main.panel.addToStatusArea(this.uuid, this._indicator);
    }

    disable() {
        this._indicator?.destroy();
        this._indicator = null;
    }
}
