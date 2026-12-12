// Eyedropper: menu bar colour picker for macOS. No dependencies.
// Shortcut: Control + Option + C. Left-click icon: pick. Right-click icon: menu.
ObjC.import('AppKit');
ObjC.import('Carbon');

// Change the shortcut here. Key codes: A=0 S=1 D=2 C=8 E=14 P=35
// Modifiers: Cmd=0x100 Shift=0x200 Option=0x800 Control=0x1000 (add together)
const KEY = 8, MODS = 0x1000 + 0x800;

ObjC.bindFunction('RegisterEventHotKey', ['int', ['unsigned int', 'unsigned int', 'unsigned long long', 'void *', 'unsigned int', 'void *']]);
ObjC.bindFunction('GetApplicationEventTarget', ['void *', []]);

let item, menu, monitor, sampler = null;

function pick() {
  if (sampler) return; // loupe already open
  sampler = $.NSColorSampler.alloc.init;
  sampler.showSamplerWithSelectionHandler(function (color) {
    sampler = null;
    if (!color || color.isNil()) return; // Esc pressed
    const c = color.colorUsingColorSpace($.NSColorSpace.sRGBColorSpace);
    const hex = '#' + [c.redComponent, c.greenComponent, c.blueComponent]
      .map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
      .join('').toUpperCase();
    const pb = $.NSPasteboard.generalPasteboard;
    pb.clearContents;
    pb.setStringForType($(hex), $.NSPasteboardTypeString);
    // Flash the copied value beside the icon
    item.button.title = $(' ' + hex);
    $.NSTimer.scheduledTimerWithTimeIntervalTargetSelectorUserInfoRepeats(2, delegate, 'clearTitle:', $(), false);
  });
}

ObjC.registerSubclass({
  name: 'EyedropperDelegate',
  methods: {
    'clicked:': {
      types: ['void', ['id']],
      implementation: function () {
        const e = $.NSApp.currentEvent;
        const right = !e.isNil() && (e.type == 4 || (e.modifierFlags & (1 << 18)));
        if (!right) return pick();
        item.menu = menu;
        item.button.performClick($());
        item.menu = $();
      }
    },
    'pick:': { types: ['void', ['id']], implementation: function () { pick(); } },
    'clearTitle:': { types: ['void', ['id']], implementation: function () { item.button.title = $(''); } }
  }
});

let delegate;

function run() {
  const app = $.NSApplication.sharedApplication;
  app.setActivationPolicy(1); // menu bar only, no Dock icon
  delegate = $.EyedropperDelegate.alloc.init;

  menu = $.NSMenu.alloc.init;
  const p = menu.addItemWithTitleActionKeyEquivalent('Pick colour (⌃⌥C)', 'pick:', '');
  p.target = delegate;
  menu.addItem($.NSMenuItem.separatorItem);
  menu.addItemWithTitleActionKeyEquivalent('Quit Eyedropper', 'terminate:', '');

  item = $.NSStatusBar.systemStatusBar.statusItemWithLength(-1);
  const b = item.button;
  b.image = $.NSImage.imageWithSystemSymbolNameAccessibilityDescription('eyedropper', $('Eyedropper'));
  b.imagePosition = 2; // icon left of text
  b.toolTip = $('Pick a colour (⌃⌥C). Right-click for menu.');
  b.target = delegate;
  b.action = 'clicked:';
  b.sendActionOn((1 << 2) | (1 << 4)); // left up, right up

  const ref = $.NSMutableData.dataWithLength(16);
  const err = $.RegisterEventHotKey(KEY, MODS, 1, $.GetApplicationEventTarget(), 0, ref.mutableBytes);
  if (err) console.log('Shortcut unavailable, error ' + err);

  // The shortcut arrives as a system event (type 14, subtype 6)
  monitor = $.NSEvent.addLocalMonitorForEventsMatchingMaskHandler(1 << 14, function (e) {
    if (e.subtype == 6) pick();
    return e;
  });

  app.run;
}
