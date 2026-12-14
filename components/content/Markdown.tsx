import ReactMarkdown from "react-markdown";

/**
 * Renders blog markdown safely: react-markdown builds React elements and does NOT parse raw HTML,
 * so <script>, <iframe> or inline handlers in the body show up as plain text. Links are limited to
 * http(s), mailto and tel (react-markdown's default URL filter) and open with rel="noopener".
 */
export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => (
          <h2 className="font-heading text-2xl font-bold text-dark-600 mt-8 mb-4">{children}</h2>
        ),
        h2: ({ children }) => (
          <h2 className="font-heading text-2xl font-bold text-dark-600 mt-8 mb-4">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="font-heading text-xl font-bold text-dark-600 mt-6 mb-3">{children}</h3>
        ),
        p: ({ children }) => <p className="text-dark-600 leading-relaxed mb-4">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-2 text-dark-600">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-2 text-dark-600">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-primary-200 pl-4 italic text-dark-200 mb-4">{children}</blockquote>
        ),
        a: ({ href, children }) => (
          <a href={href} className="text-primary-600 underline hover:text-primary-700" rel="noopener noreferrer">
            {children}
          </a>
        ),
        img: () => null, // inline images are not part of the old layout; the cover image is shown above
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
