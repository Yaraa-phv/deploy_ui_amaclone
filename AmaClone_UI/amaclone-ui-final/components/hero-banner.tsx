import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function HeroBanner() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg')] bg-cover bg-center opacity-10"></div>
      <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-32">
        <div className="max-w-2xl">
          <h1 className="mb-4 text-4xl font-bold leading-tight md:text-6xl">
            Shop the Latest
            <span className="block text-orange-400">Electronics & More</span>
          </h1>
          <p className="mb-8 text-lg text-slate-300 md:text-xl">
            Discover amazing deals on premium products. Free shipping on orders
            over $50. Shop now and save big!
          </p>
          <div className="flex flex-wrap gap-4">
            <Button
              asChild
              size="lg"
              className="bg-orange-500 hover:bg-white hover:text-orange-500"
            >
              <Link href="/products">
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            {/* <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white text-slate-900 hover:bg-orange-500 hover:text-white"
            >
              <Link href="/products?category=electronics">
                Browse Electronics
              </Link>
            </Button> */}
          </div>
        </div>
      </div>
    </div>
  );
}
