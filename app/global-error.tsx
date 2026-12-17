"use client";

// Only used when the root layout itself fails, so it brings its own <html> and styles.
import ErrorView from "@/components/states/ErrorView";
import "./globals.css";

export default function GlobalError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
