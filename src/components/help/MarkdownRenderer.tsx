import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const parseMarkdown = (text: string) => {
    const lines = text.trim().split('\n');
    const elements: JSX.Element[] = [];
    let key = 0;

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      
      // Skip empty lines
      if (!line.trim()) {
        i++;
        continue;
      }

      // Headers
      if (line.startsWith('# ')) {
        elements.push(
          <h1 key={key++} className="text-3xl font-bold mb-6 mt-2 text-foreground leading-tight">
            {parseInlineMarkdown(line.substring(2))}
          </h1>
        );
        i++;
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={key++} className="text-2xl font-semibold mb-5 mt-8 text-foreground leading-tight">
            {parseInlineMarkdown(line.substring(3))}
          </h2>
        );
        i++;
      } else if (line.startsWith('### ')) {
        elements.push(
          <h3 key={key++} className="text-xl font-semibold mb-4 mt-7 text-foreground leading-tight">
            {parseInlineMarkdown(line.substring(4))}
          </h3>
        );
        i++;
      } else if (line.startsWith('#### ')) {
        elements.push(
          <h4 key={key++} className="text-lg font-semibold mb-3 mt-5 text-foreground leading-tight">
            {parseInlineMarkdown(line.substring(5))}
          </h4>
        );
        i++;
      }
      // Unordered list
      else if (line.trim().startsWith('- ')) {
        const listItems: JSX.Element[] = [];
        let listKey = 0;
        
        while (i < lines.length && lines[i].trim().startsWith('- ')) {
          const item = lines[i].trim().substring(2);
          listItems.push(
            <li key={listKey++} className="mb-1">
              {parseInlineMarkdown(item)}
            </li>
          );
          i++;
        }
        
        elements.push(
          <ul key={key++} className="list-disc list-inside mb-5 space-y-2 text-muted-foreground ml-2">
            {listItems}
          </ul>
        );
      }
      // Ordered list
      else if (/^\d+\.\s/.test(line.trim())) {
        const listItems: JSX.Element[] = [];
        let listKey = 0;
        
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
          const item = lines[i].trim().replace(/^\d+\.\s/, '');
          listItems.push(
            <li key={listKey++} className="mb-1">
              {parseInlineMarkdown(item)}
            </li>
          );
          i++;
        }
        
        elements.push(
          <ol key={key++} className="list-decimal list-inside mb-5 space-y-2 text-muted-foreground ml-2">
            {listItems}
          </ol>
        );
      }
      // Regular paragraph
      else {
        const paragraph = [];
        const startI = i;
        
        // Collect consecutive non-empty lines for paragraph
        while (i < lines.length && lines[i].trim() && 
               !lines[i].startsWith('#') && 
               !lines[i].trim().startsWith('- ') &&
               !/^\d+\.\s/.test(lines[i].trim())) {
          paragraph.push(lines[i].trim());
          i++;
        }
        
        if (paragraph.length > 0) {
          elements.push(
            <p key={key++} className="mb-5 leading-relaxed text-muted-foreground text-base">
              {parseInlineMarkdown(paragraph.join(' '))}
            </p>
          );
        } else {
          i++;
        }
      }
    }

    return elements;
  };

  const parseInlineMarkdown = (text: string): (string | JSX.Element)[] => {
    const parts: (string | JSX.Element)[] = [];
    let current = text;
    let key = 0;

    // Handle bold text **text**
    current = current.replace(/\*\*(.*?)\*\*/g, (match, content) => {
      const placeholder = `__BOLD_${key}__`;
      parts.push(<strong key={`bold-${key++}`} className="font-semibold text-foreground">{content}</strong>);
      return placeholder;
    });

    // Handle italic text *text*
    current = current.replace(/\*(.*?)\*/g, (match, content) => {
      const placeholder = `__ITALIC_${key}__`;
      parts.push(<em key={`italic-${key++}`} className="italic">{content}</em>);
      return placeholder;
    });

    // Handle code `text`
    current = current.replace(/`(.*?)`/g, (match, content) => {
      const placeholder = `__CODE_${key}__`;
      parts.push(<code key={`code-${key++}`} className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{content}</code>);
      return placeholder;
    });

    // Split by placeholders and reconstruct
    const segments = current.split(/(__(?:BOLD|ITALIC|CODE)_\d+__)/);
    const result: (string | JSX.Element)[] = [];

    segments.forEach(segment => {
      if (segment.startsWith('__BOLD_')) {
        const index = parseInt(segment.match(/__BOLD_(\d+)__/)?.[1] || '0');
        const boldElement = parts.find(p => React.isValidElement(p) && p.key === `bold-${index}`);
        if (boldElement) result.push(boldElement);
      } else if (segment.startsWith('__ITALIC_')) {
        const index = parseInt(segment.match(/__ITALIC_(\d+)__/)?.[1] || '0');
        const italicElement = parts.find(p => React.isValidElement(p) && p.key === `italic-${index}`);
        if (italicElement) result.push(italicElement);
      } else if (segment.startsWith('__CODE_')) {
        const index = parseInt(segment.match(/__CODE_(\d+)__/)?.[1] || '0');
        const codeElement = parts.find(p => React.isValidElement(p) && p.key === `code-${index}`);
        if (codeElement) result.push(codeElement);
      } else if (segment) {
        result.push(segment);
      }
    });

    return result.length > 0 ? result : [text];
  };

  return <div className="prose prose-base max-w-none space-y-1">{parseMarkdown(content)}</div>;
}