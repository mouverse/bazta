import { CategoryChips } from "components/search/search-toolbar";
import { getCategorySummaries } from "lib/bazta";
import { Suspense } from "react";

// Search lives in the header, and so do the categories on desktop. The page
// only adds what the header can't: chips on small screens, and sort.
export default async function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getCategorySummaries();

  return (
    <>
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 pt-6 lg:px-6 lg:pt-10">
        <Suspense fallback={<div className="h-9 lg:hidden" />}>
          <CategoryChips categories={categories} />
        </Suspense>
        {children}
      </div>
    </>
  );
}
