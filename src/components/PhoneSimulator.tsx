import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  FileCode2,
  Flame,
  FolderOpen,
  Menu,
  Minimize2,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Terminal as TerminalIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ModConfig, PreviewTab } from '../types/modding';
import { renderIconToCanvas } from '../utils/iconCanvas';
import { getActiveBanner } from '../utils/patchGenerators';
import { playMechanicalKeySound } from '../utils/typingSound';

interface PhoneSimulatorProps {
  config: ModConfig;
  activeTab: PreviewTab;
  onTabChange: (tab: PreviewTab) => void;
  onConfigChange: (patch: Partial<ModConfig>) => void;
}

interface AiHelperResult {
  diagnosis: string;
  fixedCommands: string[];
  steps: string[];
}

interface CommandFeedItem {
  id: string;
  command: string;
  status: 'DONE' | 'RUNNING' | 'ERROR';
  progress: number;
  detail: string;
}

const INITIAL_BUGGY_APP_PY = `# Termux Ultimate Project Script
def boot_project():
    cwd = os.getcwd()
    pritn(f"Server active in {cwd}")

boot_project()`;

const SAMPLE_HISTORY = [
  { cmd: 'pkg update -y', out: 'All packages are up to date.' },
  { cmd: 'ls -la', out: 'app.py   requirements.txt   .termux/' },
];

const INITIAL_FEED: CommandFeedItem[] = [
  { id: 'c1', command: 'pkg update -y', status: 'DONE', progress: 100, detail: 'Updated 18 packages' },
  { id: 'c2', command: 'pip install requests', status: 'DONE', progress: 100, detail: 'Installed requests-2.32.3' },
  { id: 'c3', command: 'pkg upgrade -y', status: 'RUNNING', progress: 48, detail: 'Unpacking python (3.12.6)...' },
];

const AI_QUICK_ISSUES = [
  'pkg update fails with 404 Repository not found',
  'Permission denied accessing /sdcard/Download',
  'dpkg was interrupted, run dpkg --configure -a',
];

