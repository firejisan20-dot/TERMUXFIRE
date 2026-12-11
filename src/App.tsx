import { useEffect, useState } from 'react';
import { CheckCircle2, Terminal, WifiOff } from 'lucide-react';
import { CodeBlock } from './components/CodeBlock';
import { ConfigBar } from './components/ConfigBar';
import { KotlinProjectExplorer } from './components/KotlinProjectExplorer';
import { PhaseWorkspace } from './components/PhaseWorkspace';
import { PhoneSimulator } from './components/PhoneSimulator';
import { TopBar } from './components/TopBar';
import { useOnlineStatus } from './hooks/usePWAInstall';
import type {
  ModConfig,
  PhaseId,
  PreviewTab,
  WorkspaceSection,
} from './types/modding';
import { generateProjectScaffoldScript } from './utils/androidProjectData';
import { downloadTextFile } from './utils/iconCanvas';
import {
  DEFAULT_CONFIG,
  generateAutomationScript,
  PHASES,
} from './utils/patchGenerators';

const CONFIG_STORAGE_KEY = 'termux_mod_forge_config_v1';
const PROGRESS_STORAGE_KEY = 'termux_mod_forge_progress_v1';

export default function App() {
  const [config, setConfig] = useState<ModConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore corrupt storage
    }
    return DEFAULT_CONFIG;
  });

  const [completedPhases, setCompletedPhases] = useState<PhaseId[]>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as PhaseId[];
      }
    } catch {
      // Ignore corrupt storage
    }
    return [];
  });

  const [activeSection, setActiveSection] =
    useState<WorkspaceSection>('kotlin-studio');
  const [activePhaseId, setActivePhaseId] = useState<PhaseId>('01-setup');
  const [activePreviewTab, setActivePreviewTab] =
    useState<PreviewTab>('terminal');
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(completedPhases)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [completedPhases]);

  const handleConfigChange = (patch: Partial<ModConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  const handleSelectPhase = (id: PhaseId) => {
    setActivePhaseId(id);
    if (id === '04-icon') {
      setActivePreviewTab('launcher');
    } else if (id === '05-splash') {
      setActivePreviewTab('splash');
    } else if (id === '03-theme' || id === '06-extrakeys') {
      setActivePreviewTab('terminal');
    }
    document
      .getElementById('workbench-main')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleComplete = (id: PhaseId) => {
    setCompletedPhases((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isOnline = useOnlineStatus();

  const handleDownloadAndroidProject = () => {
    const script = generateProjectScaffoldScript(config);
    downloadTextFile('create_termux_ultimate_project.sh', script);
    setExportToast('Downloaded create_termux_ultimate_project.sh');
    window.setTimeout(() => setExportToast(null), 2600);
  };

  const handleExportPrimary = () => {
    if (activeSection === 'kotlin-studio') {
      handleDownloadAndroidProject();
    } else {
      const script = generateAutomationScript(config);
      downloadTextFile('apply_red_black_patch.sh', script.content);
      setExportToast('Downloaded apply_red_black_patch.sh');
      window.setTimeout(() => setExportToast(null), 2600);
    }
  };

  const activeIndex = PHASES.findIndex((p) => p.id === activePhaseId);
  const activePhase = PHASES[activeIndex] ?? PHASES[0];
  const automationScript = generateAutomationScript(config);

  return (
    <div id="top" className="min-h-screen bg-[#0B0B0D] text-[#F4F4F6]">
      <TopBar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onSelectPhase={handleSelectPhase}
        onExportScript={handleExportPrimary}
        onDownloadAndroidProject={handleDownloadAndroidProject}
      />

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-lg border border-red-500/60 bg-[#1B0709] px-3.5 py-2 text-xs font-medium text-red-200 shadow-lg"
        >
          <WifiOff className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
          <span>Offline Mode — Cached workbench active</span>
        </div>
      )}

      {exportToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-red-500/60 bg-[#171112] px-4 py-2.5 text-xs font-medium text-red-200 shadow-xl"
        >
          {exportToast}
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
        {/* Compact Editorial Intro + Section Switcher */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1E1E24] pb-5">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-medium text-red-400">
              Termux Ultimate · Android Kotlin &amp; Jetpack Compose + Apktool Workbench
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance">
              {activeSection === 'kotlin-studio'
                ? 'Termux Ultimate Android Studio & APK Builder'
                : 'Pure Black & Red Termux APK Workbench'}
            </h1>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              {activeSection === 'kotlin-studio'
                ? 'Complete Kotlin + Jetpack Compose architecture with Pure Black & Blood Red UI, ASCII scanline splash, mechanical typing audio, Permission Control Panel, and Gemini AI Helper.'
                : 'Decompile your existing Termux Ultimate APK directly on Android, patch theme XMLs, Extra Keys, icons, and splash screen, then recompile and sign with apksigner.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Workspace mode"
            className="inline-flex rounded-lg border border-[#26262E] bg-[#141418] p-1 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'kotlin-studio'}
              onClick={() => setActiveSection('kotlin-studio')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeSection === 'kotlin-studio'
                  ? 'bg-red-600 text-white'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Kotlin Android App
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'apktool-guide'}
              onClick={() => setActiveSection('apktool-guide')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeSection === 'apktool-guide'
                  ? 'bg-red-600 text-white'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              APK Modding Guide
            </button>
          </div>
        </section>

        {/* Parameters & Workflow Switcher */}
        <ConfigBar
          config={config}
          onChange={handleConfigChange}
          onReset={handleReset}
        />

        {activeSection === 'kotlin-studio' ? (
          <section
            id="workbench-main"
            className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start"
          >
            <div className="min-w-0">
              <KotlinProjectExplorer config={config} />
            </div>
            <div className="xl:sticky xl:top-20">
              <PhoneSimulator
                config={config}
                activeTab={activePreviewTab}
                onTabChange={setActivePreviewTab}
                onConfigChange={handleConfigChange}
              />
            </div>
          </section>
        ) : (
          <section
            id="workbench-main"
            className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_360px] gap-6 items-start"
          >
            {/* Left Phase Navigation Sidebar */}
            <nav
              aria-label="Modding phases"
              className="rounded-xl border border-[#232329] bg-[#111114] p-3 lg:sticky lg:top-20"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="text-xs font-semibold text-[#F4F4F6]">
                  Modding Steps
                </span>
                <span className="font-mono text-xs text-[#9CA3AF]">
                  {Math.round((completedPhases.length / PHASES.length) * 100)}%
                </span>
              </div>

              <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-[#1F1F26]">
                <div
                  className="h-full bg-red-600 transition-all duration-200"
                  style={{
                    width: `${(completedPhases.length / PHASES.length) * 100}%`,
                  }}
                />
              </div>

              <ul className="space-y-1">
                {PHASES.map((phase) => {
                  const isActive = phase.id === activePhaseId;
                  const done = completedPhases.includes(phase.id);
                  return (
                    <li key={phase.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectPhase(phase.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-red-600/15 text-[#F4F4F6] border border-red-500/40'
                            : 'text-[#A1A1AA] hover:bg-[#18181D] hover:text-white border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-mono text-[11px] shrink-0 ${
                              isActive
                                ? 'text-red-400 font-semibold'
                                : 'text-[#71717A]'
                            }`}
                          >
                            {phase.index}
                          </span>
                          <span className="truncate font-medium">
                            {phase.shortTitle}
                          </span>
                        </div>
                        {done && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-red-400 shrink-0"
                            aria-label="Completed"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Center Phase Content */}
            <div className="min-w-0 space-y-6">
              <PhaseWorkspace
                phase={activePhase}
                phaseIndex={activeIndex}
                totalPhases={PHASES.length}
                config={config}
                isCompleted={completedPhases.includes(activePhase.id)}
                onConfigChange={handleConfigChange}
                onToggleComplete={handleToggleComplete}
                onSelectPhase={handleSelectPhase}
                onSelectPreviewTab={setActivePreviewTab}
                phases={PHASES}
              />

              <section
                id="automation-bundle"
                className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <Terminal
                    className="h-4 w-4 text-red-400"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                    One-Command Termux Resource Stager
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-[#A1A1AA]">
                  After running{' '}
                  <code className="font-mono text-[#E4E4E7]">
                    apktool d {config.apkFilename} -o {config.workDir}
                  </code>
                  , run this generated script inside Termux to automatically
                  write your animations, adaptive icons, Extra Keys drawable,
                  MOTD banner, and{' '}
                  <code className="font-mono text-[#E4E4E7]">~/.termux/</code>{' '}
                  color configs.
                </p>
                <CodeBlock
                  title="Generated Termux Patch Script"
                  targetPath={automationScript.targetPath}
                  language={automationScript.language}
                  code={automationScript.content}
                  downloadName="apply_red_black_patch.sh"
                />
              </section>
            </div>

            {/* Right Live Phone Simulator */}
            <div className="lg:col-span-2 xl:col-span-1 xl:sticky xl:top-20">
              <PhoneSimulator
                config={config}
                activeTab={activePreviewTab}
                onTabChange={setActivePreviewTab}
                onConfigChange={handleConfigChange}
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
