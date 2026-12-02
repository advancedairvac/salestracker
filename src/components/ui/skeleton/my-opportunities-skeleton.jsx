import Skeleton from "./skeleton";

export default function MyOpportunitiesSkeleton({ count = 3, className = "" }) {
  return (
    <section
      className={`space-y-3 ${className}`}
      aria-label="Loading opportunities"
      aria-busy="true"
      role="status"
    >
      <div className="flex h-12 w-full max-w-[420px] items-center border border-[#d5d5d5] px-3">
        <Skeleton width="84px" height="14px" />
        <Skeleton width="14px" height="8px" className="ml-auto mr-1" />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="border border-[#d5d5d5] bg-white p-3 md:p-4 lg:p-[18px]"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton width="68%" height="17px" />
              <Skeleton width="20px" height="20px" />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 md:mt-6 md:gap-x-4">
              <Skeleton width="42px" height="11px" />
              <Skeleton width="58px" height="11px" />
              <Skeleton width="54px" height="11px" />
              <Skeleton width="38px" height="11px" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
