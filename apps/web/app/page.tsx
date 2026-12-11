import { CategoryRows } from "components/home/category-rows";
import { HeroCarousel } from "components/home/hero-carousel";
import { MembershipBanner } from "components/home/membership-banner";
import { ProductRail } from "components/product/product-rail";
import {
  getCategorySummaries,
  getFeaturedProducts,
  getProducts,
} from "lib/bazta";
import { SITE_NAME } from "lib/constants";
import { memberSavingPercent } from "lib/bazta/pricing";
import { PageTransition } from "components/page-transition";

export const metadata = {
  description: `${SITE_NAME}: everyday products at fair prices, with lower prices for members.`,
  openGraph: {
    type: "website",
  },
};

export default async function HomePage() {
  const [featured, categories, products, newest] = await Promise.all([
    getFeaturedProducts(),
    getCategorySummaries(),
    getProducts(),
    getProducts({ sortKey: "CREATED_AT", reverse: true }),
  ]);

  const titles = new Map(categories.map((c) => [c.handle, c.title]));
  const inStock = (list: typeof products) => list.filter((p) => p.stock > 0);
  const bestDeals = inStock(products)
    .toSorted((a, b) => memberSavingPercent(b) - memberSavingPercent(a))
    .slice(0, 12);
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <PageTransition>
      <>
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-20 px-4 pt-6 lg:px-6">
          <HeroCarousel
            slides={featured.map((product) => ({
              product,
              categoryTitle: titles.get(product.category) ?? product.category,
            }))}
          />

          <ProductRail
            title="New arrivals"
            description="Just landed in the catalogue."
            products={inStock(newest).slice(0, 12)}
            href="/search?sort=latest-desc"
          />

          <section className="flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Shop by category
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {categories.length} categories, {total} products
              </p>
            </div>
            <CategoryRows categories={categories} />
          </section>

          <ProductRail
            title="Biggest member savings"
            description="The deepest member discounts right now."
            products={bestDeals}
            href="/search"
          />

          <MembershipBanner products={products} />

          {categories.slice(0, 3).map((category) => (
            <ProductRail
              key={category.handle}
              title={category.title}
              description={category.description}
              products={products.filter((p) => p.category === category.handle)}
              href={`/search/${category.handle}`}
            />
          ))}
        </div>
      </>
    </PageTransition>
  );
}
