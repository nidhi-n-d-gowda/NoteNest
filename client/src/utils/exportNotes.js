import { jsPDF } from 'jspdf';
import { formatDateTime } from './dateUtils';

/**
 * Strips basic markdown syntax for cleaner PDF plain-text rendering while preserving structure.
 */
const formatMarkdownForPdf = (content = '') => {
  return content
    .replace(/^#{1,6}\s+/gm, (match) => match.trim() + ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`{1,3}([\s\S]*?)`{1,3}/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');
};

/**
 * Exports an array of notes to a cleanly formatted multi-page PDF document.
 */
export const exportNotesToPDF = (notes, filename = 'NoteNest-Notes.pdf') => {
  if (!notes || notes.length === 0) {
    throw new Error('No notes available to export.');
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  const ensureSpace = (neededHeight) => {
    if (cursorY + neededHeight > pageHeight - margin) {
      doc.addPage();
      cursorY = margin;
    }
  };

  // Document Header
  doc.setFillColor(75, 25, 48); // Deep Burgundy #4B1930
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(250, 247, 245); // Warm Cream
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('NoteNest — Exported Notes', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `Exported on ${formatDateTime(new Date().toISOString())} • Total Notes: ${notes.length}`,
    margin,
    20.5
  );

  cursorY = 36;

  notes.forEach((note, index) => {
    ensureSpace(32);

    // Note Title
    doc.setTextColor(75, 25, 48);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    const titlePrefix = note.pinned ? '[PINNED] ' : '';
    const titleLines = doc.splitTextToSize(`${index + 1}. ${titlePrefix}${note.title}`, contentWidth);
    ensureSpace(titleLines.length * 6.5 + 8);
    doc.text(titleLines, margin, cursorY);
    cursorY += titleLines.length * 6.5 + 1.5;

    // Metadata (Dates & Tags)
    doc.setTextColor(110, 88, 98);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const tagsText =
      note.tags && note.tags.length > 0 ? `Tags: ${note.tags.join(', ')}` : 'Tags: None';
    const metaText = `Created: ${formatDateTime(note.createdAt)}  |  Updated: ${formatDateTime(
      note.updatedAt
    )}`;
    doc.text(metaText, margin, cursorY);
    cursorY += 4.8;

    const tagLines = doc.splitTextToSize(tagsText, contentWidth);
    doc.text(tagLines, margin, cursorY);
    cursorY += tagLines.length * 4.5 + 3;

    // Note Content
    doc.setTextColor(38, 28, 33);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);

    const cleanContent = formatMarkdownForPdf(note.content || '(No content)');
    const paragraphs = cleanContent.split('\n');

    paragraphs.forEach((para) => {
      if (para.trim() === '') {
        cursorY += 3;
        return;
      }
      const wrappedLines = doc.splitTextToSize(para, contentWidth);
      wrappedLines.forEach((line) => {
        ensureSpace(5.5);
        doc.text(line, margin, cursorY);
        cursorY += 5.2;
      });
    });

    // Divider between notes
    if (index < notes.length - 1) {
      cursorY += 4;
      ensureSpace(8);
      doc.setDrawColor(221, 170, 66); // Mustard Gold accent line
      doc.setLineWidth(0.4);
      doc.line(margin, cursorY, pageWidth - margin, cursorY);
      cursorY += 8;
    }
  });

  doc.save(filename);
};

/**
 * Exports an array of notes to a single readable Markdown (.md) file.
 */
export const exportNotesToMarkdown = (notes, filename = 'NoteNest-Notes.md') => {
  if (!notes || notes.length === 0) {
    throw new Error('No notes available to export.');
  }

  const header = [
    '# NoteNest — Exported Notes',
    `> Exported on ${formatDateTime(new Date().toISOString())} | Total Notes: ${notes.length}`,
    '',
    '---',
    '',
  ].join('\n');

  const body = notes
    .map((note, idx) => {
      const tagsLine =
        note.tags && note.tags.length > 0
          ? note.tags.map((t) => `\`${t}\``).join(', ')
          : '_None_';

      return [
        `## ${idx + 1}. ${note.title}${note.pinned ? ' *(Pinned)*' : ''}`,
        '',
        `- **Tags:** ${tagsLine}`,
        `- **Created:** ${formatDateTime(note.createdAt)}`,
        `- **Last Updated:** ${formatDateTime(note.updatedAt)}`,
        '',
        note.content ? note.content.trim() : '_No content_',
        '',
        '---',
        '',
      ].join('\n');
    })
    .join('\n');

  const blob = new Blob([header + body], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
