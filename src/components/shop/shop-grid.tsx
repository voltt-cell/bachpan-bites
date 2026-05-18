"use client";

import { ProductCard, type ProductCardProduct } from "@/components/shop/product-card";
import { StaggerGrid, StaggerItem } from "@/components/ui/motion";

export function ShopGrid({ products }: { products: ProductCardProduct[] }) {
  return (
    <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {products.map((p) => (
        <StaggerItem key={p.id}>
          <ProductCard product={p} />
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
