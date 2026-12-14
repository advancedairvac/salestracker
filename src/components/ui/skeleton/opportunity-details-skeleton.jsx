import Skeleton from "./skeleton";

export default function OpportunityDetailsSkeleton() {
  return (
    <section
      className="w-full max-w-3xl space-y-6"
      aria-label="Loading opportunity details"
      aria-busy="true"
      role="status"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton width="min(280px, 75%)" height="24px" />
          <Skeleton width="92px" height="14px" />
        </div>
        <Skeleton width="148px" height="40px" className="hidden md:block" />
      </div>

      <Skeleton width="74px" height="28px" />

      <div className="space-y-2">
        <Skeleton width="160px" height="14px" />
        <Skeleton width="190px" height="14px" />
        <Skeleton width="230px" height="14px" />
      </div>

      <div className="space-y-2">
        <Skeleton width="170px" height="14px" />
        <Skeleton width="82px" height="14px" />
      </div>

      <div className="space-y-2 pt-2">
        <Skeleton width="38px" height="24px" />
        <Skeleton width="190px" height="14px" />
        <Skeleton width="245px" height="14px" />
      </div>

      <div className="space-y-2 border-y border-neutral-200 py-5">
        <Skeleton width="168px" height="12px" />
        <Skeleton width="78px" height="14px" />
        <Skeleton width="152px" height="40px" className="mt-3" />
      </div>
    </section>
  );
}
