import { getCategories, getCategory, getProducts } from "lib/bazta";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductGrid } from "components/product/product-card";
import { ProductGridSkeleton } from "components/product/product-grid-skeleton";
import { Suspense } from "react";
import { Pagination } from "components/search/pagination";
import { ResultsHeading } from "components/search/results-heading";
import { paginate, parsePage } from "lib/pagination";
import { defaultSort, sorting } from "lib/constants";
import { PageTransition } from "components/page-transition";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ collection: category.handle }));
}

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const category = await getCategory(params.collection);

  if (!category) return notFound();

  return {
    title: category.title,
    description: category.description,
  };
}

type Props = {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// URL data is read inside Suspense so the page's shell can be prefetched.
export default function CategoryPage(props: Props) {
  return (
    <PageTransition>
      <Suspense fallback={<ProductGridSkeleton />}>
        <CategoryResults {...props} />
      </Suspense>
    </PageTransition>
  );
}

async function CategoryResults(props: Props) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const category = await getCategory(params.collection);

  if (!category) return notFound();

  const { sort } = searchParams as { [key: string]: string };
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;
  const products = await getProducts({
    category: category.handle,
    sortKey,
    reverse,
  });
  const page = paginate(products, parsePage(searchParams.page));

  return (
    <div className="flex flex-col gap-6">
      <ResultsHeading
        title={category.title}
        description={category.description}
        count={products.length}
      />
      <ProductGrid products={page.items} />
      <Pagination
        page={page}
        pathname={`/search/${category.handle}`}
        searchParams={searchParams}
      />
    </div>
  );
}
