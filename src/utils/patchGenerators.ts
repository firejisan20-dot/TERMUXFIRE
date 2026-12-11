import type { IconGlyph, ModConfig, PatchFileSpec, PhaseMeta } from '../types/modding';

export const ASCII_PRESETS: Record<Exclude<ModConfig['asciiBannerPreset'], 'custom'>, string> = {
  'cyber-skull': [
    '  ████████╗███████╗██████╗ ███╗   ███╗██╗   ██╗██╗  ██╗',
    '  ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║   ██║╚██╗██╔╝',
    '     ██║   █████╗  ██████╔╝██╔████╔██║██║   ██║ ╚███╔╝ ',
    '     ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║   ██║ ██╔██╗ ',
    '     ██║   ███████╗██║  ██║██║ ╚═╝ ██║╚██████╔╝██╔╝ ██╗',
    '     ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝',
  ].join('\n'),
  'crimson-shell': [
    '   ____  ____  ___  __  __ _  _ __  __ ',
    '  (_  _)( ___)(  _ \\(  \\/  )( )( )( \\/ )',
    '    )(   )__)  )   / )    (  )()(  )  ( ',
    '   (__) (____)(_)\\_)(_/\\/\\_)(____)(_/\\_)',
    '        [ CRIMSON SHELL EDITION ]       ',
  ].join('\n'),
  'root-grid': [
    '  +-----------------------------------+',
    '  |  // ROOT_SHELL :: TERMUX ULTIMATE |',
    '  |  >> KERNEL HOOKS: ACTIVE          |',
    '  |  >> PALETTE: #000000 / #FF0000    |',
    '  +-----------------------------------+',
  ].join('\n'),
};

export const DEFAULT_CONFIG: ModConfig = {
  workflowMode: 'termux-cli',
  apkFilename: 'Termux-Ultimate.apk',
  workDir: 'termux-mod',
  outputApkName: 'Termux-Ultimate-RedBlack.apk',
  keystoreName: 'termux-mod-key.jks',
  keystoreAlias: 'redblack-mod',
  bgHex: '#000000',
  fgHex: '#FF0000',
  cursorHex: '#FF0000',
  surfaceHex: '#0D0000',
  borderHex: '#CC0000',
  iconGlyph: 'skull-prompt',
  iconLabel: 'Termux',
  asciiBannerPreset: 'custom',
  customAsciiBanner: [
    '     ██╗██╗███████╗ █████╗ ███╗   ██╗',
    '     ██║██║██╔════╝██╔══██╗████╗  ██║',
    '     ██║██║███████╗███████║██╔██╗ ██║',
    '██   ██║██║╚════██║██╔══██║██║╚██╗██║',
    '╚█████╔╝██║███████║██║  ██║██║ ╚████║',
    ' ╚════╝ ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝',
  ].join('\n'),
  splashSubtitle: 'TERMUX ULTIMATE // #FF0000',
  scanlineSpeedSec: 2.0,
  splashDurationMs: 1400,
  extraKeysRow1: [
    { id: 'esc', label: 'ESC', key: 'ESC' },
    { id: 'slash', label: '/', key: '/' },
    { id: 'dash', label: '-', key: '-' },
    { id: 'home', label: 'HOME', key: 'HOME' },
    { id: 'up', label: '↑', key: 'UP' },
    { id: 'end', label: 'END', key: 'END' },
    { id: 'pgup', label: 'PGUP', key: 'PGUP' },
  ],
  extraKeysRow2: [
    { id: 'tab', label: 'TAB', key: 'TAB' },
    { id: 'ctrl', label: 'CTRL', key: 'CTRL', isModifier: true },
    { id: 'alt', label: 'ALT', key: 'ALT', isModifier: true },
    { id: 'left', label: '←', key: 'LEFT' },
    { id: 'down', label: '↓', key: 'DOWN' },
    { id: 'right', label: '→', key: 'RIGHT' },
    { id: 'pgdn', label: 'PGDN', key: 'PGDN' },
  ],
  preserveSharedUserIdNote: true,
  typingSoundEnabled: true,
  phoneAccessDenied: true,
  fileAccessState: 'not-requested',
  terminalStyleMode: 'advanced-mod',
  floatingBubbleEnabled: true,
  aiGuardEnabled: true,
};

