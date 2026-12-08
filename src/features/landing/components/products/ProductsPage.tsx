import { ProductCatalogue } from './ProductCatalogue';
import { ProductsHero } from './ProductsHero';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 06: the Unicity supplements Dr. Dieter recommends. */
export function ProductsPage() {
  return (
    <main className="flex-1 bg-surface">
      <ScrollReveal>
        <div className="mx-auto max-w-360 px-6 pt-10 pb-16 md:px-10 lg:px-20 lg:pt-14 lg:pb-24 3xl:max-w-400">
          <ProductsHero />
          <ProductCatalogue />
        </div>
      </ScrollReveal>
    </main>
  );
}
