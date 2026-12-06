import React from 'react';

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[var(--sw-surface)] px-1 py-0.5 font-mono text-[11px] text-[#5369D9] dark:text-[#63D6CE]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownText: React.FC<{ content: string }> = ({ content }) => {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-lg border border-[var(--sw-border)] bg-[#17234F] p-2.5 font-mono text-[11px] text-[#DDF5FF]"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        const nodes: React.ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
          const line = lines[i].trimEnd();
          if (!line.trim()) {
            i += 1;
            continue;
          }

          // Markdown table detection
          if (line.includes('|') && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
            const tableLines: string[] = [line];
            i += 2; // skip separator
            while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
              tableLines.push(lines[i].trimEnd());
              i += 1;
            }
            const parseCells = (row: string) =>
              row
                .replace(/^\|/, '')
                .replace(/\|$/, '')
                .split('|')
                .map((c) => c.trim());
            const headers = parseCells(tableLines[0]);
            const rows = tableLines.slice(1).map(parseCells);
            nodes.push(
              <div key={`tbl-${bIdx}-${i}`} className="overflow-x-auto rounded-lg border border-[var(--sw-border)]">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead className="bg-[var(--sw-surface)] font-bold">
                    <tr>
                      {headers.map((h, hi) => (
                        <th key={hi} className="border-b border-[var(--sw-border)] px-2.5 py-1.5">
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, ri) => (
                      <tr key={ri} className="border-b border-[var(--sw-border)]/50 last:border-b-0">
                        {r.map((cell, ci) => (
                          <td key={ci} className="px-2.5 py-1.5">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>,
            );
            continue;
          }

          // Headings
          const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
          if (headingMatch) {
            const level = headingMatch[1].length;
            const cls = level === 1 ? 'text-sm font-extrabold' : 'text-xs font-bold';
            nodes.push(
              <div key={`h-${bIdx}-${i}`} className={`${cls} text-[var(--sw-text-primary)] pt-1`}>
                {renderInline(headingMatch[2])}
              </div>,
            );
            i += 1;
            continue;
          }

          // Unordered list
          if (/^[-*•]\s+/.test(line.trim())) {
            const items: string[] = [];
            while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
              items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
              i += 1;
            }
            nodes.push(
              <ul key={`ul-${bIdx}-${i}`} className="list-disc space-y-1 pl-4">
                {items.map((it, idx) => (
                  <li key={idx}>{renderInline(it)}</li>
                ))}
              </ul>,
            );
            continue;
          }

          // Ordered list
          if (/^\d+\.\s+/.test(line.trim())) {
            const items: string[] = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
              items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
              i += 1;
            }
            nodes.push(
              <ol key={`ol-${bIdx}-${i}`} className="list-decimal space-y-1 pl-4">
                {items.map((it, idx) => (
                  <li key={idx}>{renderInline(it)}</li>
                ))}
              </ol>,
            );
            continue;
          }

          nodes.push(<p key={`p-${bIdx}-${i}`}>{renderInline(line)}</p>);
          i += 1;
        }

        return <React.Fragment key={bIdx}>{nodes}</React.Fragment>;
      })}
    </div>
  );
};