export const PHASES: PhaseMeta[] = [
  {
    id: '01-setup',
    index: '01',
    title: 'Environment, Backup & Signing Rules',
    shortTitle: 'Setup & Backup',
    duration: '5 min',
    summary:
      'Prepare Apktool and apksigner directly on Android, back up your existing Termux home directory, and understand signature rules for Termux Ultimate and add-ons.',
    targetFiles: ['$PREFIX/bin/apktool', '$PREFIX/bin/apksigner', '/sdcard/Download/'],
  },
  {
    id: '02-decompile',
    index: '02',
    title: 'Decompile Termux Ultimate APK',
    shortTitle: 'Decompile APK',
    duration: '3 min',
    summary:
      'Unpack resources, AndroidManifest.xml, and Smali classes cleanly, then locate fork-specific theme and Extra Keys definitions.',
    targetFiles: ['AndroidManifest.xml', 'apktool.yml', 'res/', 'smali/'],
  },
  {
    id: '03-theme',
    index: '03',
    title: 'Pure Black & Bright Red Theme Colors',
    shortTitle: 'Theme & Colors',
    duration: '6 min',
    summary:
      'Force pure #000000 backgrounds, #FF0000 foreground text, red cursor, dark status/navigation bars, and matching ~/.termux runtime defaults.',
    targetFiles: [
      'res/values/colors.xml',
      'res/values/styles.xml',
      'res/values/themes.xml',
      '~/.termux/colors.properties',
    ],
  },
  {
    id: '04-icon',
    index: '04',
    title: 'Custom Black & Red App Icon',
    shortTitle: 'App Icon',
    duration: '4 min',
    summary:
      'Generate and drop in a custom hacking-style black-and-red launcher icon for both legacy mipmap PNG folders and Android 8+ adaptive vector XMLs.',
    targetFiles: [
      'res/mipmap-anydpi-v26/ic_launcher.xml',
      'res/drawable/ic_launcher_background.xml',
      'res/drawable/ic_launcher_foreground.xml',
      'res/mipmap-xxxhdpi/ic_launcher.png',
    ],
  },
  {
    id: '05-splash',
    index: '05',
    title: 'ASCII Banner & Scanline Splash Screen',
    shortTitle: 'Splash Screen',
    duration: '8 min',
    summary:
      'Wire a dedicated black-and-red SplashActivity with an ASCII hacker banner, animated CRT scanline sweep, and seamless transition into TermuxActivity.',
    targetFiles: [
      'res/layout/activity_splash.xml',
      'res/anim/scanline_sweep.xml',
      'res/anim/crt_flicker.xml',
      'smali/com/termux/app/SplashActivity.smali',
      'AndroidManifest.xml',
    ],
  },
  {
    id: '06-extrakeys',
    index: '06',
    title: 'Extra Keys Bar & Terminal UI Overhaul',
    shortTitle: 'Extra Keys & UI',
    duration: '6 min',
    summary:
      'Restyle the Extra Keys row with crisp red-bordered black keys, upgrade drawer and toolbar surfaces, and lock in ESC, CTRL, ALT, TAB, and arrow navigation.',
    targetFiles: [
      'res/drawable/extra_key_bg.xml',
      'res/layout/view_terminal_toolbar_extra_keys.xml',
      'res/layout/activity_termux.xml',
      '~/.termux/termux.properties',
    ],
  },
  {
    id: '07-sign',
    index: '07',
    title: 'Recompile, Sign & Install on Android',
    shortTitle: 'Build & Sign',
    duration: '5 min',
    summary:
      'Rebuild with --use-aapt2, generate a signing keystore, sign with v1/v2/v3 signatures via apksigner or Apktool M, verify, and install.',
    targetFiles: ['dist/*.apk', 'termux-mod-key.jks', 'Android Package Installer'],
  },
];

export function getActiveBanner(config: ModConfig): string {
  if (config.asciiBannerPreset === 'custom') {
    return config.customAsciiBanner;
  }
  return ASCII_PRESETS[config.asciiBannerPreset];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "&apos;")
    .replace(/\n/g, '&#10;');
}

