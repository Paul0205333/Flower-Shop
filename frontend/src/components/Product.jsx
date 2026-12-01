import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest, getImage } from "../lib/api";

const formatPrice = (price) => `₱ ${Number(price || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fullName = (person) => [person?.firstName, person?.lastName].filter(Boolean).join(" ") || "Mayumi Customer";

function Stars({ value = 0, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-1" role={interactive ? "radiogroup" : "img"} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className={`text-2xl leading-none ${star <= value ? "text-[#d99a28]" : "text-[#d9cbd1]"} ${interactive ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
        >★</button>
      ))}
    </div>
  );
}

function Product({ productId, token, user, onBack, onAddToCart }) {
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [editingReviewId, setEditingReviewId] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const currentUserId = user?._id || user?.id;
  const myReview = useMemo(() => reviews.find((review) => review.user?._id === currentUserId), [reviews, currentUserId]);

  const loadProductAndReviews = useCallback(async (reviewPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const [productData, reviewData] = await Promise.all([
        apiRequest(`/products/${productId}`),
        apiRequest(`/reviews/product/${productId}?page=${reviewPage}&limit=10`),
      ]);
      setProduct(productData.product);
      setReviews(reviewData.reviews || []);
      setAverageRating(reviewData.averageRating || 0);
      setReviewTotal(reviewData.pagination?.total || 0);
      setPages(reviewData.pagination?.pages || 1);
      setPage(reviewPage);
    } catch (requestError) {
      setError(requestError.message || "Unable to load this flower.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProductAndReviews(1);
  }, [loadProductAndReviews]);


  const beginEdit = () => {
    if (!myReview) return;
    setEditingReviewId(myReview._id);
    setReviewRating(myReview.rating);
    setReviewComment(myReview.comment || "");
    setNotice("You are editing your review.");
  };

  const cancelEdit = () => {
    setEditingReviewId("");
    setReviewRating(myReview?.rating || 5);
    setReviewComment(myReview?.comment || "");
    setNotice("");
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!token) {
      setNotice("Please sign in to leave a review.");
      return;
    }
    setSubmitting(true);
    setNotice("");
    try {
      if (editingReviewId) {
        await apiRequest(`/reviews/${editingReviewId}`, {
          token,
          method: "PATCH",
          body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() }),
        });
        setNotice("Your review has been updated.");
      } else {
        await apiRequest(`/reviews/product/${productId}`, {
          token,
          method: "POST",
          body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() }),
        });
        setNotice("Thank you! Your review has been published.");
      }
      setEditingReviewId("");
      await loadProductAndReviews(1);
    } catch (requestError) {
      setNotice(requestError.message || "Unable to submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async () => {
    if (!myReview || !window.confirm("Delete your review? This cannot be undone.")) return;
    try {
      await apiRequest(`/reviews/${myReview._id}`, { token, method: "DELETE" });
      setReviewRating(5);
      setReviewComment("");
      setEditingReviewId("");
      setNotice("Your review has been deleted.");
      await loadProductAndReviews(1);
    } catch (requestError) {
      setNotice(requestError.message || "Unable to delete your review.");
    }
  };

  if (loading && !product) {
    return <main className="mx-auto max-w-6xl px-5 py-20 text-center text-[#796d73]">Loading flower details...</main>;
  }
  if (error && !product) {
    return <main className="mx-auto max-w-6xl px-5 py-16"><button onClick={onBack} className="mb-6 text-sm font-semibold text-[#a83f5b]">← Back to products</button><div className="rounded-2xl bg-white p-8 text-center text-[#a83f5b]">{error}</div></main>;
  }
  if (!product) return null;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 pb-16 sm:px-8">
      <button onClick={onBack} className="mb-6 text-sm font-semibold text-[#a83f5b] transition hover:underline">← Back to products</button>

      <section className="grid gap-8 rounded-3xl border-2 border-[#9b8b92] bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-[#fff8fb] p-5 sm:min-h-[460px]">
          <img src={getImage(product)} alt={product.name} className="max-h-[440px] w-full object-contain" />
        </div>
        <div className="flex flex-col py-2">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#a83f5b]">{product.category?.name || "Mayumi Flowers"}</p>
          <h1 className="mt-3 font-serif text-4xl font-bold italic leading-tight text-[#393438] sm:text-5xl">{product.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Stars value={Math.round(averageRating)} />
            <span className="text-sm font-semibold text-[#51464c]">{averageRating ? averageRating.toFixed(1) : "No ratings yet"}</span>
            <span className="text-sm text-[#796d73]">({reviewTotal} {reviewTotal === 1 ? "review" : "reviews"})</span>
          </div>
          <p className="mt-6 font-serif text-3xl font-bold text-[#a83f5b]">{formatPrice(product.price)}</p>
          <p className={`mt-2 text-sm font-medium ${product.stock > 0 ? "text-emerald-700" : "text-rose-700"}`}>{product.stock > 0 ? `${product.stock} available` : "Currently out of stock"}</p>
          <p className="mt-7 whitespace-pre-line text-sm leading-7 text-[#62575d]">{product.description}</p>

          <div className="mt-7 grid gap-4 border-y border-[#eadde3] py-5 sm:grid-cols-2">
            {product.flowerType && <div><p className="text-xs font-bold uppercase tracking-wide text-[#a83f5b]">Flower type</p><p className="mt-1 text-sm text-[#51464c]">{product.flowerType}</p></div>}
            {product.colors?.length > 0 && <div><p className="text-xs font-bold uppercase tracking-wide text-[#a83f5b]">Colors</p><p className="mt-1 text-sm text-[#51464c]">{product.colors.join(", ")}</p></div>}
            {product.occasion?.length > 0 && <div className="sm:col-span-2"><p className="text-xs font-bold uppercase tracking-wide text-[#a83f5b]">Perfect for</p><p className="mt-1 text-sm text-[#51464c]">{product.occasion.join(", ")}</p></div>}
            <div><p className="text-xs font-bold uppercase tracking-wide text-[#a83f5b]">Availability</p><p className="mt-1 text-sm text-[#51464c]">{product.isAvailable ? "Available" : "Unavailable"}</p></div>
          </div>
          <button disabled={!product.stock || !product.isAvailable} onClick={() => onAddToCart?.(product)} className="mt-auto rounded-xl bg-[#a83f5b] px-6 py-4 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-[#87334a] disabled:cursor-not-allowed disabled:opacity-40">Add to Cart</button>
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="h-fit rounded-2xl border-2 border-[#9b8b92] bg-white p-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a83f5b]">Share your experience</p>
          <h2 className="mt-2 font-serif text-3xl font-bold italic">Write a Review</h2>
          {!user ? (
            <p className="mt-4 text-sm leading-6 text-[#796d73]">Sign in to rate this flower and share your experience with other customers.</p>
          ) : myReview && !editingReviewId ? (
            <div className="mt-4">
              <p className="text-sm leading-6 text-[#62575d]">You have already reviewed this flower. You can update or delete your review.</p>
              <div className="mt-4 flex flex-wrap gap-3"><button onClick={beginEdit} className="rounded-lg bg-[#a83f5b] px-4 py-2 text-sm font-semibold text-white">Edit my review</button><button onClick={deleteReview} className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700">Delete</button></div>
            </div>
          ) : (
            <form onSubmit={submitReview} className="mt-5 space-y-4">
              <div><label className="mb-2 block text-sm font-semibold text-[#51464c]">Your rating</label><Stars value={reviewRating} interactive onChange={setReviewRating} /></div>
              <div><label htmlFor="product-review" className="mb-2 block text-sm font-semibold text-[#51464c]">Your review</label><textarea id="product-review" value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} rows={5} maxLength={1000} placeholder="Tell others what you think about this flower..." className="w-full rounded-xl border border-[#d9cbd1] bg-[#fffafd] p-3 text-sm outline-none focus:border-[#a83f5b]" /></div>
              <div className="flex flex-wrap gap-3"><button disabled={submitting} className="rounded-xl bg-[#a83f5b] px-5 py-3 text-sm font-bold text-white hover:bg-[#87334a] disabled:opacity-50">{submitting ? "Submitting..." : editingReviewId ? "Save changes" : "Publish review"}</button>{editingReviewId && <button type="button" onClick={cancelEdit} className="rounded-xl border border-[#cbb9c2] px-5 py-3 text-sm font-semibold text-[#62575d]">Cancel</button>}</div>
            </form>
          )}
          {notice && <p className="mt-4 rounded-lg bg-[#fff0f3] px-3 py-2 text-sm text-[#a83f5b]">{notice}</p>}
        </div>

        <div>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a83f5b]">Customer feedback</p><h2 className="mt-1 font-serif text-3xl font-bold italic">Reviews ({reviewTotal})</h2></div><div className="text-right"><p className="font-serif text-3xl font-bold text-[#a83f5b]">{averageRating ? averageRating.toFixed(1) : "—"}<span className="text-lg">/5</span></p><p className="text-xs text-[#796d73]">Average rating</p></div></div>
          {reviews.length ? <div className="space-y-4">
            {reviews.map((review) => (
              <article key={review._id} className="rounded-2xl border border-[#e3d5dc] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold text-[#393438]">{fullName(review.user)}</p><p className="mt-1 text-xs text-[#8a7d83]">{new Date(review.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</p></div><Stars value={review.rating} /></div>
                {review.comment ? <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#62575d]">{review.comment}</p> : <p className="mt-4 text-sm italic text-[#8a7d83]">No written comment.</p>}
                {review.user?._id === currentUserId && <p className="mt-3 text-xs font-semibold text-[#a83f5b]">Your review</p>}
              </article>
            ))}
            {pages > 1 && <div className="flex items-center justify-between rounded-xl bg-white p-3"><button disabled={page <= 1 || loading} onClick={() => loadProductAndReviews(page - 1)} className="rounded-lg border border-[#d9cbd1] px-4 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-sm text-[#796d73]">Page {page} of {pages}</span><button disabled={page >= pages || loading} onClick={() => loadProductAndReviews(page + 1)} className="rounded-lg border border-[#d9cbd1] px-4 py-2 text-sm disabled:opacity-40">Next</button></div>}
          </div> : <div className="rounded-2xl border border-dashed border-[#cbb9c2] bg-white p-10 text-center"><p className="font-serif text-xl font-bold italic text-[#51464c]">No reviews yet</p><p className="mt-2 text-sm text-[#796d73]">Be the first to share your experience with this flower.</p></div>}
        </div>
      </section>
    </main>
  );
}

export default Product;
