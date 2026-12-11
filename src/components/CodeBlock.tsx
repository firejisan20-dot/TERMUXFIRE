import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTextFile } from '../utils/iconCanvas';

interface CodeBlockProps {
  title?: string;
  targetPath: string;
  language: string;
  code: string;
  downloadName?: string;
}

export function CodeBlock({
  title,
  targetPath,
  language,
  code,
  downloadName,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const cleanName =
      downloadName ||
      targetPath
        .split('/')
        .pop()
        ?.replace(/\s*\(.*\)$/, '') ||
      'patch.txt';
    downloadTextFile(cleanName, code);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#232329] bg-[#0E0E11]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232329] bg-[#131317] px-4 py-2.5">
        <div className="min-w-0 flex items-center gap-2 text-xs text-[#A1A1AA]">
          {title ? (
            <>
              <span className="font-medium text-[#F4F4F6] truncate">{title}</span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <span className="font-mono text-[#D4D4D8] truncate">{targetPath}</span>
          <span aria-hidden="true">·</span>
          <span className="uppercase tracking-wider text-[11px] text-[#71717A] shrink-0">
            {language}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {downloadName || targetPath.includes('.') ? (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2C2C35] bg-[#18181D] px-2.5 py-1 text-xs font-medium text-[#D4D4D8] hover:border-red-500/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2C2C35] bg-[#18181D] px-2.5 py-1 text-xs font-medium text-[#D4D4D8] hover:border-red-500/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                <span className="text-red-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="max-h-[380px] overflow-auto p-4 text-[12.5px] leading-relaxed text-[#E4E4E7] font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}