export function generateColorsXml(config: ModConfig): PatchFileSpec {
  const content = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- Pure Black & Red Hacking Theme Core Tokens -->
    <color name="colorPrimary">${config.bgHex}</color>
    <color name="colorPrimaryDark">${config.bgHex}</color>
    <color name="colorAccent">${config.fgHex}</color>

    <!-- Terminal & Window Surfaces -->
    <color name="termux_background">${config.bgHex}</color>
    <color name="termux_foreground">${config.fgHex}</color>
    <color name="termux_cursor">${config.cursorHex}</color>
    <color name="black_ui_background">${config.bgHex}</color>
    <color name="black_ui_drawer_background">${config.surfaceHex}</color>
    <color name="black_ui_text_color">${config.fgHex}</color>

    <!-- Extra Keys & Toolbar Accents -->
    <color name="extra_keys_background">${config.bgHex}</color>
    <color name="extra_keys_button_bg">${config.surfaceHex}</color>
    <color name="extra_keys_button_pressed">#380000</color>
    <color name="extra_keys_button_border">${config.borderHex}</color>
    <color name="extra_keys_text">${config.fgHex}</color>

    <!-- Dialogs, Dividers & Selection Handles -->
    <color name="divider_red">#66FF0000</color>
    <color name="selection_highlight">#33FF0000</color>
    <color name="status_bar_black">${config.bgHex}</color>
    <color name="navigation_bar_black">${config.bgHex}</color>
</resources>
`;

  return {
    id: 'colors-xml',
    targetPath: `${config.workDir}/res/values/colors.xml`,
    language: 'xml',
    summary:
      'Add or merge these color entries into res/values/colors.xml (and res/values-night/colors.xml if present in your fork).',
    content,
  };
}

export function generateThemesXml(config: ModConfig): PatchFileSpec {
  const content = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- Base Termux Activity Theme (Black + Red Hacking Style) -->
    <style name="Theme.Termux" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">${config.bgHex}</item>
        <item name="android:colorBackground">${config.bgHex}</item>
        <item name="android:textColorPrimary">${config.fgHex}</item>
        <item name="android:textColorSecondary">#CC0000</item>
        <item name="colorPrimary">${config.bgHex}</item>
        <item name="colorPrimaryDark">${config.bgHex}</color>
        <item name="colorAccent">${config.fgHex}</item>
        <item name="android:statusBarColor">${config.bgHex}</item>
        <item name="android:navigationBarColor">${config.bgHex}</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
        <item name="android:colorControlActivated">${config.fgHex}</item>
        <item name="android:colorControlHighlight">#44FF0000</item>
        <item name="android:textSelectHandle">@drawable/red_select_handle</item>
    </style>

    <!-- Splash Screen Fullscreen Black Theme -->
    <style name="Theme.Termux.Splash" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">${config.bgHex}</item>
        <item name="android:windowFullscreen">true</item>
        <item name="android:statusBarColor">${config.bgHex}</item>
        <item name="android:navigationBarColor">${config.bgHex}</item>
    </style>

    <!-- Black AlertDialogs for Sessions / Settings -->
    <style name="Theme.Termux.Dialog" parent="Theme.AppCompat.Dialog.Alert">
        <item name="android:background">${config.surfaceHex}</item>
        <item name="android:textColorPrimary">${config.fgHex}</item>
        <item name="colorAccent">${config.fgHex}</item>
    </style>
</resources>
`;

  return {
    id: 'styles-xml',
    targetPath: `${config.workDir}/res/values/styles.xml`,
    language: 'xml',
    summary:
      'Merge into res/values/styles.xml (or res/values/themes.xml). Ensures status bar, navigation bar, dialogs, and window background stay pure #000000 with #FF0000 controls.',
    content,
  };
}

export function generateColorsProperties(config: ModConfig): PatchFileSpec {
  const content = `# Termux Terminal Color Scheme (Pure Black + Bright Red)
# Place at ~/.termux/colors.properties AND/OR bundle in assets/ if your fork supports default overrides
background: ${config.bgHex}
foreground: ${config.fgHex}
cursor: ${config.cursorHex}

# Normal 0-7 (Deep crimson & dark charcoal variants for readable ls/git output)
color0: #000000
color1: #FF0000
color2: #CC1111
color3: #FF4422
color4: #990000
color5: #DD0033
color6: #FF2A2A
color7: #E55555

# Bright 8-15 (Aggressive high-contrast red spectrum)
color8: #550000
color9: #FF3333
color10: #FF1A1A
color11: #FF6644
color12: #CC0000
color13: #FF0044
color14: #FF5555
color15: #FF8888
`;

  return {
    id: 'colors-properties',
    targetPath: '~/.termux/colors.properties',
    language: 'properties',
    summary:
      'Termux renders terminal cells via TerminalColorScheme, not Android XML alone. Apply this file inside ~/.termux/colors.properties (or patch TerminalColorScheme.smali defaults) so text and cursor are strictly #FF0000 on #000000.',
    content,
  };
}

