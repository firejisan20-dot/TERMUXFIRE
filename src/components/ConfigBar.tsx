import { RotateCcw } from 'lucide-react';
import type { ModConfig, WorkflowMode } from '../types/modding';

interface ConfigBarProps {
  config: ModConfig;
  onChange: (patch: Partial<ModConfig>) => void;
  onReset: () => void;
}

export function ConfigBar({ config, onChange, onReset }: ConfigBarProps) {
  const setWorkflow = (workflowMode: WorkflowMode) => {
    onChange({ workflowMode });
  };

  return (
    <section
      aria-label="Build target parameters"
      className="rounded-xl border border-[#232329] bg-[#111114] p-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          {/* Workflow Mode Toggle */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
              Android Tooling
            </span>
            <div className="inline-flex rounded-lg border border-[#26262E] bg-[#17171C] p-1">
              <button
                type="button"
                onClick={() => setWorkflow('termux-cli')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  config.workflowMode === 'termux-cli'
                    ? 'bg-red-600 text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Termux CLI (Apktool)
              </button>
              <button
                type="button"
                onClick={() => setWorkflow('apktool-m')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  config.workflowMode === 'apktool-m'
                    ? 'bg-red-600 text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Apktool M (GUI)
              </button>
            </div>
          </div>

          {/* APK Filename */}
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
              Source APK Filename
            </span>
            <input
              type="text"
              value={config.apkFilename}
              onChange={(e) => onChange({ apkFilename: e.target.value })}
              className="w-48 rounded-lg border border-[#26262E] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F4F6] focus:border-red-500 focus:outline-none"
              placeholder="Termux-Ultimate.apk"
            />
          </label>

          {/* Work Dir */}
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
              Decompiled Folder
            </span>
            <input
              type="text"
              value={config.workDir}
              onChange={(e) => onChange({ workDir: e.target.value })}
              className="w-36 rounded-lg border border-[#26262E] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F4F6] focus:border-red-500 focus:outline-none"
              placeholder="termux-mod"
            />
          </label>

          {/* Keystore Alias */}
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
              Keystore File
            </span>
            <input
              type="text"
              value={config.keystoreName}
              onChange={(e) => onChange({ keystoreName: e.target.value })}
              className="w-44 rounded-lg border border-[#26262E] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F4F6] focus:border-red-500 focus:outline-none"
              placeholder="termux-mod-key.jks"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#26262E] bg-[#17171C] px-3 py-2 text-xs font-medium text-[#D4D4D8] hover:border-red-500/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>
      </div>
    </section>
  );
}
