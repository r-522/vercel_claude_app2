import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "@/components/chat/CodeBlock";

const REMARK_PLUGINS = [remarkGfm];

const MD_COMPONENTS: Components = {
  code(props) {
    const { children, className, ...rest } = props;
    const match = /language-(\w+)/.exec(className ?? "");
    const isInline = !match && !String(children).includes("\n");

    if (isInline) {
      return (
        <code
          className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[0.85em]"
          {...rest}
        >
          {children}
        </code>
      );
    }

    return <CodeBlock language={match?.[1] ?? ""} code={String(children).replace(/\n$/, "")} />;
  },
  a(props) {
    return <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline" />;
  },
};

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={MD_COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