export function generateAdaptiveIconXmls(config: ModConfig): PatchFileSpec[] {
  const glyphVectorPath = getGlyphVectorXml(config.iconGlyph, config.fgHex);

  return [
    {
      id: 'ic-launcher-xml',
      targetPath: `${config.workDir}/res/mipmap-anydpi-v26/ic_launcher.xml`,
      language: 'xml',
      summary: 'Adaptive icon manifest binding the pure black background and red vector foreground.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      id: 'ic-launcher-bg-xml',
      targetPath: `${config.workDir}/res/drawable/ic_launcher_background.xml`,
      language: 'xml',
      summary: 'Pure black adaptive icon background with subtle crimson border frame.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${config.bgHex}"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#33FF0000"
        android:strokeWidth="1.5"
        android:pathData="M14,14 L94,14 L94,94 L14,94 Z" />
</vector>
`,
    },
    {
      id: 'ic-launcher-fg-xml',
      targetPath: `${config.workDir}/res/drawable/ic_launcher_foreground.xml`,
      language: 'xml',
      summary: `Red hacking-style foreground vector (${config.iconGlyph}) scaled safely inside Android's 72dp adaptive safe zone.`,
      content: glyphVectorPath,
    },
  ];
}

function getGlyphVectorXml(glyph: IconGlyph, fgHex: string): string {
  if (glyph === 'red-t-bracket') {
    return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Outer Crimson Terminal Bracket Frame -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="${fgHex}"
        android:strokeWidth="4"
        android:pathData="M34,30 L26,30 L26,78 L34,78 M74,30 L82,30 L82,78 L74,78" />
    <!-- Prompt Chevron >_ -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="${fgHex}"
        android:strokeWidth="5"
        android:strokeLineCap="square"
        android:pathData="M38,42 L52,54 L38,66" />
    <path
        android:fillColor="${fgHex}"
        android:pathData="M56,62 L70,62 L70,67 L56,67 Z" />
</vector>
`;
  }

  if (glyph === 'hex-terminal') {
    return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Hexagon Shell Frame -->
    <path
        android:fillColor="#180000"
        android:strokeColor="${fgHex}"
        android:strokeWidth="3.5"
        android:pathData="M54,22 L80,37 L80,71 L54,86 L28,71 L28,37 Z" />
    <!-- Red Prompt Core -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="${fgHex}"
        android:strokeWidth="4.5"
        android:strokeLineCap="round"
        android:pathData="M40,46 L50,54 L40,62" />
    <path
        android:fillColor="${fgHex}"
        android:pathData="M53,59 L67,59 L67,63 L53,63 Z" />
</vector>
`;
  }

  // skull-prompt default
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Angular Cyber Skull Silhouette + Red Terminal Eyes -->
    <path
        android:fillColor="#1A0000"
        android:strokeColor="${fgHex}"
        android:strokeWidth="3.2"
        android:pathData="M54,26 C38,26 30,36 30,49 C30,57 34,63 39,66 L39,77 L69,77 L69,66 C74,63 78,57 78,49 C78,36 70,26 54,26 Z" />
    <!-- Left & Right Visor Eyes -->
    <path
        android:fillColor="${fgHex}"
        android:pathData="M38,47 L49,50 L49,56 L38,54 Z" />
    <path
        android:fillColor="${fgHex}"
        android:pathData="M70,47 L59,50 L59,56 L70,54 Z" />
    <!-- Teeth / Prompt Slits -->
    <path
        android:fillColor="${fgHex}"
        android:pathData="M45,69 L48,69 L48,77 L45,77 Z M52.5,69 L55.5,69 L55.5,77 L52.5,77 Z M60,69 L63,69 L63,77 L60,77 Z" />
</vector>
`;
}

export function generateSplashFiles(config: ModConfig): PatchFileSpec[] {
  const bannerText = escapeXml(getActiveBanner(config));
  const subtitleText = escapeXml(config.splashSubtitle);
  const scanMs = Math.round(config.scanlineSpeedSec * 1000);
  const delayHex = `0x${config.splashDurationMs.toString(16)}`;

  return [
    {
      id: 'activity-splash-xml',
      targetPath: `${config.workDir}/res/layout/activity_splash.xml`,
      language: 'xml',
      summary:
        'Splash screen layout featuring pure #000000 backdrop, monospace #FF0000 ASCII hacker banner, status subtitle, and animated scanline sweep overlay.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/splash_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="${config.bgHex}">

    <!-- Centered ASCII Hacker Banner -->
    <LinearLayout
        android:id="@+id/splash_banner_container"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_gravity="center"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:id="@+id/splash_ascii_banner"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:fontFamily="monospace"
            android:gravity="start"
            android:lineSpacingExtra="2dp"
            android:text="${bannerText}"
            android:textColor="${config.fgHex}"
            android:textSize="9sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/splash_subtitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:fontFamily="monospace"
            android:letterSpacing="0.12"
            android:text="${subtitleText}"
            android:textColor="#CC0000"
            android:textSize="11sp" />
    </LinearLayout>

    <!-- Animated Red CRT Scanline Bar -->
    <View
        android:id="@+id/splash_scanline"
        android:layout_width="match_parent"
        android:layout_height="6dp"
        android:background="#55FF0000" />
</FrameLayout>
`,
    },
    {
      id: 'scanline-sweep-xml',
      targetPath: `${config.workDir}/res/anim/scanline_sweep.xml`,
      language: 'xml',
      summary: 'Smooth vertical CRT scanline sweep animation across the splash screen.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<set xmlns:android="http://schemas.android.com/apk/res/android"
    android:interpolator="@android:anim/linear_interpolator">
    <translate
        android:duration="${scanMs}"
        android:fromYDelta="-10%p"
        android:repeatCount="infinite"
        android:repeatMode="restart"
        android:toYDelta="110%p" />
    <alpha
        android:duration="${Math.round(scanMs / 2)}"
        android:fromAlpha="0.25"
        android:repeatCount="infinite"
        android:repeatMode="reverse"
        android:toAlpha="0.9" />
</set>
`,
    },
    {
      id: 'crt-flicker-xml',
      targetPath: `${config.workDir}/res/anim/crt_flicker.xml`,
      language: 'xml',
      summary: 'Subtle fade-in and CRT flicker animation applied to the ASCII banner container.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<set xmlns:android="http://schemas.android.com/apk/res/android">
    <alpha
        android:duration="420"
        android:fromAlpha="0.0"
        android:toAlpha="1.0" />
    <alpha
        android:startOffset="420"
        android:duration="160"
        android:fromAlpha="1.0"
        android:repeatCount="4"
        android:repeatMode="reverse"
        android:toAlpha="0.78" />
</set>
`,
    },
    {
      id: 'splash-smali',
      targetPath: `${config.workDir}/smali/com/termux/app/SplashActivity.smali`,
      language: 'smali',
      summary: `Minimal Dalvik Smali activity that plays the scanline & flicker animations for ${config.splashDurationMs}ms, then launches TermuxActivity cleanly.`,
      content: `.class public Lcom/termux/app/SplashActivity;
.super Landroid/app/Activity;
.source "SplashActivity.java"

# direct methods
.method public constructor <init>()V
    .locals 0
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 4
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    # Load @layout/activity_splash (replace IDs or resolve via getIdentifier below)
    invoke-virtual {p0}, Lcom/termux/app/SplashActivity;->getResources()Landroid/content/res/Resources;
    move-result-object v0
    invoke-virtual {p0}, Lcom/termux/app/SplashActivity;->getPackageName()Ljava/lang/String;
    move-result-object v1

    const-string v2, "activity_splash"
    const-string v3, "layout"
    invoke-virtual {v0, v2, v3, v1}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v2
    invoke-virtual {p0, v2}, Lcom/termux/app/SplashActivity;->setContentView(I)V

    # Start scanline_sweep on @id/splash_scanline
    const-string v2, "splash_scanline"
    const-string v3, "id"
    invoke-virtual {v0, v2, v3, v1}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v2
    invoke-virtual {p0, v2}, Lcom/termux/app/SplashActivity;->findViewById(I)Landroid/view/View;
    move-result-object v2
    if-eqz v2, :cond_banner

    const-string v3, "scanline_sweep"
    const-string p1, "anim"
    invoke-virtual {v0, v3, p1, v1}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v3
    invoke-static {p0, v3}, Landroid/view/animation/AnimationUtils;->loadAnimation(Landroid/content/Context;I)Landroid/view/animation/Animation;
    move-result-object v3
    invoke-virtual {v2, v3}, Landroid/view/View;->startAnimation(Landroid/view/animation/Animation;)V

    :cond_banner
    # Start crt_flicker on @id/splash_banner_container
    const-string v2, "splash_banner_container"
    const-string v3, "id"
    invoke-virtual {v0, v2, v3, v1}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v2
    invoke-virtual {p0, v2}, Lcom/termux/app/SplashActivity;->findViewById(I)Landroid/view/View;
    move-result-object v2
    if-eqz v2, :cond_delay

    const-string v3, "crt_flicker"
    const-string p1, "anim"
    invoke-virtual {v0, v3, p1, v1}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v3
    invoke-static {p0, v3}, Landroid/view/animation/AnimationUtils;->loadAnimation(Landroid/content/Context;I)Landroid/view/animation/Animation;
    move-result-object v3
    invoke-virtual {v2, v3}, Landroid/view/View;->startAnimation(Landroid/view/animation/Animation;)V

    :cond_delay
    new-instance v0, Landroid/os/Handler;
    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;
    move-result-object v1
    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    new-instance v1, Lcom/termux/app/SplashActivity$1;
    invoke-direct {v1, p0}, Lcom/termux/app/SplashActivity$1;-><init>(Lcom/termux/app/SplashActivity;)V

    const-wide/16 v2, ${delayHex}
    invoke-virtual {v0, v1, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z
    return-void
.end method
`,
    },
    {
      id: 'splash-runnable-smali',
      targetPath: `${config.workDir}/smali/com/termux/app/SplashActivity$1.smali`,
      language: 'smali',
      summary:
        'Companion Runnable class for SplashActivity that opens com.termux.app.TermuxActivity and finishes the splash activity.',
      content: `.class Lcom/termux/app/SplashActivity$1;
.super Ljava/lang/Object;
.implements Ljava/lang/Runnable;

.field final synthetic this$0:Lcom/termux/app/SplashActivity;

.method constructor <init>(Lcom/termux/app/SplashActivity;)V
    .locals 0
    iput-object p1, p0, Lcom/termux/app/SplashActivity$1;->this$0:Lcom/termux/app/SplashActivity;
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    return-void
.end method

.method public run()V
    .locals 3
    new-instance v0, Landroid/content/Intent;
    iget-object v1, p0, Lcom/termux/app/SplashActivity$1;->this$0:Lcom/termux/app/SplashActivity;
    const-class v2, Lcom/termux/app/TermuxActivity;
    invoke-direct {v0, v1, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V
    iget-object v1, p0, Lcom/termux/app/SplashActivity$1;->this$0:Lcom/termux/app/SplashActivity;
    invoke-virtual {v1, v0}, Lcom/termux/app/SplashActivity;->startActivity(Landroid/content/Intent;)V
    iget-object v1, p0, Lcom/termux/app/SplashActivity$1;->this$0:Lcom/termux/app/SplashActivity;
    const/high16 v2, 0x10a0000
    const v0, 0x10a0001
    invoke-virtual {v1, v2, v0}, Lcom/termux/app/SplashActivity;->overridePendingTransition(II)V
    iget-object v1, p0, Lcom/termux/app/SplashActivity$1;->this$0:Lcom/termux/app/SplashActivity;
    invoke-virtual {v1}, Lcom/termux/app/SplashActivity;->finish()V
    return-void
.end method
`,
    },
    {
      id: 'manifest-splash-patch',
      targetPath: `${config.workDir}/AndroidManifest.xml (Launcher Activity Edit)`,
      language: 'xml',
      summary:
        'Move the MAIN / LAUNCHER intent-filter from TermuxActivity to SplashActivity, while keeping TermuxActivity exported="true" for shortcuts and internal intents.',
      content: `<!-- 1. Add SplashActivity as the launcher entry point inside <application> -->
<activity
    android:name="com.termux.app.SplashActivity"
    android:exported="true"
    android:noHistory="true"
    android:theme="@style/Theme.Termux.Splash">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>
</activity>

<!-- 2. On the existing TermuxActivity tag, REMOVE the MAIN/LAUNCHER intent-filter
        and ensure android:exported="true" stays set -->
<activity
    android:name="com.termux.app.TermuxActivity"
    android:configChanges="keyboard|keyboardHidden|orientation|screenSize|screenLayout|smallestScreenSize|uiMode"
    android:exported="true"
    android:label="@string/application_name"
    android:launchMode="singleTask"
    android:resizeableActivity="true"
    android:theme="@style/Theme.Termux" />
`,
    },
  ];
}

