import { Gallery } from "components/product/gallery";
import { ProductDescription } from "components/product/product-description";
import { ProductRail } from "components/product/product-rail";
import {
  getCategory,
  getProduct,
  getProductRecommendations,
  getProducts,
} from "lib/bazta";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "components/page-transition";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata(props: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const product = await getProduct(params.handle);

  if (!product) return notFound();

  const { url, width, height, altText: alt } = product.featuredImage;

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      images: [{ url, width, height, alt }],
    },
  };
}

export default function ProductPage(props: {
  params: Promise<{ handle: string }>;
}) {
  // URL data (params) is read inside Suspense so the shared App Shell can be
  // prefetched; product pages are prerendered, so the fallback rarely shows.
  return (
    <PageTransition>
      <>
        <Suspense fallback={<ProductSkeleton />}>
          <ProductContent params={props.params} />
        </Suspense>
      </>
    </PageTransition>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-screen-2xl gap-10 px-4 pt-6 lg:grid-cols-[1.2fr_1fr] lg:px-6">
      <div className="aspect-square animate-pulse rounded-3xl bg-muted" />
      <div className="flex flex-col gap-4">
        <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-12 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProduct(handle);

  if (!product) return notFound();

  const [category, related] = await Promise.all([
    getCategory(product.category),
    getProductRecommendations(product),
  ]);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    sku: product.sku,
    gtin: product.gtin ?? undefined,
    description: product.description,
    image: product.featuredImage.url,
    offers: {
      "@type": "Offer",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      priceCurrency: product.currencyCode,
      price: product.regularPrice,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-20 px-4 pt-6 lg:px-6">
        <div className="flex flex-col gap-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            {category ? (
              <Link
                href={`/search/${category.handle}`}
                className="hover:text-foreground"
              >
                {category.title}
              </Link>
            ) : null}
            <ChevronRight className="size-3.5" />
            <span className="truncate text-foreground">{product.title}</span>
          </nav>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <Gallery images={product.images.slice(0, 6)} />
            <div className="lg:sticky lg:top-32 lg:self-start">
              <ProductDescription product={product} />
            </div>
          </div>
        </div>
        <ProductRail
          title={category ? `More from ${category.title}` : "You may also like"}
          products={related}
          href={category ? `/search/${category.handle}` : undefined}
        />
      </div>
    </>
  );
}
