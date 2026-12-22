import { ProductCatalogue } from './ProductCatalogue';
import { ProductsHero } from './ProductsHero';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 06: the Unicity supplements Dr. Dieter recommends. */
export function ProductsPage() {
  return (
    <main className="flex-1 bg-surface">
      <ScrollReveal>
        <div className="px-6 pt-10 pb-16 md:px-10 lg:px-page lg:pt-14 lg:pb-24">
          <ProductsHero />
          <ProductCatalogue />
        </div>
      </ScrollReveal>
    </main>
  );
}