export function generateExtraKeysFiles(config: ModConfig): PatchFileSpec[] {
  const row1Keys = config.extraKeysRow1.map((k) => `'${k.key}'`).join(', ');
  const row2Keys = config.extraKeysRow2.map((k) => `'${k.key}'`).join(', ');

  return [
    {
      id: 'extra-key-bg-xml',
      targetPath: `${config.workDir}/res/drawable/extra_key_bg.xml`,
      language: 'xml',
      summary:
        'Custom state-list background drawable for Extra Keys buttons: pure black/crimson fill with crisp 1dp red hairline borders.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Pressed or Sticky Modifier Active (CTRL / ALT) -->
    <item android:state_pressed="true">
        <shape android:shape="rectangle">
            <solid android:color="#3D0000" />
            <stroke android:width="1dp" android:color="${config.fgHex}" />
            <corners android:radius="4dp" />
        </shape>
    </item>
    <item android:state_selected="true">
        <shape android:shape="rectangle">
            <solid android:color="#4D0000" />
            <stroke android:width="1.2dp" android:color="${config.fgHex}" />
            <corners android:radius="4dp" />
        </shape>
    </item>
    <!-- Default Idle Key -->
    <item>
        <shape android:shape="rectangle">
            <solid android:color="${config.surfaceHex}" />
            <stroke android:width="1dp" android:color="#66FF0000" />
            <corners android:radius="4dp" />
        </shape>
    </item>
</selector>
`,
    },
    {
      id: 'extra-keys-layout-xml',
      targetPath: `${config.workDir}/res/layout/view_terminal_toolbar_extra_keys.xml`,
      language: 'xml',
      summary:
        'Applies pure #000000 background to the Extra Keys toolbar row inside the ViewPager.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<com.termux.shared.termux.extrakeys.ExtraKeysView
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/terminal_toolbar_extra_keys"
    style="?android:attr/buttonBarStyle"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="${config.bgHex}"
    android:orientation="horizontal"
    android:paddingLeft="3dp"
    android:paddingRight="3dp"
    android:paddingTop="2dp"
    android:paddingBottom="2dp" />
`,
    },
    {
      id: 'activity-termux-drawer-xml',
      targetPath: `${config.workDir}/res/layout/activity_termux.xml (Key Edits)`,
      language: 'xml',
      summary:
        'Target attributes to edit inside activity_termux.xml so the TerminalView container, toolbar pager, and left session drawer match the #000000 / #FF0000 aesthetic.',
      content: `<!-- Inside res/layout/activity_termux.xml -->
<!-- 1. Set root and DrawerLayout background to pure black -->
<com.termux.app.terminal.TermuxActivityRootView
    android:id="@+id/activity_termux_root_view"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="${config.bgHex}" ... >

<!-- 2. Terminal Toolbar ViewPager (Extra Keys & Text Input bar) -->
<androidx.viewpager.widget.ViewPager
    android:id="@+id/terminal_toolbar_view_pager"
    android:layout_width="match_parent"
    android:layout_height="37.5dp"
    android:background="${config.bgHex}" />

<!-- 3. Left Navigation Drawer (Sessions + New Session / Keyboard buttons) -->
<LinearLayout
    android:id="@+id/left_drawer"
    android:layout_width="240dp"
    android:layout_height="match_parent"
    android:layout_gravity="start"
    android:background="${config.surfaceHex}"
    android:divider="#44FF0000"
    android:showDividers="middle"
    android:orientation="vertical">
    <!-- Set listView divider & button textColor to ${config.fgHex} -->
</LinearLayout>
`,
    },
    {
      id: 'termux-properties-extrakeys',
      targetPath: '~/.termux/termux.properties',
      language: 'properties',
      summary:
        'Configures black UI mode and locks in your customized 2-row Extra Keys matrix (ESC, CTRL, ALT, TAB, Arrow keys, etc.).',
      content: `# Force Termux built-in dark drawer/toolbar UI
use-black-ui = true

# Custom Hacking Extra Keys Bar (2 Rows)
extra-keys = [[${row1Keys}], \\
              [${row2Keys}]]

# Crisp cursor blink & bell behavior
bell-character = vibrate
terminal-cursor-blink-rate = 550
terminal-cursor-style = block
`,
    },
  ];
}

