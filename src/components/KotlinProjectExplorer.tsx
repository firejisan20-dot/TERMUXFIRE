import { useState } from 'react';
import { Download, FileCode2, FolderTree, Hammer } from 'lucide-react';
import type { AndroidSourceFile, ModConfig } from '../types/modding';
import {
  generateAndroidProjectTreeText,
  generateAndroidSourceFiles,
  generateProjectScaffoldScript,
} from '../utils/androidProjectData';
import { downloadTextFile } from '../utils/iconCanvas';
import { CodeBlock } from './CodeBlock';

interface KotlinProjectExplorerProps {
  config: ModConfig;
}

export function KotlinProjectExplorer({ config }: KotlinProjectExplorerProps) {
  const files = generateAndroidSourceFiles(config);
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0].id);

  const selectedFile: AndroidSourceFile =
    files.find((f) => f.id === selectedFileId) ?? files[0];

  const handleDownloadProjectScript = () => {
    const script = generateProjectScaffoldScript(config);
    downloadTextFile('create_termux_ultimate_project.sh', script);
  };

  return (
    <div className="space-y-6">
      {/* Header & Scaffold Download */}
      <div className="rounded-xl border border-[#232329] bg-[#111114] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
              <span className="font-mono text-red-400">API 26+</span>
              <span aria-hidden="true">·</span>
              <span>Kotlin + Jetpack Compose</span>
              <span aria-hidden="true">·</span>
              <span>Material 3 Dark (#000000 / #FF0000)</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F6]">
              Termux Ultimate — Complete Android Source &amp; APK Guide
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Full Kotlin + Jetpack Compose project featuring pure black &amp; blood red theming, ASCII scanline splash screen, Extra Keys bar, AudioTrack mechanical &quot;tuk tuk tuk&quot; typing sound, transparent Permission Control Panel, and encrypted Gemini AI Helper.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadProjectScript}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Project Scaffold (.sh)</span>
          </button>
        </div>
      </div>

      {/* 1. Complete Project Structure */}
      <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <FolderTree className="h-4 w-4 text-red-400" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
            01. Complete Android Project Structure
          </h3>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-[#232329] bg-[#0B0B0D] p-4 text-xs leading-relaxed text-[#E4E4E7] font-mono">
          {generateAndroidProjectTreeText()}
        </pre>
      </div>

      {/* 2. Key Source Code Files Browser */}
      <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FileCode2 className="h-4 w-4 text-red-400" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
            02. Key Source Code Files &amp; Dependencies
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-4 items-start">
          {/* File list */}
          <div className="rounded-lg border border-[#232329] bg-[#0B0B0D] p-2 space-y-1 max-h-[440px] overflow-y-auto">
            {files.map((file) => {
              const active = file.id === selectedFile.id;
              const shortName = file.path.split('/').pop() || file.path;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`w-full rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-red-600/20 text-white border border-red-500/40'
                      : 'text-[#A1A1AA] hover:bg-[#17171C] hover:text-white border border-transparent'
                  }`}
                >
                  <div className="text-xs font-mono font-medium truncate">
                    {shortName}
                  </div>
                  <div className="text-[10px] text-[#71717A] truncate">
                    {file.path}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active file viewer */}
          <div className="min-w-0 space-y-3">
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              {selectedFile.summary}
            </p>
            <CodeBlock
              targetPath={selectedFile.path}
              language={selectedFile.language}
              code={selectedFile.content}
            />
          </div>
        </div>
      </div>

      {/* 3. How to Build, Sign & Install the APK */}
      <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Hammer className="h-4 w-4 text-red-400" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
            03. Build, Sign &amp; Install APK on Your Phone
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-[#A1A1AA]">
          <div className="rounded-lg border border-[#232329] bg-[#0D0D10] p-4 space-y-2">
            <div className="font-display text-sm font-semibold text-[#F4F4F6]">
              Option A: Android Studio (Recommended)
            </div>
            <ol className="list-decimal pl-4 space-y-1.5">
              <li>
                Run <code className="font-mono text-[#E4E4E7]">bash create_termux_ultimate_project.sh</code> and open <code className="font-mono text-[#E4E4E7]">TermuxUltimate/</code> in Android Studio Ladybug or newer.
              </li>
              <li>
                Add Termux bootstrap archives (<code className="font-mono">bootstrap-aarch64.zip</code> from Termux GitHub releases) into <code className="font-mono">app/src/main/cpp</code> or assets for full offline package extraction on first boot.
              </li>
              <li>
                Open <strong>Build → Generate Signed App Bundle / APK → APK</strong>, create a new <code className="font-mono">.jks</code> keystore, check <strong>V1 + V2</strong> signatures, and build <strong>release</strong>.
              </li>
              <li>
                Copy <code className="font-mono">app-release.apk</code> to your phone&apos;s Downloads folder and install.
              </li>
            </ol>
          </div>

          <div className="rounded-lg border border-[#232329] bg-[#0D0D10] p-4 space-y-2">
            <div className="font-display text-sm font-semibold text-[#F4F4F6]">
              Option B: Gradle CLI + apksigner
            </div>
            <ol className="list-decimal pl-4 space-y-1.5">
              <li>
                Ensure JDK 17, Android SDK 34, and Build-Tools 34.0.0 are installed.
              </li>
              <li>
                Run <code className="font-mono text-[#E4E4E7]">./gradlew assembleRelease</code> from <code className="font-mono">TermuxUltimate/</code>.
              </li>
              <li>
                Run <code className="font-mono text-[#E4E4E7]">./build_and_sign_apk.sh</code> to run <code className="font-mono">zipalign</code>, generate your RSA keystore, sign with <code className="font-mono">apksigner</code>, and verify.
              </li>
              <li>
                Transfer <code className="font-mono text-red-300">Termux-Ultimate-Signed.apk</code> to your phone (or run <code className="font-mono">adb install -r Termux-Ultimate-Signed.apk</code>).
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
