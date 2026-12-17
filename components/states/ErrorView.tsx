"use client";

import { useEffect } from "react";
import MessageView from "@/components/states/MessageView";

/** Used by the error.tsx boundaries. */
export default function ErrorView({ error, retry }: { error: Error; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessageView title="Something Went Wrong" text="Sorry, this page didn't load. Please try again.">
      <button type="button" onClick={retry} className="btn-primary">
        Try Again
      </button>
      {/* A plain link on purpose: a full load gets out of a broken client state. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="btn-outline">
        Back to Home
      </a>
    </MessageView>
  );
}
