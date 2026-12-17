import { Block, PageSkeleton } from "@/components/states/Skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Block key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        {[0, 1, 2, 3].map((i) => (
          <Block key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
    </PageSkeleton>
  );
}
