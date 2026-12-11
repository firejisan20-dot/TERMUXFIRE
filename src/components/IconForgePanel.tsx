import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import type { IconGlyph, ModConfig } from '../types/modding';
import {
  downloadIconPng,
  MIPMAP_TARGETS,
  renderIconToCanvas,
} from '../utils/iconCanvas';

interface IconForgePanelProps {
  config: ModConfig;
  onChange: (patch: Partial<ModConfig>) => void;
}

const GLYPH_OPTIONS: { id: IconGlyph; name: string; desc: string }[] = [
  {
    id: 'skull-prompt',
    name: 'Cyber Visor Skull',
    desc: 'Angular red-visor skull emblem inside corner-bracket frame',
  },
  {
    id: 'red-t-bracket',
    name: 'Prompt Bracket >_',
    desc: 'Minimal aggressive terminal chevron inside red brackets',
  },
  {
    id: 'hex-terminal',
    name: 'Hex Shell Core',
    desc: 'Crimson hexagonal shell shield with terminal prompt',
  },
];

export function IconForgePanel({ config, onChange }: IconForgePanelProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (previewCanvasRef.current) {
      renderIconToCanvas(
        previewCanvasRef.current,
        192,
        config.iconGlyph,
        config.bgHex,
        config.fgHex
      );
    }
  }, [config.iconGlyph, config.bgHex, config.fgHex]);

  return (
    <div className="rounded-xl border border-[#232329] bg-[#131317] p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="overflow-hidden rounded-2xl border border-red-600/50 bg-black shrink-0">
            <canvas
              ref={previewCanvasRef}
              className="h-20 w-20 block"
              aria-label="Generated custom launcher icon preview"
            />
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-[#F4F4F6]">
              Launcher Icon Generator
            </h4>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Choose a glyph and download crisp PNGs for every{' '}
              <code className="font-mono text-[#D4D4D8]">res/mipmap-*</code>{' '}
              density, or copy the vector XMLs below.
            </p>
          </div>
        </div>

        <label className="block shrink-0">
          <span className="mb-1 block text-xs font-medium text-[#A1A1AA]">
            Launcher Name
          </span>
          <input
            type="text"
            value={config.iconLabel}
            onChange={(e) => onChange({ iconLabel: e.target.value })}
            className="w-36 rounded-lg border border-[#26262E] bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#F4F4F6] focus:border-red-500 focus:outline-none"
            placeholder="Termux"
          />
        </label>
      </div>

      {/* Glyph Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {GLYPH_OPTIONS.map((opt) => {
          const selected = config.iconGlyph === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange({ iconGlyph: opt.id })}
              className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                selected
                  ? 'border-red-500 bg-red-950/25'
                  : 'border-[#25252D] bg-[#0D0D10] hover:border-[#3A3A46]'
              }`}
            >
              <div className="text-xs font-semibold text-[#F4F4F6]">
                {opt.name}
              </div>
              <div className="mt-1 text-[11px] text-[#9CA3AF]">{opt.desc}</div>
            </button>
          );
        })}
      </div>

      {/* PNG Mipmap Downloads */}
      <div>
        <div className="mb-2 text-xs font-medium text-[#A1A1AA]">
          Export PNG Icons (replace <code className="font-mono">ic_launcher.png</code> &amp;{' '}
          <code className="font-mono">ic_launcher_round.png</code>)
        </div>
        <div className="flex flex-wrap gap-2">
          {MIPMAP_TARGETS.map((target) => (
            <button
              key={target.folder}
              type="button"
              onClick={() =>
                downloadIconPng(
                  target.size,
                  `ic_launcher_${target.folder}.png`,
                  config.iconGlyph,
                  config.bgHex,
                  config.fgHex
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2A33] bg-[#18181D] px-3 py-2 text-xs font-medium text-[#E4E4E7] hover:border-red-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
              <span className="font-mono">{target.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
