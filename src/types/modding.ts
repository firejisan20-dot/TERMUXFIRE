export type WorkflowMode = 'termux-cli' | 'apktool-m';

export type WorkspaceSection = 'apktool-guide' | 'kotlin-studio';

export type IconGlyph = 'skull-prompt' | 'red-t-bracket' | 'hex-terminal';

export type PhaseId =
  | '01-setup'
  | '02-decompile'
  | '03-theme'
  | '04-icon'
  | '05-splash'
  | '06-extrakeys'
  | '07-sign';

export type PreviewTab = 'terminal' | 'ai-helper' | 'splash' | 'settings' | 'launcher';

export type FileAccessState = 'not-requested' | 'scoped-only' | 'all-files-granted';

export interface ExtraKeyItem {
  id: string;
  label: string;
  key: string;
  isModifier?: boolean;
}

export interface ModConfig {
  workflowMode: WorkflowMode;
  apkFilename: string;
  workDir: string;
  outputApkName: string;
  keystoreName: string;
  keystoreAlias: string;
  bgHex: string;
  fgHex: string;
  cursorHex: string;
  surfaceHex: string;
  borderHex: string;
  iconGlyph: IconGlyph;
  iconLabel: string;
  asciiBannerPreset: 'cyber-skull' | 'crimson-shell' | 'root-grid' | 'custom';
  customAsciiBanner: string;
  splashSubtitle: string;
  scanlineSpeedSec: number;
  splashDurationMs: number;
  extraKeysRow1: ExtraKeyItem[];
  extraKeysRow2: ExtraKeyItem[];
  preserveSharedUserIdNote: boolean;
  typingSoundEnabled: boolean;
  phoneAccessDenied: boolean;
  fileAccessState: FileAccessState;
  terminalStyleMode: 'standard-cli' | 'advanced-mod';
  floatingBubbleEnabled: boolean;
  aiGuardEnabled: boolean;
}

export interface PatchFileSpec {
  id: string;
  targetPath: string;
  language: 'xml' | 'smali' | 'bash' | 'properties';
  summary: string;
  content: string;
}

export interface PhaseMeta {
  id: PhaseId;
  index: string;
  title: string;
  shortTitle: string;
  duration: string;
  summary: string;
  targetFiles: string[];
}

export interface AndroidSourceFile {
  id: string;
  path: string;
  category: 'gradle' | 'manifest' | 'kotlin-core' | 'kotlin-ui' | 'resources' | 'build';
  language: 'kotlin' | 'xml' | 'bash' | 'toml';
  summary: string;
  content: string;
}