export function PhoneSimulator({
  config,
  activeTab,
  onTabChange,
  onConfigChange,
}: PhoneSimulatorProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showFirstLaunchModal, setShowFirstLaunchModal] = useState(false);
  const [ctrlActive, setCtrlActive] = useState(false);
  const [altActive, setAltActive] = useState(false);
  const [inputLine, setInputLine] = useState('python3 app.py');
  const [history, setHistory] = useState(SAMPLE_HISTORY);
  const [splashKey, setSplashKey] = useState(0);
  const [bootingToTerm, setBootingToTerm] = useState(false);

  // Simulated Project File & Auto-Heal Loop state
  const [projectFileCode, setProjectFileCode] = useState(INITIAL_BUGGY_APP_PY);
  const [autoFixLogs, setAutoFixLogs] = useState<string[]>([]);
  const [autoFixing, setAutoFixing] = useState(false);
  const [showFileEditor, setShowFileEditor] = useState(false);

  // Automatic Error Detection Allow / Deny Modal
  const [pendingErrorPopup, setPendingErrorPopup] = useState<{
    filename?: string;
    command: string;
    output: string;
  } | null>(null);

  // Live Command Feed & Floating Home Bubble
  const [commandFeed, setCommandFeed] = useState<CommandFeedItem[]>(INITIAL_FEED);
  const [bubbleExpanded, setBubbleExpanded] = useState(true);
  const [showAiFloatingCard, setShowAiFloatingCard] = useState(false);

  // MT Manager Folder Path & Auto-Detected Main Entry Files
  const [workspacePath, setWorkspacePath] = useState('/sdcard/Download/my_bot');
  const [showPathBar, setShowPathBar] = useState(false);
  const [pathDraft, setPathDraft] = useState('/sdcard/Download/my_bot');

  // AI Helper state
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiHelperResult | null>(null);

  const iconCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (iconCanvasRef.current) {
      renderIconToCanvas(
        iconCanvasRef.current,
        144,
        config.iconGlyph,
        config.bgHex,
        config.fgHex
      );
    }
  }, [config.iconGlyph, config.bgHex, config.fgHex, activeTab]);

  // Keep running background command progressing smoothly
  useEffect(() => {
    const hasRunning = commandFeed.some((c) => c.status === 'RUNNING');
    if (!hasRunning) return;
    const timer = window.setInterval(() => {
      setCommandFeed((prev) =>
        prev.map((item) => {
          if (item.status !== 'RUNNING') return item;
          const nextProg = item.progress + 8;
          if (nextProg >= 100) {
            return {
              ...item,
              progress: 100,
              status: 'DONE',
              detail: 'Completed cleanly (exit 0)',
            };
          }
          return {
            ...item,
            progress: nextProg,
            detail:
              nextProg > 75
                ? 'Verifying checksums & linking...'
                : 'Executing tasks in background...',
          };
        })
      );
    }, 1500);
    return () => window.clearInterval(timer);
  }, [commandFeed]);

  const triggerClickSound = (variant: 'normal' | 'modifier' | 'enter' = 'normal') => {
    if (config.typingSoundEnabled) {
      playMechanicalKeySound(variant);
    }
  };

  const evaluatePythonFile = (code: string): { ok: boolean; output: string } => {
    const usesOs = code.includes('os.');
    const hasImportOs = /^\s*import\s+os\b/m.test(code);
    if (usesOs && !hasImportOs) {
      return {
        ok: false,
        output: `Traceback (most recent call last):\n  File "app.py", line 3, in boot_project\n    cwd = os.getcwd()\nNameError: name 'os' is not defined`,
      };
    }
    if (/\bpritn\s*\(/.test(code)) {
      return {
        ok: false,
        output: `Traceback (most recent call last):\n  File "app.py", line 4, in boot_project\n    pritn(f"Server active in {cwd}")\nNameError: name 'pritn' is not defined`,
      };
    }
    return {
      ok: true,
      output: `Server active in /data/data/com.termux/files/home\n[EXIT 0] Project running cleanly.`,
    };
  };

  const pushFeedCommand = (
    command: string,
    status: 'DONE' | 'RUNNING' | 'ERROR',
    progress: number,
    detail: string
  ) => {
    setCommandFeed((prev) => [
      ...prev.slice(-3),
      { id: `${Date.now()}-${Math.random()}`, command, status, progress, detail },
    ]);
  };

  const handleExtraKeyClick = (key: string, isModifier?: boolean) => {
    triggerClickSound(isModifier ? 'modifier' : 'normal');
    if (key === 'CTRL' || (isModifier && key === 'CTRL')) {
      setCtrlActive((prev) => !prev);
      return;
    }
    if (key === 'ALT' || (isModifier && key === 'ALT')) {
      setAltActive((prev) => !prev);
      return;
    }
    if (key === 'ESC') {
      setInputLine('');
      setCtrlActive(false);
      setAltActive(false);
      return;
    }
    if (key === 'TAB') {
      setInputLine((prev) => (prev.endsWith(' ') ? `${prev}app.py` : `${prev} `));
      return;
    }
    if (key === 'UP') {
      setInputLine('python3 app.py');
      return;
    }
    if (key === 'DOWN') {
      setInputLine('pkg upgrade -y');
      return;
    }
    if (key === 'HOME') {
      setInputLine('cd ~ && ls -la');
      return;
    }
    if (key === 'END') {
      runSimulatedCommand();
      return;
    }
    if (key === '/' || key === '-' || key === '|') {
      setInputLine((prev) => `${prev}${key}`);
      return;
    }
    if (ctrlActive && key === 'LEFT') {
      setInputLine('');
      setCtrlActive(false);
    }
  };

  const runSimulatedCommand = (overrideCmd?: string) => {
    triggerClickSound('enter');
    const trimmed = (overrideCmd ?? inputLine).trim();
    if (!trimmed) return;

    let output = `Executed: ${trimmed}`;
    let isError = false;
    let failedFile: string | undefined;

    if (trimmed.startsWith('clear')) {
      setHistory([]);
      setInputLine('');
      return;
    }

    if (trimmed.includes('app.py')) {
      const evalRes = evaluatePythonFile(projectFileCode);
      output = evalRes.output;
      isError = !evalRes.ok;
      failedFile = 'app.py';
      pushFeedCommand(
        trimmed,
        evalRes.ok ? 'DONE' : 'ERROR',
        evalRes.ok ? 100 : 35,
        evalRes.ok ? 'Project active on Termux' : 'Traceback error in app.py'
      );
    } else if (trimmed.includes('main.py')) {
      output = `Loaded workspace: ${workspacePath}\n[main.py] Worker started cleanly (PID 4821 · EXIT 0)`;
      pushFeedCommand(trimmed, 'DONE', 100, `Running main.py in ${workspacePath}`);
    } else if (trimmed.includes('json.py')) {
      output = `Loaded workspace: ${workspacePath}\n[json.py] Parsed JSON config & schema OK (EXIT 0)`;
      pushFeedCommand(trimmed, 'DONE', 100, `Executed json.py in ${workspacePath}`);
    } else if (trimmed.includes('requirements.txt')) {
      output = 'Requirement already satisfied: requests, colorama, flask\nDone.';
      pushFeedCommand(trimmed, 'DONE', 100, 'Dependencies ready');
    } else if (trimmed === 'ls -la' || trimmed.endsWith('ls -la')) {
      output = `drwxrwx---  main.py   app.py   json.py   requirements.txt`;
      pushFeedCommand(trimmed, 'DONE', 100, 'Listed workspace');
    } else if (
      trimmed.includes('broken') ||
      trimmed.includes('fail') ||
      trimmed.includes('error') ||
      trimmed.startsWith('rm /root')
    ) {
      output = `E: Unable to locate package ${trimmed.split(' ').pop() || 'target'}\nProcess completed (code 100)`;
      isError = true;
      pushFeedCommand(trimmed, 'ERROR', 20, 'Exit code 100');
    } else if (trimmed.includes('pkg upgrade')) {
      output = 'Started background job: pkg upgrade -y (minimize to monitor on Home)';
      pushFeedCommand(trimmed, 'RUNNING', 22, 'Downloading packages...');
    } else if (trimmed.includes('pkg') || trimmed.includes('termux-change-repo')) {
      output = 'Checking mirrors...\napksigner/stable 0.9 aarch64\nopenjdk-17/stable 17.0.12 aarch64';
      pushFeedCommand(trimmed, 'DONE', 100, 'Mirror sync OK');
    } else if (trimmed.includes('termux-setup-storage')) {
      if (config.fileAccessState === 'not-requested') {
        output = 'Permission denied: /sdcard (Manage File Access required)';
        isError = true;
        pushFeedCommand(trimmed, 'ERROR', 0, 'Storage denied');
      } else {
        output = 'Symlink ~/storage -> /storage/emulated/0 created.';
        pushFeedCommand(trimmed, 'DONE', 100, 'Storage mounted');
      }
    } else {
      pushFeedCommand(trimmed, 'DONE', 100, 'Completed');
    }

    setHistory((prev) => [...prev.slice(-3), { cmd: trimmed, out: output }]);
    if (!overrideCmd) {
      setInputLine('');
    }
    setCtrlActive(false);
    setAltActive(false);

    if (isError && config.aiGuardEnabled) {
      setPendingErrorPopup({ filename: failedFile, command: trimmed, output });
    }
  };

  // Automatic File Repair + Re-Run Loop (up to 3 cycles)
  const runAutoFixAndRerunLoop = async (
    filename: string,
    command: string,
    initialError: string
  ) => {
    setAutoFixing(true);
    setAutoFixLogs([`[AI] Inspecting ${filename} for errors...`]);
    onTabChange('ai-helper');

    let workingCode = projectFileCode;
    let workingError = initialError;

    for (let cycle = 1; cycle <= 3; cycle++) {
      setAutoFixLogs((prev) => [
        ...prev,
        `[Cycle ${cycle}/3] Sending ${filename} + traceback to Gemini...`,
      ]);

      try {
        const resp = await fetch('/api/ai-fix-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename,
            fileContent: workingCode,
            command,
            errorOutput: workingError,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setAutoFixLogs((prev) => [...prev, `[!] ${data.error || 'AI request failed'}`]);
          setAiError(data.error || 'AI Auto-Fix failed.');
          break;
        }

        workingCode = data.fixedFileContent || workingCode;
        setProjectFileCode(workingCode);
        setAutoFixLogs((prev) => [
          ...prev,
          `[Patched] ${data.diagnosis}`,
          `[Re-Run] $ ${data.nextCommand || command}`,
        ]);

        const retest = evaluatePythonFile(workingCode);
        setHistory((prev) => [
          ...prev.slice(-3),
          { cmd: data.nextCommand || command, out: retest.output },
        ]);

        if (retest.ok) {
          pushFeedCommand(
            data.nextCommand || command,
            'DONE',
            100,
            'Auto-fixed by AI & running cleanly'
          );
          setAutoFixLogs((prev) => [
            ...prev,
            `[Success] ${filename} fixed and running cleanly!`,
          ]);
          break;
        } else {
          workingError = retest.output;
          setAutoFixLogs((prev) => [
            ...prev,
            `[Next Error Found] Retrying fix automatically...`,
          ]);
        }
      } catch {
        setAutoFixLogs((prev) => [...prev, `[!] Network error reaching /api/ai-fix-file`]);
        break;
      }
    }

    setAutoFixing(false);
  };

  const handleAskAiHelper = async (customPrompt?: string) => {
    const query = (customPrompt ?? aiQuery).trim();
    if (!query) return;
    if (customPrompt) {
      setAiQuery(customPrompt);
    }
    setAiLoading(true);
    setAiError(null);

    try {
      const lastEntry = history[history.length - 1];
      const resp = await fetch('/api/ai-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          lastCommand: lastEntry?.cmd ?? '',
          lastError: lastEntry?.out ?? '',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAiError(data.error || 'Unable to reach AI Helper.');
      } else {
        setAiResult(data as AiHelperResult);
      }
    } catch {
      setAiError('Network error calling /api/ai-helper.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleMinimizeToHome = () => {
    setBubbleExpanded(true);
    if (!commandFeed.some((c) => c.status === 'RUNNING')) {
      pushFeedCommand('pkg upgrade -y', 'RUNNING', 28, 'Updating Termux packages...');
    }
    onTabChange('launcher');
  };

  const handleReplaySplash = () => {
    setSplashKey((k) => k + 1);
    setBootingToTerm(true);
    window.setTimeout(() => {
      setBootingToTerm(false);
    }, Math.min(config.splashDurationMs + 300, 2200));
  };

  const bannerLines = getActiveBanner(config);
  const activeRunningItem =
    commandFeed.find((c) => c.status === 'RUNNING') ??
    commandFeed[commandFeed.length - 1];

  const getWorkspaceMainFiles = (rawPath: string) => {
    const clean = rawPath.trim();
    const baseEntries = ['main.py', 'app.py', 'json.py'];
    const maybeFile = clean.split('/').pop() || '';
    if (/\.(py|js|sh)$/i.test(maybeFile) && !baseEntries.includes(maybeFile)) {
      return [maybeFile, ...baseEntries.slice(0, 2)];
    }
    if (clean.toLowerCase().includes('node') || clean.toLowerCase().includes('web')) {
      return ['main.py', 'index.js', 'app.py'];
    }
    return baseEntries;
  };

  const detectedMainFiles = getWorkspaceMainFiles(workspacePath);
  const easyCommandTools = [
    { label: 'ls -la', cmd: 'ls -la' },
    { label: 'pip reqs', cmd: 'pip install -r requirements.txt' },
    { label: 'pkg up', cmd: 'pkg update -y' },
    { label: 'clear', cmd: 'clear' },
  ];

  return (
    <aside
      className="rounded-xl border border-red-900/60 bg-[#0E0B0C] p-4"
      style={{ boxShadow: '0 0 36px rgba(220, 38, 38, 0.14)' }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-red-500" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Termux Ultimate Simulator
            </h2>
          </div>
          <p className="text-xs text-[#9CA3AF]">
            {config.bgHex} · {config.fgHex} ·{' '}
            {config.typingSoundEnabled ? 'Tuk Sound On' : 'Muted'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !config.typingSoundEnabled;
            onConfigChange({ typingSoundEnabled: next });
            if (next) playMechanicalKeySound('normal');
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-red-900/60 bg-[#180C0E] px-2.5 py-1 text-[11px] font-medium text-red-200 hover:border-red-500 hover:text-white cursor-pointer"
          title="Toggle mechanical typing sound"
        >
          {config.typingSoundEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-red-400" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#71717A]" />
          )}
          <span>{config.typingSoundEnabled ? 'Tuk Sound' : 'Muted'}</span>
        </button>
      </div>

      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label="Phone simulator screen"
        className="mb-3 grid grid-cols-5 gap-1 rounded-lg border border-red-950/80 bg-[#140B0D] p-1"
      >
        {(
          [
            ['terminal', 'Term'],
            ['ai-helper', 'AI'],
            ['splash', 'Splash'],
            ['settings', 'Perms'],
            ['launcher', 'Home'],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => onTabChange(tab)}
            className={`rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab
                ? 'bg-gradient-to-r from-red-700 to-red-500 text-white shadow-sm shadow-red-900/60'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Fiery Obsidian Android Device Bezel */}
      <div
        className="mx-auto w-full max-w-[340px] rounded-[28px] border-2 border-red-700/70 bg-[#050203] p-2.5"
        style={{ boxShadow: '0 0 28px rgba(255, 0, 0, 0.22)' }}
      >
        {/* Android Status Bar */}
        <div
          className="flex items-center justify-between rounded-t-[20px] px-4 py-1.5 text-[10px] font-mono border-b border-red-950/60"
          style={{
            backgroundColor: config.bgHex,
            color: activeTab === 'launcher' ? '#FCA5A5' : config.fgHex,
          }}
        >
          <span>01:25</span>
          <span className="h-2 w-12 rounded-full bg-[#1C080A] border border-red-900/50" aria-hidden="true" />
          <span>{config.phoneAccessDenied ? 'NO PHONE' : 'LTE'}</span>
        </div>

        {/* Viewport Area */}
        <div className="relative h-[510px] overflow-hidden rounded-b-[20px]">
          {/* Automatic Error Detection Allow / Deny Popup */}
          {pendingErrorPopup && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-4">
              <div
                className="w-full rounded-xl border-2 p-4 space-y-3 font-mono"
                style={{
                  backgroundColor: config.surfaceHex,
                  borderColor: config.fgHex,
                  color: config.fgHex,
                  boxShadow: '0 0 24px rgba(255, 0, 0, 0.35)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    {pendingErrorPopup.filename
                      ? `Error in ${pendingErrorPopup.filename}`
                      : 'Command Error Detected'}
                  </span>
                </div>
                <pre className="max-h-24 overflow-auto rounded border border-red-900/60 bg-black p-2 text-[9.5px] text-red-300">
                  {pendingErrorPopup.output}
                </pre>
                <p className="text-[10.5px] leading-relaxed opacity-95">
                  {pendingErrorPopup.filename
                    ? `Error found in ${pendingErrorPopup.filename}. Should AI fix this file and re-run it automatically, or will you fix it yourself?`
                    : 'Command error detected. Should AI analyze and fix this issue, or will you fix it yourself?'}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const err = pendingErrorPopup;
                      setPendingErrorPopup(null);
                      if (err.filename) {
                        runAutoFixAndRerunLoop(err.filename, err.command, err.output);
                      } else {
                        onTabChange('ai-helper');
                        handleAskAiHelper(
                          `Command "${err.command}" failed:\n${err.output}`
                        );
                      }
                    }}
                    className="rounded-md py-2 text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: config.fgHex,
                      color: config.bgHex,
                    }}
                  >
                    Allow (AI Fix)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingErrorPopup(null)}
                    className="rounded-md border py-2 text-[11px] font-semibold cursor-pointer"
                    style={{
                      borderColor: config.fgHex,
                      color: config.fgHex,
                    }}
                  >
                    Deny (Fix Myself)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* First-Launch Permission Control Modal */}
          {showFirstLaunchModal && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-4">
              <div
                className="w-full rounded-xl border-2 p-4 space-y-3 font-mono"
                style={{
                  backgroundColor: config.surfaceHex,
                  borderColor: config.fgHex,
                  color: config.fgHex,
                }}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Shield className="h-4 w-4" />
                  <span>Permission Control</span>
                </div>
                <p className="text-[10.5px] leading-relaxed opacity-90">
                  Control device permissions explicitly. Phone state &amp; call access remain disabled.
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      onConfigChange({ phoneAccessDenied: true });
                      setShowFirstLaunchModal(false);
                    }}
                    className="w-full rounded-md py-2 text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: config.fgHex,
                      color: config.bgHex,
                    }}
                  >
                    Deny Phone Access
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onConfigChange({
                        fileAccessState:
                          config.fileAccessState === 'all-files-granted'
                            ? 'scoped-only'
                            : 'all-files-granted',
                      });
                    }}
                    className="w-full rounded-md border py-2 text-[11px] font-semibold cursor-pointer"
                    style={{
                      borderColor: config.fgHex,
                      color: config.fgHex,
                    }}
                  >
                    Manage File Access ({config.fileAccessState})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFirstLaunchModal(false)}
                    className="w-full py-1 text-[10px] opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    Continue to Terminal
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'terminal' && (
            <div
              className="relative flex h-full flex-col justify-between font-mono"
              style={{ backgroundColor: config.bgHex, color: config.fgHex }}
            >
              {/* Session Drawer */}
              {drawerOpen && (
                <div
                  className="absolute inset-y-0 left-0 z-20 flex w-[72%] flex-col justify-between border-r p-3"
                  style={{
                    backgroundColor: config.surfaceHex,
                    borderColor: config.fgHex,
                  }}
                >
                  <div>
                    <div
                      className="mb-2 border-b pb-2 text-[11px] font-semibold tracking-wider uppercase"
                      style={{ borderColor: `${config.fgHex}55` }}
                    >
                      Sessions &amp; Jobs
                    </div>
                    <div
                      className="rounded border px-2.5 py-2 text-[11px] font-semibold"
                      style={{
                        borderColor: config.fgHex,
                        backgroundColor: '#2B0000',
                      }}
                    >
                      [1] main-shell
                    </div>
                    {commandFeed.slice(-2).map((item) => (
                      <div
                        key={item.id}
                        className="mt-1.5 rounded border border-red-900/40 px-2.5 py-1.5 text-[10px] opacity-90"
                      >
                        [{item.status}] {item.command}
                      </div>
                    ))}
                  </div>
                  <div
                    className="grid grid-cols-2 gap-1.5 pt-2 border-t"
                    style={{ borderColor: `${config.fgHex}55` }}
                  >
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex items-center justify-center gap-1 rounded border px-2 py-1.5 text-[10px] font-medium cursor-pointer"
                      style={{ borderColor: config.fgHex }}
                    >
                      <Plus className="h-3 w-3" />
                      <span>New</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="rounded border px-2 py-1.5 text-[10px] font-medium cursor-pointer"
                      style={{ borderColor: `${config.fgHex}66` }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* Fiery Top Quick Tools Strip */}
              <div
                className="flex items-center justify-between border-b px-2 py-1.5 text-[10px]"
                style={{
                  borderColor: `${config.fgHex}55`,
                  background: 'linear-gradient(180deg, #1A0000, #000000)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setDrawerOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded px-1 py-1 hover:bg-red-950/50 cursor-pointer"
                  title="Sessions"
                >
                  <Menu className="h-3.5 w-3.5" />
                  <span>#1</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowAiFloatingCard((s) => !s)}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold cursor-pointer"
                    style={{
                      borderColor: config.aiGuardEnabled ? config.fgHex : `${config.fgHex}55`,
                      backgroundColor: config.aiGuardEnabled ? '#330000' : '#0E0202',
                    }}
                    title="Open floating AI Helper ON/OFF bubble"
                  >
                    <Bot className="h-3 w-3" />
                    <span>AI {config.aiGuardEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPathDraft(workspacePath);
                      setShowPathBar((s) => !s);
                    }}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] cursor-pointer"
                    style={{
                      borderColor: showPathBar ? config.fgHex : `${config.fgHex}77`,
                      backgroundColor: showPathBar ? '#260000' : 'transparent',
                    }}
                    title="Paste MT Manager folder location"
                  >
                    <FolderOpen className="h-3 w-3" />
                    <span>Path</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleMinimizeToHome}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] cursor-pointer"
                    style={{ borderColor: `${config.fgHex}88` }}
                    title="Minimize to Home Bubble"
                  >
                    <Minimize2 className="h-3 w-3" />
                    <span>Home</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFirstLaunchModal(true)}
                    className="rounded border px-1.5 py-0.5 text-[10px] cursor-pointer"
                    style={{ borderColor: `${config.fgHex}55` }}
                    title="Permissions"
                  >
                    <Shield className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onTabChange('settings')}
                    className="rounded border px-1.5 py-0.5 text-[10px] cursor-pointer"
                    style={{ borderColor: `${config.fgHex}55` }}
                    title="Settings"
                  >
                    <Settings className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* MT Manager Folder Path Bar (optional toggle) */}
              {showPathBar && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleaned = pathDraft.trim() || '/sdcard/Download/my_bot';
                    setWorkspacePath(cleaned);
                    setShowPathBar(false);
                    runSimulatedCommand(`cd "${cleaned}" && ls -la`);
                  }}
                  className="flex items-center gap-1 border-b bg-[#120000] px-2 py-1.5 text-[10px]"
                  style={{ borderColor: `${config.fgHex}55` }}
                >
                  <input
                    type="text"
                    value={pathDraft}
                    onChange={(e) => setPathDraft(e.target.value)}
                    placeholder="/sdcard/Download/my_bot"
                    aria-label="MT Manager folder path"
                    className="min-w-0 flex-1 rounded border border-red-900 bg-black px-1.5 py-1 text-[9.5px] text-red-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded px-2 py-1 text-[9.5px] font-bold cursor-pointer shrink-0"
                    style={{ backgroundColor: config.fgHex, color: config.bgHex }}
                  >
                    Load
                  </button>
                </form>
              )}

              {/* Floating Top 1-Tap Main Files + Easy Command Tools Bar */}
              <div
                className="border-b px-2 py-1.5 space-y-1"
                style={{
                  borderColor: `${config.fgHex}44`,
                  background: 'linear-gradient(180deg, #160203, #090000)',
                }}
              >
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {detectedMainFiles.map((file) => {
                    const runner = file.endsWith('.js')
                      ? 'node'
                      : file.endsWith('.sh')
                      ? 'bash'
                      : 'python3';
                    return (
                      <button
                        key={file}
                        type="button"
                        onClick={() =>
                          runSimulatedCommand(`cd "${workspacePath}" && ${runner} ${file}`)
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[9.5px] font-bold cursor-pointer active:scale-95"
                        style={{
                          backgroundColor: config.fgHex,
                          color: config.bgHex,
                        }}
                        title={`1-tap run ${file} from ${workspacePath}`}
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                        <span>Run {file}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1 overflow-x-auto">
                  {easyCommandTools.map((tool) => (
                    <button
                      key={tool.label}
                      type="button"
                      onClick={() => runSimulatedCommand(tool.cmd)}
                      className="shrink-0 rounded border px-1.5 py-0.5 text-[9px] hover:bg-red-950/60 cursor-pointer"
                      style={{
                        borderColor: `${config.fgHex}55`,
                        color: config.fgHex,
                      }}
                    >
                      {tool.label}
                    </button>
                  ))}
                  <span className="truncate text-[8.5px] text-red-400/70 pl-1">
                    {workspacePath}
                  </span>
                </div>
              </div>

              {/* Floating Circular AI Helper Bubble Card over Terminal */}
              {showAiFloatingCard && (
                <div className="absolute right-2.5 top-10 z-20 flex flex-col items-end gap-2 font-mono">
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({ aiGuardEnabled: !config.aiGuardEnabled })
                    }
                    className="flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 text-[9px] font-bold cursor-pointer transition-transform active:scale-95"
                    style={{
                      backgroundColor: config.aiGuardEnabled ? '#260000' : config.bgHex,
                      borderColor: config.fgHex,
                      color: config.fgHex,
                      boxShadow: config.aiGuardEnabled
                        ? '0 0 20px rgba(255, 0, 0, 0.65)'
                        : '0 0 8px rgba(255, 0, 0, 0.2)',
                    }}
                    title="Tap circular AI icon to toggle ON / OFF"
                  >
                    <Bot className="h-4 w-4" />
                    <span>{config.aiGuardEnabled ? 'ON' : 'OFF'}</span>
                  </button>

                  <div
                    className="w-64 rounded-xl border-2 p-3 space-y-2.5"
                    style={{
                      backgroundColor: '#0C0000',
                      borderColor: config.fgHex,
                      color: config.fgHex,
                      boxShadow: '0 0 26px rgba(255, 0, 0, 0.35)',
                    }}
                  >
                    <div className="flex items-center justify-between border-b border-red-900/60 pb-1.5">
                      <div>
                        <div className="text-[11px] font-bold">AI Auto-Guard</div>
                        <div className="text-[9px] text-red-300/80">
                          {config.aiGuardEnabled
                            ? 'Error popup & auto-fix active'
                            : 'Paused — manual error handling'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onConfigChange({ aiGuardEnabled: !config.aiGuardEnabled })
                        }
                        className="rounded border px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                        style={{
                          borderColor: config.fgHex,
                          backgroundColor: config.aiGuardEnabled
                            ? config.fgHex
                            : 'transparent',
                          color: config.aiGuardEnabled ? config.bgHex : config.fgHex,
                        }}
                      >
                        {config.aiGuardEnabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    <p className="text-[9.5px] leading-relaxed text-red-200/85">
                      {config.aiGuardEnabled
                        ? 'If a file or command fails, a popup will ask Allow / Deny before AI fixes & re-runs it.'
                        : 'Turn ON to get an Allow / Deny auto-fix prompt whenever a command fails.'}
                    </p>

                    <div className="rounded border border-red-950 bg-black/80 px-2 py-1 text-[9px] text-red-300/80">
                      Gemini Engine: Connected via Server Secrets
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAiFloatingCard(false);
                          onTabChange('ai-helper');
                        }}
                        className="flex-1 rounded py-1.5 text-[10px] font-bold cursor-pointer"
                        style={{
                          backgroundColor: config.fgHex,
                          color: config.bgHex,
                        }}
                      >
                        Open AI Log
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAiFloatingCard(false)}
                        className="rounded border px-2.5 py-1.5 text-[10px] cursor-pointer"
                        style={{ borderColor: `${config.fgHex}77` }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Terminal Output Canvas */}
              <div className="flex-1 overflow-y-auto px-3 py-1.5 text-[10.5px] leading-snug">
                <pre
                  className="mb-2 overflow-hidden text-[6.1px] leading-[1.15] font-bold select-none"
                  style={{
                    color: config.fgHex,
                    textShadow: `0 0 8px ${config.fgHex}66`,
                  }}
                >
                  {bannerLines}
                </pre>

                {showFileEditor && (
                  <div className="mb-2 rounded border border-red-600/70 bg-[#120000] p-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[9.5px] font-bold">
                      <span>Editing: app.py</span>
                      <button
                        type="button"
                        onClick={() => setProjectFileCode(INITIAL_BUGGY_APP_PY)}
                        className="underline cursor-pointer"
                      >
                        Reset Bugs
                      </button>
                    </div>
                    <textarea
                      rows={5}
                      value={projectFileCode}
                      onChange={(e) => setProjectFileCode(e.target.value)}
                      className="w-full rounded border border-red-900 bg-black p-1.5 text-[9.5px] font-mono text-red-400 focus:outline-none"
                    />
                  </div>
                )}

                {history.map((item, idx) => (
                  <div key={idx} className="mb-2">
                    <div>
                      <span className="opacity-70">~ $ </span>
                      <span>{item.cmd}</span>
                    </div>
                    <pre className="whitespace-pre-wrap text-[10px] opacity-90">
                      {item.out}
                    </pre>
                  </div>
                ))}

                {/* Active Prompt Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runSimulatedCommand();
                  }}
                  className="mt-1 flex items-center gap-1"
                >
                  <span className="opacity-75 shrink-0">~ $</span>
                  <input
                    type="text"
                    value={inputLine}
                    onChange={(e) => {
                      triggerClickSound('normal');
                      setInputLine(e.target.value);
                    }}
                    aria-label="Simulated terminal command input"
                    className="w-full bg-transparent text-[10.5px] outline-none font-mono"
                    style={{ color: config.fgHex }}
                  />
                  <span
                    className="inline-block h-3.5 w-2 shrink-0 animate-cursor-blink"
                    style={{ backgroundColor: config.cursorHex }}
                    aria-hidden="true"
                  />
                </form>

                {/* Quick Test Action Buttons */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => runSimulatedCommand('python3 app.py')}
                    className="rounded border px-2 py-1 text-[9.5px] font-semibold hover:bg-red-950/60 cursor-pointer"
                    style={{ borderColor: config.fgHex }}
                  >
                    Run app.py
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFileEditor((s) => !s)}
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[9.5px] opacity-90 hover:opacity-100 cursor-pointer"
                    style={{ borderColor: `${config.fgHex}66` }}
                  >
                    <FileCode2 className="h-3 w-3" />
                    <span>{showFileEditor ? 'Hide app.py' : 'View app.py'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleMinimizeToHome}
                    className="rounded border px-2 py-1 text-[9.5px] opacity-90 hover:opacity-100 cursor-pointer"
                    style={{ borderColor: `${config.fgHex}66` }}
                  >
                    Minimize
                  </button>
                </div>
              </div>

              {/* Interactive Extra Keys Bar */}
              <div
                className="border-t px-1.5 py-1.5"
                style={{
                  backgroundColor: config.bgHex,
                  borderColor: `${config.fgHex}77`,
                }}
              >
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {config.extraKeysRow1.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleExtraKeyClick(item.key, item.isModifier)}
                      className="h-7 rounded text-[9.5px] font-semibold transition-colors cursor-pointer active:scale-95"
                      style={{
                        backgroundColor: config.surfaceHex,
                        color: config.fgHex,
                        border: `1px solid ${config.fgHex}88`,
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {config.extraKeysRow2.map((item) => {
                    const active =
                      (item.key === 'CTRL' && ctrlActive) ||
                      (item.key === 'ALT' && altActive);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleExtraKeyClick(item.key, item.isModifier)}
                        className="h-7 rounded text-[9.5px] font-semibold transition-colors cursor-pointer active:scale-95"
                        style={{
                          backgroundColor: active ? '#4A0000' : config.surfaceHex,
                          color: config.fgHex,
                          border: `1px solid ${active ? config.fgHex : `${config.fgHex}88`}`,
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai-helper' && (
            <div
              className="flex h-full flex-col justify-between p-3 font-mono overflow-y-auto"
              style={{ backgroundColor: config.bgHex, color: config.fgHex }}
            >
              <div className="space-y-3">
                <div
                  className="flex items-center justify-between border-b pb-2"
                  style={{ borderColor: `${config.fgHex}55` }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Bot className="h-4 w-4" />
                    <span>AI Helper · Auto-Fix Loop</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTabChange('terminal')}
                    className="rounded border px-2 py-0.5 text-[10px] cursor-pointer"
                    style={{ borderColor: `${config.fgHex}66` }}
                  >
                    Terminal
                  </button>
                </div>

                {/* Live Auto-Fix File Loop Panel */}
                <div
                  className="rounded-lg border p-2.5 space-y-2"
                  style={{
                    borderColor: config.fgHex,
                    backgroundColor: '#160000',
                  }}
                >
                  <div className="flex items-center justify-between text-[10.5px] font-bold">
                    <span>Project File Auto-Fix (app.py)</span>
                    <button
                      type="button"
                      disabled={autoFixing}
                      onClick={() => {
                        const evalRes = evaluatePythonFile(projectFileCode);
                        if (evalRes.ok) {
                          setAutoFixLogs(['app.py already runs cleanly. Resetting bugs to demo...']);
                          setProjectFileCode(INITIAL_BUGGY_APP_PY);
                        } else {
                          runAutoFixAndRerunLoop('app.py', 'python3 app.py', evalRes.output);
                        }
                      }}
                      className="rounded px-2 py-0.5 text-[9.5px] font-bold cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: config.fgHex, color: config.bgHex }}
                    >
                      {autoFixing ? 'Fixing...' : 'Auto-Fix & Re-Run'}
                    </button>
                  </div>

                  {autoFixLogs.length > 0 ? (
                    <div className="space-y-1 text-[9.5px] leading-snug text-red-300">
                      {autoFixLogs.map((log, i) => (
                        <div key={i}>{log}</div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[9.5px] opacity-80">
                      Connected via AI Studio Secrets. Run <code className="underline">python3 app.py</code> in Terminal or click Auto-Fix to inspect, patch, and re-run automatically.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] opacity-80">Quick Termux Diagnostics:</div>
                  <div className="flex flex-col gap-1">
                    {AI_QUICK_ISSUES.map((issue) => (
                      <button
                        key={issue}
                        type="button"
                        onClick={() => handleAskAiHelper(issue)}
                        className="rounded border px-2 py-1.5 text-left text-[10px] hover:bg-red-950/40 cursor-pointer truncate"
                        style={{
                          borderColor: `${config.fgHex}44`,
                          backgroundColor: config.surfaceHex,
                        }}
                      >
                        {issue}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder="Ask any Termux / Linux command question..."
                    className="w-full rounded border p-2 text-[10.5px] bg-black focus:outline-none"
                    style={{
                      borderColor: `${config.fgHex}88`,
                      color: config.fgHex,
                    }}
                  />
                  <button
                    type="button"
                    disabled={aiLoading || !aiQuery.trim()}
                    onClick={() => handleAskAiHelper()}
                    className="w-full rounded py-2 text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: config.fgHex,
                      color: config.bgHex,
                    }}
                  >
                    {aiLoading ? 'Analyzing Issue...' : 'Generate Fixed Commands'}
                  </button>
                </div>

                {aiError && (
                  <div
                    className="rounded border p-2 text-[10px]"
                    style={{
                      borderColor: config.fgHex,
                      backgroundColor: '#260000',
                    }}
                  >
                    {aiError}
                  </div>
                )}

                {aiResult && (
                  <div
                    className="space-y-2 rounded border p-2.5 text-[10px]"
                    style={{
                      borderColor: `${config.fgHex}77`,
                      backgroundColor: config.surfaceHex,
                    }}
                  >
                    <div className="font-bold">Diagnosis:</div>
                    <p className="opacity-90 leading-relaxed">{aiResult.diagnosis}</p>

                    {aiResult.fixedCommands.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <div className="font-bold">Tap to Run in Terminal:</div>
                        {aiResult.fixedCommands.map((cmd, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              onTabChange('terminal');
                              runSimulatedCommand(cmd);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded border px-2 py-1.5 text-left hover:bg-red-950/50 cursor-pointer"
                            style={{ borderColor: config.fgHex }}
                          >
                            <span className="truncate">$ {cmd}</span>
                            <Play className="h-3 w-3 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div
              className="flex h-full flex-col justify-between p-3 font-mono overflow-y-auto"
              style={{ backgroundColor: config.bgHex, color: config.fgHex }}
            >
              <div className="space-y-2.5">
                <div
                  className="flex items-center justify-between border-b pb-2"
                  style={{ borderColor: `${config.fgHex}44` }}
                >
                  <span className="text-xs font-bold">Permissions &amp; Settings</span>
                  <button
                    type="button"
                    onClick={() => onTabChange('terminal')}
                    className="rounded border px-2 py-0.5 text-[10px] cursor-pointer"
                    style={{ borderColor: `${config.fgHex}66` }}
                  >
                    Done
                  </button>
                </div>

                {/* Permission Control Panel */}
                <div
                  className="rounded border p-2.5 space-y-2"
                  style={{
                    borderColor: `${config.fgHex}66`,
                    backgroundColor: config.surfaceHex,
                  }}
                >
                  <div className="text-[11px] font-bold">Permission Control Panel</div>
                  <div className="text-[10px] opacity-85">
                    Phone Access: {config.phoneAccessDenied ? 'DENIED (Locked)' : 'Allowed'}
                    <br />
                    File Access: {config.fileAccessState}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onConfigChange({ phoneAccessDenied: true })}
                      className="w-full rounded py-1.5 text-[10.5px] font-bold cursor-pointer"
                      style={{
                        backgroundColor: config.fgHex,
                        color: config.bgHex,
                      }}
                    >
                      Deny Phone Access
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          fileAccessState:
                            config.fileAccessState === 'not-requested'
                              ? 'scoped-only'
                              : config.fileAccessState === 'scoped-only'
                              ? 'all-files-granted'
                              : 'not-requested',
                        })
                      }
                      className="w-full rounded border py-1.5 text-[10.5px] font-semibold cursor-pointer"
                      style={{ borderColor: config.fgHex }}
                    >
                      Manage File Access
                    </button>
                  </div>
                </div>

                {/* Hacker Typing Sound Toggle */}
                <div
                  className="flex items-center justify-between rounded border p-2.5"
                  style={{
                    borderColor: `${config.fgHex}44`,
                    backgroundColor: config.surfaceHex,
                  }}
                >
                  <div>
                    <div className="text-[11px] font-bold">Hacker Typing Sound</div>
                    <div className="text-[9.5px] opacity-75">
                      Mechanical tuk-tuk-tuk clicks
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !config.typingSoundEnabled;
                      onConfigChange({ typingSoundEnabled: next });
                      if (next) playMechanicalKeySound('normal');
                    }}
                    className="rounded border px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                    style={{
                      borderColor: config.fgHex,
                      backgroundColor: config.typingSoundEnabled ? config.fgHex : 'transparent',
                      color: config.typingSoundEnabled ? config.bgHex : config.fgHex,
                    }}
                  >
                    {config.typingSoundEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Floating Home Bubble Toggle */}
                <div
                  className="flex items-center justify-between rounded border p-2.5"
                  style={{
                    borderColor: `${config.fgHex}44`,
                    backgroundColor: config.surfaceHex,
                  }}
                >
                  <div>
                    <div className="text-[11px] font-bold">Home Floating Bubble</div>
                    <div className="text-[9.5px] opacity-75">
                      Live command monitor on Home
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        floatingBubbleEnabled: !config.floatingBubbleEnabled,
                      })
                    }
                    className="rounded border px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                    style={{
                      borderColor: config.fgHex,
                      backgroundColor: config.floatingBubbleEnabled ? config.fgHex : 'transparent',
                      color: config.floatingBubbleEnabled ? config.bgHex : config.fgHex,
                    }}
                  >
                    {config.floatingBubbleEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* AI Auto-Guard Toggle */}
                <div
                  className="flex items-center justify-between rounded border p-2.5"
                  style={{
                    borderColor: `${config.fgHex}44`,
                    backgroundColor: config.surfaceHex,
                  }}
                >
                  <div>
                    <div className="text-[11px] font-bold">AI Auto-Guard</div>
                    <div className="text-[9.5px] opacity-75">
                      Show Allow / Deny popup on errors
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        aiGuardEnabled: !config.aiGuardEnabled,
                      })
                    }
                    className="rounded border px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                    style={{
                      borderColor: config.fgHex,
                      backgroundColor: config.aiGuardEnabled ? config.fgHex : 'transparent',
                      color: config.aiGuardEnabled ? config.bgHex : config.fgHex,
                    }}
                  >
                    {config.aiGuardEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'splash' && (
            <div
              key={splashKey}
              className="relative flex h-full flex-col items-center justify-center overflow-hidden px-4 font-mono"
              style={
                {
                  backgroundColor: config.bgHex,
                  color: config.fgHex,
                  '--scan-duration': `${config.scanlineSpeedSec}s`,
                } as React.CSSProperties
              }
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,0,0,0.22) 3px)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-10 animate-scanline"
                style={{
                  background: `linear-gradient(180deg, transparent, ${config.fgHex}77, transparent)`,
                }}
              />
              <div className="relative z-10 flex flex-col items-center text-center animate-crt-flicker">
                <pre
                  className="max-w-full overflow-hidden text-[6.8px] leading-[1.2] font-bold"
                  style={{
                    color: config.fgHex,
                    textShadow: `0 0 10px ${config.fgHex}`,
                  }}
                >
                  {bannerLines}
                </pre>
                <p
                  className="mt-4 text-[10px] tracking-[0.14em]"
                  style={{ color: '#FF3333' }}
                >
                  {config.splashSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReplaySplash}
                className="absolute bottom-4 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                style={{
                  borderColor: config.fgHex,
                  backgroundColor: config.surfaceHex,
                  color: config.fgHex,
                }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>{bootingToTerm ? 'Booting...' : 'Replay Scanline'}</span>
              </button>
            </div>
          )}

          {activeTab === 'launcher' && (
            <div className="relative flex h-full flex-col justify-between bg-[#060304] p-5">
              <div>
                <p className="mb-5 text-center text-[11px] font-mono text-red-400/75">
                  Android Home Screen (Termux Minimized)
                </p>
                <div className="grid grid-cols-4 gap-4">
                  {['Files', 'Settings', 'Browser'].map((appName) => (
                    <div key={appName} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2A1417] bg-[#140B0C] text-[#52525B]">
                        <TerminalIcon className="h-5 w-5 opacity-40" />
                      </div>
                      <span className="text-[10px] text-[#71717A] truncate">
                        {appName}
                      </span>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => onTabChange('terminal')}
                    className="flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div
                      className="overflow-hidden rounded-2xl border border-red-500"
                      style={{ boxShadow: '0 0 14px rgba(255,0,0,0.45)' }}
                    >
                      <canvas
                        ref={iconCanvasRef}
                        className="h-14 w-14 block"
                        aria-label="Custom black and red Termux Ultimate icon preview"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#F4F4F6] truncate max-w-[60px]">
                      {config.iconLabel || 'Termux'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Fiery Floating Home-Screen Bubble showing ALL executed + running commands */}
              {config.floatingBubbleEnabled && (
                <div className="absolute right-3 top-24 z-20 flex flex-col items-end gap-2 font-mono">
                  <button
                    type="button"
                    onClick={() => setBubbleExpanded((prev) => !prev)}
                    className="flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 text-[10px] font-bold cursor-pointer transition-transform active:scale-95"
                    style={{
                      backgroundColor: config.bgHex,
                      borderColor: config.fgHex,
                      color: config.fgHex,
                      boxShadow: '0 0 18px rgba(255, 0, 0, 0.55)',
                    }}
                    title="Tap floating icon to view running & executed Termux commands"
                  >
                    <span>&gt;_</span>
                    <span className="text-[8.5px] leading-none">
                      {activeRunningItem?.progress ?? 100}%
                    </span>
                  </button>

                  {bubbleExpanded && (
                    <div
                      className="w-64 rounded-xl border-2 p-3 space-y-2"
                      style={{
                        backgroundColor: '#0C0000',
                        borderColor: config.fgHex,
                        color: config.fgHex,
                        boxShadow: '0 0 24px rgba(255, 0, 0, 0.3)',
                      }}
                    >
                      <div className="flex items-center justify-between border-b border-red-900/60 pb-1.5 text-[10px] font-bold">
                        <span>Live Command Monitor</span>
                        <span>{activeRunningItem?.status ?? 'IDLE'}</span>
                      </div>

                      {/* List of Executed & Currently Running Commands */}
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {commandFeed.map((item) => (
                          <div
                            key={item.id}
                            className="rounded border border-red-950 bg-black/80 px-2 py-1.5 text-[9.5px]"
                          >
                            <div className="flex items-center justify-between gap-1 font-semibold">
                              <span className="truncate">$ {item.command}</span>
                              <span className="shrink-0 inline-flex items-center gap-0.5">
                                {item.status === 'DONE' ? (
                                  <Check className="h-2.5 w-2.5" />
                                ) : null}
                                {item.status} {item.progress}%
                              </span>
                            </div>
                            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-red-950/70">
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: `${item.progress}%`,
                                  background:
                                    item.status === 'ERROR'
                                      ? '#FF3B30'
                                      : 'linear-gradient(90deg, #990000, #FF0000, #FF5533)',
                                }}
                              />
                            </div>
                            <div className="mt-0.5 truncate text-[8.5px] text-red-300/80">
                              {item.detail}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onTabChange('terminal')}
                          className="flex-1 rounded py-1.5 text-[10px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: config.fgHex,
                            color: config.bgHex,
                          }}
                        >
                          Open Termux
                        </button>
                        <button
                          type="button"
                          onClick={() => setBubbleExpanded(false)}
                          className="rounded border px-2.5 py-1.5 text-[10px] cursor-pointer"
                          style={{ borderColor: `${config.fgHex}77` }}
                        >
                          Hide
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-lg border border-red-950/80 bg-[#12090A] p-3 text-[11px] text-[#D4D4D8]">
                Tap the glowing <code className="font-mono text-red-400">&gt;_</code> bubble to inspect every executed and running command with live % progress.
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
