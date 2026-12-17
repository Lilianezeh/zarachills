import { Block, PageSkeleton } from "@/components/states/Skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="pt-20 min-h-screen container-x py-12 space-y-4">
        <Block className="h-10 w-56 rounded-xl" />
        <Block className="h-12 rounded-full max-w-xl" />
        <Block className="h-40 rounded-3xl" />
        <Block className="h-40 rounded-3xl" />
      </div>
    </PageSkeleton>
  );
}
