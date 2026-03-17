'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RatingStars } from '@/components/rating-stars';
import { ProductCard } from '@/components/product-card';
import { useCartStore } from '@/lib/store/cart-store';
import { useWishlistStore } from '@/lib/store/wishlist-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { productsApi, reviewsApi, type Product, type Review } from '@/lib/api';
import { ShoppingCart, Heart, ChevronLeft, ChevronRight, Check, Truck, RotateCcw, Shield, ThumbsUp, Star } from 'lucide-react';
import { toast } from 'sonner';

interface PageProps { params: { id: string } }

export default function ProductDetailPage({ params }: PageProps) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const { isLoggedIn, user } = useAuthStore();

  const inWishlist = product ? isInWishlist(product.id) : false;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productsApi.getById(params.id),
      reviewsApi.getByProduct(params.id),
    ]).then(([prod, revs]) => {
      setProduct(prod);
      setReviews(revs);
      if (prod.categoryId) {
        productsApi.getAll({ categoryId: prod.categoryId })
          .then((all) => setRelatedProducts(all.filter((p) => p.id !== params.id).slice(0, 4)))
          .catch(console.error);
      }
    }).catch(() => notFound())
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-lg bg-slate-200" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-8 animate-pulse rounded bg-slate-200" />)}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (!isLoggedIn) { toast.error('Please sign in to add items to cart'); router.push('/login'); return; }
    for (let i = 0; i < quantity; i++) {
      await addToCart({ productId: product.id, id: product.id, name: product.name, price: product.price, image: product.image || '', inStock: product.inStock ?? true });
    }
    toast.success(`Added ${quantity} item(s) to cart!`);
  };

  const handleWishlistToggle = async () => {
    if (!isLoggedIn) { toast.error('Please sign in to save items'); router.push('/login'); return; }
    if (inWishlist) {
      await removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      await addToWishlist({ productId: product.id, id: product.id, name: product.name, price: product.price, originalPrice: product.originalPrice, image: product.image || '', rating: product.rating || 0, inStock: product.inStock ?? true });
      toast.success('Added to wishlist!');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) { toast.error('Please sign in to leave a review'); return; }
    setSubmittingReview(true);
    try {
      const newReview = await reviewsApi.create({
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [newReview, ...prev]);
      setShowReviewForm(false);
      setReviewTitle(''); setReviewComment(''); setReviewRating(5);
      toast.success('Review submitted!');
    } catch {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const images = product.images && product.images.length > 0 ? product.images : [product.image || ''];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-4">
        <Link href="/products" className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700">
          <ChevronLeft className="h-4 w-4" />Back to Products
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
            {images[currentImageIndex] && (
              <Image src={images[currentImageIndex]} alt={product.name} fill className="object-cover" priority />
            )}
            {discount > 0 && (
              <div className="absolute left-4 top-4 rounded-md bg-red-500 px-3 py-1 text-sm font-bold text-white">
                -{discount}% OFF
              </div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={() => setCurrentImageIndex((p) => p === 0 ? images.length - 1 : p - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg hover:bg-white">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button onClick={() => setCurrentImageIndex((p) => p === images.length - 1 ? 0 : p + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg hover:bg-white">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setCurrentImageIndex(i)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 ${i === currentImageIndex ? 'border-orange-500' : 'border-slate-200'}`}>
                  <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.brand && <div className="mb-2 text-sm text-orange-600">{product.brand}</div>}
          <h1 className="mb-4 text-3xl font-bold text-slate-900">{product.name}</h1>
          <div className="mb-4 flex items-center gap-4">
            <RatingStars rating={product.rating || 0} size="lg" showNumber />
            <span className="text-sm text-slate-600">({(product.reviews || 0).toLocaleString()} reviews)</span>
          </div>
          <div className="mb-6 flex items-baseline gap-3">
            <span className="text-4xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-slate-500 line-through">${product.originalPrice.toFixed(2)}</span>
                <span className="rounded-md bg-red-100 px-2 py-1 text-sm font-semibold text-red-600">
                  Save ${(product.originalPrice - product.price).toFixed(2)}
                </span>
              </>
            )}
          </div>
          {product.description && <p className="mb-6 text-slate-700">{product.description}</p>}
          {product.features && product.features.length > 0 && (
            <div className="mb-6">
              <h3 className="mb-3 font-semibold text-slate-900">Key Features:</h3>
              <ul className="space-y-2">
                {product.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
                    <span className="text-slate-700">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mb-6 space-y-3 rounded-lg bg-slate-50 p-4">
            <div className="flex items-center gap-3 text-sm"><Truck className="h-5 w-5 text-orange-500" /><span>Free shipping on orders over $50</span></div>
            <div className="flex items-center gap-3 text-sm"><RotateCcw className="h-5 w-5 text-orange-500" /><span>30-day easy returns</span></div>
            <div className="flex items-center gap-3 text-sm"><Shield className="h-5 w-5 text-orange-500" /><span>2-year warranty included</span></div>
          </div>
          {product.inStock ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-semibold text-slate-900">Quantity:</label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</Button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <Button variant="outline" size="sm" onClick={() => setQuantity(Math.min(10, quantity + 1))}>+</Button>
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleAddToCart} size="lg" className="flex-1 bg-orange-500 hover:bg-orange-600">
                  <ShoppingCart className="mr-2 h-5 w-5" />Add to Cart
                </Button>
                <Button onClick={handleWishlistToggle} variant="outline" size="lg">
                  <Heart className={`h-5 w-5 ${inWishlist ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-red-50 p-4 text-center">
              <p className="font-semibold text-red-600">Out of Stock</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Customer Reviews ({reviews.length})</h2>
          {isLoggedIn && (
            <Button onClick={() => setShowReviewForm(!showReviewForm)} variant="outline">
              {showReviewForm ? 'Cancel' : 'Write a Review'}
            </Button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={handleSubmitReview} className="mb-8 rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-semibold text-slate-900">Your Review</h3>
            <div className="mb-4">
              <Label>Rating</Label>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} type="button" onClick={() => setReviewRating(r)}>
                    <Star className={`h-6 w-6 ${r <= reviewRating ? 'fill-orange-400 text-orange-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <Label htmlFor="review-title">Title</Label>
              <input id="review-title" value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Summarize your experience" required />
            </div>
            <div className="mb-4">
              <Label htmlFor="review-comment">Review</Label>
              <Textarea id="review-comment" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)}
                className="mt-1" placeholder="Share your experience with this product" rows={4} required />
            </div>
            <Button type="submit" disabled={submittingReview} className="bg-orange-500 hover:bg-orange-600">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        )}

        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-lg border bg-white p-6 shadow-sm">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{review.userName}</span>
                      {review.verified && (
                        <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Verified Purchase</span>
                      )}
                    </div>
                    <RatingStars rating={review.rating} size="sm" />
                  </div>
                  <span className="text-sm text-slate-500">{review.date}</span>
                </div>
                {review.title && <h4 className="mb-2 font-semibold text-slate-900">{review.title}</h4>}
                {review.comment && <p className="mb-3 text-slate-700">{review.comment}</p>}
                {review.helpful !== undefined && (
                  <button className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                    <ThumbsUp className="h-4 w-4" />Helpful ({review.helpful})
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <p className="text-slate-600">No reviews yet. Be the first to review this product!</p>
          </div>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Related Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
