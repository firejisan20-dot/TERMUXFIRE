import { Download } from 'lucide-react';
import type { PhaseId, WorkspaceSection } from '../types/modding';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  activeSection: WorkspaceSection;
  onSectionChange: (section: WorkspaceSection) => void;
  onSelectPhase: (phase: PhaseId) => void;
  onExportScript: () => void;
  onDownloadAndroidProject: () => void;
}

export function TopBar({
  activeSection,
  onSectionChange,
  onSelectPhase,
  onExportScript,
  onDownloadAndroidProject,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#232329] bg-[#0B0B0D]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-3.5">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500"
        >
          Termux Mod Forge
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A1A1AA]"
        >
          <button
            type="button"
            onClick={() => onSectionChange('apktool-guide')}
            className={`hover:text-[#F4F4F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'apktool-guide' ? 'text-[#F4F4F6] underline' : ''
            }`}
          >
            APK Modding
          </button>
          <button
            type="button"
            onClick={() => onSectionChange('kotlin-studio')}
            className={`hover:text-[#F4F4F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'kotlin-studio' ? 'text-[#F4F4F6] underline' : ''
            }`}
          >
            Kotlin Android App
          </button>
          <button
            type="button"
            onClick={() => {
              onSectionChange('apktool-guide');
              onSelectPhase('04-icon');
            }}
            className="hover:text-[#F4F4F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Icon &amp; Splash
          </button>
          <button
            type="button"
            onClick={() => {
              onSectionChange('apktool-guide');
              onSelectPhase('07-sign');
            }}
            className="hover:text-[#F4F4F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Build &amp; Sign
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton onDownloadAndroidProject={onDownloadAndroidProject} />
          <button
            type="button"
            onClick={onExportScript}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 active:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {activeSection === 'kotlin-studio'
                ? 'Export Android Project'
                : 'Export Patch Script'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
