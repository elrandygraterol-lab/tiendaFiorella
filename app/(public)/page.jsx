'use client'
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import OurSpecs from "@/components/OurSpec";
import ProductCatalog from "@/components/ProductCatalog";

export default function Home() {
    return (
        <div>
            <Hero />
            <ProductCatalog />
            <OurSpecs />
            <Newsletter />
        </div>
    );
}
