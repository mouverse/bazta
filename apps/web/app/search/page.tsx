import { Button } from "@/components/ui/button";
import { ProductGrid } from "components/product/product-card";
import { ProductGridSkeleton } from "components/product/product-grid-skeleton";
import { Pagination } from "components/search/pagination";
import { ResultsHeading } from "components/search/results-heading";
import { defaultSort, sorting } from "lib/constants";
import { getProducts } from "lib/bazta";
import { paginate, parsePage } from "lib/pagination";
import { SearchX } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PageTransition } from "components/page-transition";

export const metadata = {
  title: "All products",
  description: "Browse and search every product in the store.",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// URL data is read inside Suspense so the page's shell can be prefetched.
export default function SearchPage(props: { searchParams: SearchParams }) {
  return (
    <PageTransition>
      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </PageTransition>
  );
}

async function SearchResults(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const { sort, q: searchValue } = searchParams as { [key: string]: string };
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  const products = await getProducts({ sortKey, reverse, query: searchValue });
  const page = paginate(products, parsePage(searchParams.page));

  return (
    <div className="flex flex-col gap-6">
      <ResultsHeading
        title={searchValue ? "Search results" : "All products"}
        count={products.length}
        query={searchValue}
      />
      {products.length > 0 ? (
        <>
          <ProductGrid products={page.items} />
          <Pagination
            page={page}
            pathname="/search"
            searchParams={searchParams}
          />
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-20 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <div>
            <p className="text-lg font-semibold">
              Nothing matches “{searchValue}”
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the spelling, or browse a category instead.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/search">Clear search</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
