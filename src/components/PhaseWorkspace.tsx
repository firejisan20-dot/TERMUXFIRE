import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { ModConfig, PhaseId, PhaseMeta, PreviewTab } from '../types/modding';
import {
  ASCII_PRESETS,
  generateAdaptiveIconXmls,
  generateColorsProperties,
  generateColorsXml,
  generateExtraKeysFiles,
  generateSplashFiles,
  generateThemesXml,
  getActiveBanner,
} from '../utils/patchGenerators';
import { CodeBlock } from './CodeBlock';
import { IconForgePanel } from './IconForgePanel';

interface PhaseWorkspaceProps {
  phase: PhaseMeta;
  phaseIndex: number;
  totalPhases: number;
  config: ModConfig;
  isCompleted: boolean;
  onConfigChange: (patch: Partial<ModConfig>) => void;
  onToggleComplete: (id: PhaseId) => void;
  onSelectPhase: (id: PhaseId) => void;
  onSelectPreviewTab: (tab: PreviewTab) => void;
  phases: PhaseMeta[];
}

export function PhaseWorkspace({
  phase,
  phaseIndex,
  totalPhases,
  config,
  isCompleted,
  onConfigChange,
  onToggleComplete,
  onSelectPhase,
  onSelectPreviewTab,
  phases,
}: PhaseWorkspaceProps) {
  const isCli = config.workflowMode === 'termux-cli';
  const prevPhase = phaseIndex > 0 ? phases[phaseIndex - 1] : null;
  const nextPhase = phaseIndex < phases.length - 1 ? phases[phaseIndex + 1] : null;

  const toggleExtraKeyRow = (
    preset: 'standard' | 'hacking-extended'
  ) => {
    if (preset === 'standard') {
      onConfigChange({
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
      });
    } else {
      onConfigChange({
        extraKeysRow1: [
          { id: 'esc', label: 'ESC', key: 'ESC' },
          { id: 'pipe', label: '|', key: '|' },
          { id: 'slash', label: '/', key: '/' },
          { id: 'dash', label: '-', key: '-' },
          { id: 'up', label: '↑', key: 'UP' },
          { id: 'home', label: 'HOME', key: 'HOME' },
          { id: 'end', label: 'END', key: 'END' },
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
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Phase Header */}
      <div className="rounded-xl border border-[#232329] bg-[#111114] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
              <span className="font-mono text-red-400">
                Phase {phase.index} of 0{totalPhases}
              </span>
              <span aria-hidden="true">·</span>
              <span>Est. {phase.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{isCli ? 'Termux CLI' : 'Apktool M'}</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F6]">
              {phase.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              {phase.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleComplete(phase.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompleted
                ? 'border-red-500 bg-red-600/20 text-red-300'
                : 'border-[#2B2B34] bg-[#18181D] text-[#D4D4D8] hover:border-red-500/60 hover:text-white'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4 text-red-400" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            )}
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </div>

        <div className="mt-4 border-t border-[#1F1F26] pt-3 text-xs text-[#9CA3AF]">
          <span className="font-medium text-[#D4D4D8]">Target files: </span>
          <span className="font-mono text-[#A1A1AA]">
            {phase.targetFiles.join('  ·  ')}
          </span>
        </div>
      </div>

      {/* Phase 01: Environment & Backup */}
      {phase.id === '01-setup' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-red-900/50 bg-[#150D0E] p-4 text-sm text-[#E4E4E7]">
            <h3 className="font-display text-sm font-semibold text-red-400">
              Before You Touch the APK: Signature &amp; Add-on Rule
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D4D4D8]">
              Recompiling <code className="font-mono text-red-300">{config.apkFilename}</code> changes its APK signing certificate. Android blocks installing a newly signed APK over the original Termux Ultimate installation (<code className="font-mono">INSTALL_FAILED_UPDATE_INCOMPATIBLE</code>). Back up your home directory first, uninstall the original APK, and note that any companion plugins (Termux:API, Termux:Boot, Termux:Styling) must also be re-signed with the same <code className="font-mono">{config.keystoreName}</code> key if they share <code className="font-mono">sharedUserId</code>.
            </p>
          </div>

          {isCli ? (
            <>
              <CodeBlock
                title="1. Back up Termux home & $PREFIX + grant storage"
                targetPath="Termux Shell"
                language="bash"
                code={`termux-setup-storage
mkdir -p /sdcard/TermuxBackup
tar -zcf /sdcard/TermuxBackup/termux-home-backup.tar.gz -C /data/data/com.termux/files home
# Copy your Termux Ultimate APK into Termux working directory
mkdir -p ~/apk-workspace && cd ~/apk-workspace
cp /sdcard/Download/${config.apkFilename} .`}
              />
              <CodeBlock
                title="2. Install Java 17, Apktool 2.9.3, and apksigner on Android"
                targetPath="Termux Shell"
                language="bash"
                code={`pkg update && pkg upgrade -y
pkg install openjdk-17 wget apksigner aapt2 -y

# Install Apktool wrapper + jar into $PREFIX/bin
wget -O $PREFIX/bin/apktool https://raw.githubusercontent.com/iBotPeaches/Apktool/master/scripts/linux/apktool
chmod +x $PREFIX/bin/apktool
wget -O $PREFIX/bin/apktool.jar https://bitbucket.org/iBotPeaches/apktool/downloads/apktool_2.9.3.jar

apktool --version && apksigner --version`}
              />
            </>
          ) : (
            <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-3 text-sm text-[#D4D4D8]">
              <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                Apktool M Setup Checklist (GUI on Android)
              </h3>
              <ol className="list-decimal pl-5 space-y-2 text-xs leading-relaxed text-[#A1A1AA]">
                <li>
                  Back up your Termux environment first inside Termux using{' '}
                  <code className="font-mono text-[#E4E4E7]">
                    tar -zcf /sdcard/termux-backup.tar.gz -C /data/data/com.termux/files home
                  </code>.
                </li>
                <li>
                  Open <strong>Apktool M</strong> → Settings → <strong>Decompile / Compile</strong> and enable{' '}
                  <strong>Use AAPT2</strong> (essential for modern Material/AppCompat resources in Termux Ultimate).
                </li>
                <li>
                  Go to Settings → <strong>Sign</strong> and create or select your own custom <code className="font-mono">.jks</code> or <code className="font-mono">.pk8/.x509</code> key (do not leave the default test key if you plan to sign plugins later).
                </li>
                <li>
                  Locate <code className="font-mono">/sdcard/Download/{config.apkFilename}</code> in Apktool M&apos;s file browser.
                </li>
              </ol>
            </div>
          )}
        </div>
      )}

      {/* Phase 02: Decompile APK */}
      {phase.id === '02-decompile' && (
        <div className="space-y-5">
          {isCli ? (
            <CodeBlock
              title="1. Full decompile (includes Smali so you can add SplashActivity & patch ExtraKeysView)"
              targetPath="Termux Shell"
              language="bash"
              code={`cd ~/apk-workspace
apktool d -f ${config.apkFilename} -o ${config.workDir}
ls -la ${config.workDir}`}
            />
          ) : (
            <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-3 text-xs leading-relaxed text-[#A1A1AA]">
              <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                Decompile Inside Apktool M
              </h3>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  Tap <code className="font-mono text-[#E4E4E7]">{config.apkFilename}</code> → choose{' '}
                  <strong>Decompile</strong>.
                </li>
                <li>
                  Keep <strong>Decompile DEX (Smali)</strong> checked so you can wire the ASCII scanline splash screen and customize <code className="font-mono">ExtraKeysView</code> button colors if hardcoded.
                </li>
                <li>
                  Wait for extraction to finish, then open the created <code className="font-mono">{config.workDir}_src</code> folder.
                </li>
              </ol>
            </div>
          )}

          <CodeBlock
            title="2. Discover Termux Ultimate fork resource & class names before editing"
            targetPath="Termux Shell (Works alongside Apktool M too)"
            language="bash"
            code={`# Find exact theme, extra keys, and drawer colors in your fork
grep -rnE "Theme\\.Termux|black_ui|extra_keys|terminal_background" ${config.workDir}/res/values/
grep -rn "ExtraKeysView" ${config.workDir}/res/layout/ ${config.workDir}/smali*/
# Check package name and whether sharedUserId is set
grep -nE "package=|sharedUserId|TermuxActivity" ${config.workDir}/AndroidManifest.xml`}
          />
        </div>
      )}

      {/* Phase 03: Theme & Colors */}
      {phase.id === '03-theme' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#232329] bg-[#131317] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
                Customize Black &amp; Red Palette
              </h3>
              <button
                type="button"
                onClick={() => {
                  onConfigChange({
                    bgHex: '#000000',
                    fgHex: '#FF0000',
                    cursorHex: '#FF0000',
                    surfaceHex: '#0D0000',
                    borderHex: '#CC0000',
                  });
                  onSelectPreviewTab('terminal');
                }}
                className="text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
              >
                Apply #000000 / #FF0000 Preset
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  ['bgHex', 'Background'],
                  ['fgHex', 'Text / Accent'],
                  ['cursorHex', 'Cursor'],
                  ['surfaceHex', 'Drawer / Key Fill'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="block">
                  <span className="mb-1.5 block text-xs text-[#9CA3AF]">
                    {label}
                  </span>
                  <div className="flex items-center gap-2 rounded-lg border border-[#26262E] bg-[#0B0B0D] px-2.5 py-1.5">
                    <input
                      type="color"
                      value={config[field]}
                      onChange={(e) =>
                        onConfigChange({ [field]: e.target.value.toUpperCase() })
                      }
                      className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={config[field]}
                      onChange={(e) =>
                        onConfigChange({ [field]: e.target.value.toUpperCase() })
                      }
                      className="w-full bg-transparent text-xs font-mono text-[#F4F4F6] focus:outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {(() => {
            const colorsXml = generateColorsXml(config);
            const stylesXml = generateThemesXml(config);
            const colorsProps = generateColorsProperties(config);
            return (
              <>
                <CodeBlock
                  title="1. Resource Colors (Merge keys into existing file)"
                  targetPath={colorsXml.targetPath}
                  language={colorsXml.language}
                  code={colorsXml.content}
                  downloadName="colors.xml"
                />
                <CodeBlock
                  title="2. Window, Status Bar & Dialog Theme"
                  targetPath={stylesXml.targetPath}
                  language={stylesXml.language}
                  code={stylesXml.content}
                  downloadName="styles.xml"
                />
                <CodeBlock
                  title="3. Terminal Cell Foreground, Background & Cursor Color"
                  targetPath={colorsProps.targetPath}
                  language={colorsProps.language}
                  code={colorsProps.content}
                  downloadName="colors.properties"
                />
                <div className="rounded-xl border border-[#232329] bg-[#111114] p-4 text-xs leading-relaxed text-[#A1A1AA]">
                  <strong className="text-[#F4F4F6]">Hardcoding terminal colors inside the APK:</strong>{' '}
                  Termux&apos;s terminal emulator reads its default palette from{' '}
                  <code className="font-mono text-[#E4E4E7]">TerminalColorScheme.smali</code> (or{' '}
                  <code className="font-mono text-[#E4E4E7]">TextStyle.smali</code>) when{' '}
                  <code className="font-mono">colors.properties</code> is absent. Search{' '}
                  <code className="font-mono text-red-300">
                    grep -rn &quot;0xff000000\|0xffffffff&quot; {config.workDir}/smali*/com/termux/terminal/
                  </code>{' '}
                  to swap the fallback foreground constant (<code className="font-mono">0xffffffff</code> →{' '}
                  <code className="font-mono">0xffff0000</code>) and cursor constant inside Smali for zero-config fresh installs.
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Phase 04: App Icon */}
      {phase.id === '04-icon' && (
        <div className="space-y-5">
          <IconForgePanel config={config} onChange={onConfigChange} />

          {generateAdaptiveIconXmls(config).map((file) => (
            <CodeBlock
              key={file.id}
              title={file.summary}
              targetPath={file.targetPath}
              language={file.language}
              code={file.content}
            />
          ))}

          <div className="rounded-xl border border-[#232329] bg-[#111114] p-4 text-xs leading-relaxed text-[#A1A1AA]">
            <strong className="text-[#F4F4F6]">Legacy PNG folders:</strong>{' '}
            {isCli
              ? `Copy your exported PNGs into ${config.workDir}/res/mipmap-mdpi/ic_launcher.png through mipmap-xxxhdpi/ic_launcher.png (and ic_launcher_round.png if present in your fork).`
              : `In Apktool M, open res/ → mipmap-xxxhdpi (and mdpi/hdpi/xhdpi/xxhdpi), long-press ic_launcher.png → Replace, and pick the matching PNG you downloaded above.`}
          </div>
        </div>
      )}

      {/* Phase 05: ASCII Scanline Splash Screen */}
      {phase.id === '05-splash' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#232329] bg-[#131317] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
                ASCII Banner &amp; Scanline Animation Designer
              </h3>
              <button
                type="button"
                onClick={() => onSelectPreviewTab('splash')}
                className="text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
              >
                View Live Splash Preview
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['cyber-skull', 'TERMUX Block'],
                  ['crimson-shell', 'Crimson Shell'],
                  ['root-grid', 'Root Grid'],
                  ['custom', 'Custom ASCII'],
                ] as const
              ).map(([presetId, label]) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => {
                    if (presetId !== 'custom') {
                      onConfigChange({
                        asciiBannerPreset: presetId,
                        customAsciiBanner: ASCII_PRESETS[presetId],
                      });
                    } else {
                      onConfigChange({ asciiBannerPreset: 'custom' });
                    }
                    onSelectPreviewTab('splash');
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    config.asciiBannerPreset === presetId
                      ? 'border-red-500 bg-red-600/20 text-white'
                      : 'border-[#26262E] bg-[#0D0D10] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs text-[#9CA3AF]">
                ASCII Art Banner (monospaced)
              </span>
              <textarea
                rows={6}
                value={getActiveBanner(config)}
                onChange={(e) =>
                  onConfigChange({
                    asciiBannerPreset: 'custom',
                    customAsciiBanner: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-[#26262E] bg-[#0B0B0D] p-3 text-xs font-mono text-red-400 focus:border-red-500 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs text-[#9CA3AF]">
                  Boot Subtitle
                </span>
                <input
                  type="text"
                  value={config.splashSubtitle}
                  onChange={(e) =>
                    onConfigChange({ splashSubtitle: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#26262E] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F4F6] focus:border-red-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-[#9CA3AF]">
                  Scanline Sweep ({config.scanlineSpeedSec.toFixed(1)}s)
                </span>
                <input
                  type="range"
                  min={0.8}
                  max={4.0}
                  step={0.2}
                  value={config.scanlineSpeedSec}
                  onChange={(e) =>
                    onConfigChange({
                      scanlineSpeedSec: parseFloat(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-red-600"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-[#9CA3AF]">
                  Splash Delay ({config.splashDurationMs}ms)
                </span>
                <input
                  type="range"
                  min={800}
                  max={2800}
                  step={200}
                  value={config.splashDurationMs}
                  onChange={(e) =>
                    onConfigChange({
                      splashDurationMs: parseInt(e.target.value, 10),
                    })
                  }
                  className="mt-2 w-full accent-red-600"
                />
              </label>
            </div>
          </div>

          {generateSplashFiles(config).map((file) => (
            <CodeBlock
              key={file.id}
              title={file.summary}
              targetPath={file.targetPath}
              language={file.language}
              code={file.content}
            />
          ))}
        </div>
      )}

      {/* Phase 06: Extra Keys & UI Overhaul */}
      {phase.id === '06-extrakeys' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#232329] bg-[#131317] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
                  Extra Keys Matrix Preset
                </h3>
                <p className="text-xs text-[#9CA3AF]">
                  Preserves ESC, CTRL, ALT, TAB, and directional arrow keys with black + red button styling.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleExtraKeyRow('standard');
                    onSelectPreviewTab('terminal');
                  }}
                  className="rounded-lg border border-[#2A2A33] bg-[#0D0D10] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-red-500 cursor-pointer"
                >
                  Standard 14-Key
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleExtraKeyRow('hacking-extended');
                    onSelectPreviewTab('terminal');
                  }}
                  className="rounded-lg border border-red-500/60 bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-950/50 cursor-pointer"
                >
                  Shell Pipe (|) Layout
                </button>
              </div>
            </div>
          </div>

          {generateExtraKeysFiles(config).map((file) => (
            <CodeBlock
              key={file.id}
              title={file.summary}
              targetPath={file.targetPath}
              language={file.language}
              code={file.content}
            />
          ))}

          <CodeBlock
            title="Patch ExtraKeysView Smali button text & active red highlight"
            targetPath={`${config.workDir}/smali*/com/termux/shared/termux/extrakeys/ExtraKeysView.smali`}
            language="bash"
            code={`# Locate ExtraKeysView.smali in your Termux Ultimate fork
grep -rn "ExtraKeysView" ${config.workDir}/smali*/

# Inside ExtraKeysView.smali, look for DEFAULT_BUTTON_TEXT_COLOR / BUTTON_PRESSED_BACKGROUND_COLOR:
#   const v0, -0x1            (0xFFFFFFFF white)  -> change to: const v0, -0x10000    (0xFFFF0000 bright red)
#   const v0, -0x1000000      (0xFF000000 black)  -> keep 0xFF000000 or 0xFF0D0000 for idle key fill
#   const v0, -0x7f7f80       (active gray)       -> change to: const v0, -0xb80000   (0xFF480000 dark crimson)
# Apply @drawable/extra_key_bg on each Button in createButton() or via backgroundTint`}
          />
        </div>
      )}

      {/* Phase 07: Recompile, Sign & Install */}
      {phase.id === '07-sign' && (
        <div className="space-y-5">
          {isCli ? (
            <>
              <CodeBlock
                title="1. Recompile modified APK with AAPT2"
                targetPath="Termux Shell"
                language="bash"
                code={`cd ~/apk-workspace
apktool b --use-aapt2 ${config.workDir} -o unsigned_${config.outputApkName}`}
              />
              <CodeBlock
                title="2. Generate a permanent RSA signing keystore (one-time)"
                targetPath="Termux Shell"
                language="bash"
                code={`keytool -genkey -v \\
  -keystore ${config.keystoreName} \\
  -keyalg RSA -keysize 2048 -validity 10000 \\
  -alias ${config.keystoreAlias}`}
              />
              <CodeBlock
                title="3. Sign with apksigner (v1 + v2 + v3) and verify"
                targetPath="Termux Shell"
                language="bash"
                code={`apksigner sign \\
  --ks ${config.keystoreName} \\
  --ks-key-alias ${config.keystoreAlias} \\
  --v1-signing-enabled true \\
  --v2-signing-enabled true \\
  --v3-signing-enabled true \\
  --out ${config.outputApkName} \\
  unsigned_${config.outputApkName}

apksigner verify --verbose ${config.outputApkName}
cp ${config.outputApkName} /sdcard/Download/`}
              />
            </>
          ) : (
            <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-3 text-xs leading-relaxed text-[#A1A1AA]">
              <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                Recompile &amp; Sign in Apktool M
              </h3>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  Tap your modified folder (<code className="font-mono text-[#E4E4E7]">{config.workDir}_src</code>) → <strong>Build</strong>.
                </li>
                <li>
                  Make sure <strong>Sign APK after build</strong> is enabled and uses your custom <code className="font-mono">{config.keystoreName}</code> keystore.
                </li>
                <li>
                  If AAPT2 reports a missing color reference, check <code className="font-mono">res/values/colors.xml</code> for duplicate <code className="font-mono">&lt;color name=&quot;...&quot;&gt;</code> tags and rebuild.
                </li>
                <li>
                  Tap the resulting <code className="font-mono">*_sign.apk</code> → <strong>Install</strong> (after uninstalling the original Termux Ultimate package first).
                </li>
              </ol>
            </div>
          )}

          <div className="rounded-xl border border-[#232329] bg-[#111114] p-5">
            <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Common Install &amp; Runtime Fixes
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#232329] text-[#9CA3AF]">
                    <th className="pb-2 pr-4 font-medium">Symptom</th>
                    <th className="pb-2 font-medium">Exact Fix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1C22] text-[#D4D4D8]">
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-red-300">
                      App not installed / signature conflict
                    </td>
                    <td className="py-2.5 text-[#A1A1AA]">
                      Uninstall the original Termux Ultimate and any Termux add-ons (Termux:API, Termux:Boot) first, or re-sign those add-ons with the same keystore.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-red-300">
                      aapt2: resource not found
                    </td>
                    <td className="py-2.5 text-[#A1A1AA]">
                      Ensure <code className="font-mono">activity_splash.xml</code>, <code className="font-mono">scanline_sweep.xml</code>, and <code className="font-mono">Theme.Termux.Splash</code> exist before building, and remove duplicate color names in <code className="font-mono">colors.xml</code>.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-red-300">
                      Crash immediately after SplashScreen
                    </td>
                    <td className="py-2.5 text-[#A1A1AA]">
                      Verify <code className="font-mono">TermuxActivity</code> still exists at <code className="font-mono">com.termux.app.TermuxActivity</code> in <code className="font-mono">AndroidManifest.xml</code> (run <code className="font-mono">adb logcat -s AndroidRuntime</code> if debugging via USB).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-red-300">
                      Restoring backed-up packages
                    </td>
                    <td className="py-2.5 text-[#A1A1AA]">
                      Inside your newly installed red-black Termux, run{' '}
                      <code className="font-mono">
                        termux-setup-storage &amp;&amp; tar -zxf /sdcard/TermuxBackup/termux-home-backup.tar.gz -C /data/data/com.termux/files
                      </code>{' '}
                      then <code className="font-mono">termux-reload-settings</code>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between border-t border-[#232329] pt-4">
        {prevPhase ? (
          <button
            type="button"
            onClick={() => onSelectPhase(prevPhase.id)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#26262E] bg-[#131317] px-4 py-2 text-xs font-medium text-[#D4D4D8] hover:border-red-500/50 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {prevPhase.index}. {prevPhase.shortTitle}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextPhase ? (
          <button
            type="button"
            onClick={() => onSelectPhase(nextPhase.id)}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors cursor-pointer"
          >
            <span>
              Next: {nextPhase.index}. {nextPhase.shortTitle}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggleComplete(phase.id)}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isCompleted ? 'All Steps Verified' : 'Finish Guide'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
