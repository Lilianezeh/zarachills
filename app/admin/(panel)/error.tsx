"use client";

import ErrorView from "@/components/states/ErrorView";

export default function Error({ error, retry }: { error: Error; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />;
}
