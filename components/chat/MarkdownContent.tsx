"use client";
import ReactMarkdown from "react-markdown";

interface MarkdownContentProps {
    content: string;
    className?: string;
}

export default function MarkdownContent({ content, className = "" }: MarkdownContentProps) {
    return (
        <div className={`text-base leading-7 text-gray-800 dark:text-gray-200 overflow-hidden break-words ${className}`}>
            <ReactMarkdown
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4 text-gray-900 dark:text-white border-b border-gray-200 dark:border-zinc-800 pb-2" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-5 mb-3 text-gray-900 dark:text-white" {...props} />,
                    h3: ({ node, ...props }) => <h3 className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-white" {...props} />,
                    p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />,
                    ul: ({ node, ...props }) => <ul className="mb-4 pl-6 list-disc" {...props} />,
                    ol: ({ node, ...props }) => <ol className="mb-4 pl-6 list-decimal" {...props} />,
                    li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                    code: ({ node, inline, ...props }: any) =>
                        inline ? (
                            <code className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-zinc-800 font-mono text-sm border border-gray-200 dark:border-zinc-700 mx-0.5" {...props} />
                        ) : (
                            <code className="block w-full" {...props} />
                        ),
                    pre: ({ node, ...props }) => (
                        <pre className="mb-4 p-4 rounded-xl bg-gray-900 text-gray-100 font-mono text-sm overflow-x-auto border border-zinc-800 scrollbar-thin scrollbar-thumb-zinc-700" {...props} />
                    ),
                    blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-gray-300 dark:border-zinc-700 pl-4 py-1 italic mb-4 text-gray-600 dark:text-gray-400" {...props} />
                    ),
                    a: ({ node, ...props }) => (
                        <a className="text-blue-600 dark:text-blue-400 hover:underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />
                    ),
                    hr: ({ node, ...props }) => <hr className="my-6 border-gray-200 dark:border-zinc-800" {...props} />,
                    table: ({ node, ...props }) => (
                        <div className="overflow-x-auto mb-4">
                            <table className="w-full border-collapse rounded-lg border border-gray-200 dark:border-zinc-800" {...props} />
                        </div>
                    ),
                    th: ({ node, ...props }) => <th className="bg-gray-50 dark:bg-zinc-800/50 px-4 py-2 font-bold text-left border-b border-gray-200 dark:border-zinc-800" {...props} />,
                    td: ({ node, ...props }) => <td className="px-4 py-2 border-b border-gray-200 dark:border-zinc-800" {...props} />,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
