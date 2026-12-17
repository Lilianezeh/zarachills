import { Block, PageSkeleton } from "@/components/states/Skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="pt-20 min-h-screen">
        <div className="bg-gradient-to-br from-primary-500 to-primary-700 h-56" />
        <div className="container-x py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Block key={i} className="aspect-[3/4] rounded-3xl" />
          ))}
        </div>
      </div>
    </PageSkeleton>
  );
}
