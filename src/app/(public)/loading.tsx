export default function PublicLoading() {
  return (
    <div className="fixmate-container space-y-8 py-12">
      <div className="h-64 animate-pulse rounded-[16px] bg-muted" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-[12px] bg-muted" />
        ))}
      </div>
    </div>
  );
}
