import { useEffect, useRef, useState } from 'react';
import hljs from 'highlight.js';
import { Check, Copy, Download, Terminal as TerminalIcon } from 'lucide-react';
import { downloadTextFile } from '../lib/api';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  title?: string;
  downloadable?: boolean;
  maxHeight?: string;
}

export function CodeBlock({
  code,
  language = 'bash',
  filename,
  title,
  downloadable = false,
  maxHeight,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!codeRef.current) return;
    codeRef.current.removeAttribute('data-highlighted');
    const langMap: Record<string, string> = {
      sh: 'bash',
      shell: 'bash',
      yml: 'yaml',
      tf: 'hcl',
      hcl: 'ini',
      dockerfile: 'dockerfile',
      jenkinsfile: 'groovy',
      js: 'javascript',
      ts: 'typescript',
      json: 'json',
      py: 'python',
      ini: 'ini',
      txt: 'plaintext',
      text: 'plaintext',
    };
    const normalized = langMap[language.toLowerCase()] || language.toLowerCase();
    try {
      if (hljs.getLanguage(normalized)) {
        const result = hljs.highlight(code, { language: normalized });
        codeRef.current.innerHTML = result.value;
      } else {
        codeRef.current.textContent = code;
      }
    } catch {
      codeRef.current.textContent = code;
    }
  }, [code, language]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="code-surface rounded-xl overflow-hidden my-3">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-white/[0.03] text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <TerminalIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="font-mono text-slate-300 truncate">
            {filename || title || language}
          </span>
          <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/5 text-slate-400 font-mono text-[10px] uppercase">
            {language}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {downloadable && (filename || title) && (
            <button
              type="button"
              onClick={() => downloadTextFile(filename || `${title}.txt`, code)}
              className="flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              title="Download file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Copy code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="overflow-auto p-4 text-[13px] leading-relaxed" style={maxHeight ? { maxHeight } : undefined}>
        <pre className="m-0">
          <code ref={codeRef} className="hljs font-mono whitespace-pre">
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}