export function generateAutomationScript(config: ModConfig): PatchFileSpec {
  const banner = getActiveBanner(config).replace(/'/g, "'\\''");
  const row1Keys = config.extraKeysRow1.map((k) => `'${k.key}'`).join(', ');
  const row2Keys = config.extraKeysRow2.map((k) => `'${k.key}'`).join(', ');

  const content = `#!/data/data/com.termux/files/usr/bin/bash
# Automated Red & Black Resource Patcher for ${config.apkFilename}
# Run inside Termux AFTER: apktool d ${config.apkFilename} -o ${config.workDir}
set -euo pipefail

MOD_DIR="${config.workDir}"
if [ ! -d "$MOD_DIR/res" ]; then
  echo "[!] Directory '$MOD_DIR/res' not found."
  echo "    Run: apktool d ${config.apkFilename} -o $MOD_DIR"
  exit 1
fi

echo "[*] Creating resource directories..."
mkdir -p "$MOD_DIR/res/values" "$MOD_DIR/res/anim" "$MOD_DIR/res/drawable" "$MOD_DIR/res/layout" "$MOD_DIR/res/mipmap-anydpi-v26"
mkdir -p "$HOME/.termux"

echo "[*] Writing ~/.termux/colors.properties and termux.properties..."
cat > "$HOME/.termux/colors.properties" <<'EOF'
background: ${config.bgHex}
foreground: ${config.fgHex}
cursor: ${config.cursorHex}
color0: #000000
color1: #FF0000
color2: #CC1111
color3: #FF4422
color4: #990000
color5: #DD0033
color6: #FF2A2A
color7: #E55555
color8: #550000
color9: #FF3333
color10: #FF1A1A
color11: #FF6644
color12: #CC0000
color13: #FF0044
color14: #FF5555
color15: #FF8888
EOF

cat > "$HOME/.termux/termux.properties" <<'EOF'
use-black-ui = true
extra-keys = [[${row1Keys}], \\
              [${row2Keys}]]
terminal-cursor-blink-rate = 550
terminal-cursor-style = block
EOF

echo "[*] Writing res/anim/scanline_sweep.xml and crt_flicker.xml..."
cat > "$MOD_DIR/res/anim/scanline_sweep.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<set xmlns:android="http://schemas.android.com/apk/res/android"
    android:interpolator="@android:anim/linear_interpolator">
    <translate
        android:duration="${Math.round(config.scanlineSpeedSec * 1000)}"
        android:fromYDelta="-10%p"
        android:repeatCount="infinite"
        android:repeatMode="restart"
        android:toYDelta="110%p" />
</set>
EOF

cat > "$MOD_DIR/res/anim/crt_flicker.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<set xmlns:android="http://schemas.android.com/apk/res/android">
    <alpha android:duration="420" android:fromAlpha="0.0" android:toAlpha="1.0" />
    <alpha android:startOffset="420" android:duration="160" android:fromAlpha="1.0" android:repeatCount="4" android:repeatMode="reverse" android:toAlpha="0.78" />
</set>
EOF

echo "[*] Writing res/drawable/extra_key_bg.xml..."
cat > "$MOD_DIR/res/drawable/extra_key_bg.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true">
        <shape android:shape="rectangle">
            <solid android:color="#3D0000" />
            <stroke android:width="1dp" android:color="${config.fgHex}" />
            <corners android:radius="4dp" />
        </shape>
    </item>
    <item android:state_selected="true">
        <shape android:shape="rectangle">
            <solid android:color="#4D0000" />
            <stroke android:width="1.2dp" android:color="${config.fgHex}" />
            <corners android:radius="4dp" />
        </shape>
    </item>
    <item>
        <shape android:shape="rectangle">
            <solid android:color="${config.surfaceHex}" />
            <stroke android:width="1dp" android:color="#66FF0000" />
            <corners android:radius="4dp" />
        </shape>
    </item>
</selector>
EOF

echo "[*] Writing adaptive launcher icon XMLs..."
cat > "$MOD_DIR/res/mipmap-anydpi-v26/ic_launcher.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
EOF

cat > "$MOD_DIR/res/drawable/ic_launcher_background.xml" <<'EOF'
${generateAdaptiveIconXmls(config)[1].content.trim()}
EOF

cat > "$MOD_DIR/res/drawable/ic_launcher_foreground.xml" <<'EOF'
${generateAdaptiveIconXmls(config)[2].content.trim()}
EOF

echo "[*] Writing custom red MOTD to $PREFIX/etc/motd..."
cat > "$PREFIX/etc/motd" <<'EOF'
${banner}
${config.splashSubtitle}
EOF

echo ""
echo "[+] Resource files staged in $MOD_DIR!"
echo "    Next steps:"
echo "    1. Merge colors.xml & styles.xml entries (don't overwrite fork-only keys)."
echo "    2. Copy SplashActivity.smali & edit AndroidManifest.xml (Phase 05)."
echo "    3. Build & sign:"
echo "       apktool b --use-aapt2 $MOD_DIR -o unsigned.apk"
echo "       apksigner sign --ks ${config.keystoreName} --ks-key-alias ${config.keystoreAlias} --out ${config.outputApkName} unsigned.apk"
`;

  return {
    id: 'apply-patch-sh',
    targetPath: 'apply_red_black_patch.sh',
    language: 'bash',
    summary:
      'Automated Termux helper script that stages animations, adaptive icons, Extra Keys drawables, and ~/.termux runtime configs safely without clobbering fork-specific colors.xml keys.',
    content,
  };
}
