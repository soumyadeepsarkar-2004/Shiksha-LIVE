/**
 * @module src/components/student/CourseReviewsSection.tsx
 * @description Verified student course review composer & ratings showcase matching Stitch aesthetic.
 */
"use client";

import { useState } from "react";
import { Star, Award, ShieldCheck, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import type { PublicCourseReview } from "@/services/review.service";

interface CourseReviewsSectionProps {
  courseId: string;
  isEnrolled: boolean;
  initialAverageRating: number | null;
  initialReviewCount: number;
  initialReviews: PublicCourseReview[];
}

export default function CourseReviewsSection({
  courseId,
  isEnrolled,
  initialAverageRating,
  initialReviewCount,
  initialReviews,
}: CourseReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicCourseReview[]>(initialReviews);
  const [averageRating, setAverageRating] = useState<number | null>(initialAverageRating);
  const [reviewCount, setReviewCount] = useState<number>(initialReviewCount);

  const existingOwn = initialReviews.find((r) => r.isOwnReview);
  const [rating, setRating] = useState<number>(existingOwn?.rating || 5);
  const [title, setTitle] = useState<string>(existingOwn?.title || "");
  const [comment, setComment] = useState<string>(existingOwn?.comment || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch(`/api/courses/${courseId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: title.trim() || null,
          comment,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to submit review");
      }

      setReviews(json.data.reviews || []);
      setAverageRating(json.data.averageRating ?? null);
      setReviewCount(json.data.reviewCount ?? 0);
      setFeedback("Your verified cohort review has been saved.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOwn = async () => {
    setDeleting(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch(`/api/courses/${courseId}/reviews`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to delete review");
      }

      setReviews(json.data.reviews || []);
      setAverageRating(json.data.averageRating ?? null);
      setReviewCount(json.data.reviewCount ?? 0);
      setTitle("");
      setComment("");
      setRating(5);
      setFeedback("Your review was removed.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section id="reviews" className="space-y-6 pt-2 scroll-mt-24">
      <div className="border-b border-[#E6E8E0] pb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-headline font-medium text-[#084036] tracking-tight">
            Verified Scholar Reviews
          </h2>
          <p className="text-xs text-[#6D7D77] mt-1">
            Only enrolled cohort learners can publish ratings and testimonials.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F3F2E7] border border-[#E6E8E0] rounded-full px-4 py-1.5 text-xs">
          <Star className="w-4 h-4 fill-[#084036] text-[#084036]" />
          <span className="font-semibold text-[#084036]">
            {averageRating !== null ? `${averageRating} / 5.0` : "New Cohort"}
          </span>
          <span className="text-[#6D7D77]">
            ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      {isEnrolled && (
        <form
          onSubmit={handleSave}
          className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#084036]">
              <ShieldCheck className="w-4 h-4 text-[#147A65]" />
              <span>Share Your Verified Cohort Experience</span>
            </div>

            <div className="flex items-center gap-1" role="radiogroup" aria-label="Course star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 hover:scale-110 transition"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? "fill-[#084036] text-[#084036]"
                        : "text-[#B5C0BA]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {feedback && (
            <div className="p-3 rounded-2xl bg-[#E7FCEB] border border-[#A7EBC0] text-xs text-[#084036] font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <input
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline summary (optional, e.g. Practical live doubt sessions)"
            className="w-full glass-input px-4 py-2 rounded-2xl text-xs bg-white"
          />

          <textarea
            required
            minLength={8}
            maxLength={1000}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share how this cohort, DPP practice, or mentorship helped you..."
            className="w-full glass-input px-4 py-2.5 rounded-2xl text-xs bg-white"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            {reviews.some((r) => r.isOwnReview) ? (
              <button
                type="button"
                onClick={handleDeleteOwn}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 px-3 py-1.5 rounded-full hover:bg-red-50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? "Removing..." : "Delete Review"}</span>
              </button>
            ) : (
              <span className="text-[11px] text-[#6D7D77]">
                Posted publicly under your Scholar name &amp; headline
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-forest px-5 py-2 text-xs gap-1.5 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{reviews.some((r) => r.isOwnReview) ? "Update Review" : "Publish Review"}</span>
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="p-6 rounded-3xl border border-[#E6E8E0] bg-white text-center space-y-1.5">
          <p className="text-xs font-semibold text-[#084036]">No verified learner reviews yet</p>
          <p className="text-[11px] text-[#6D7D77]">
            Enroll in this cohort to be among the first scholars to share feedback.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="p-5 rounded-2xl border border-[#E6E8E0] bg-white shadow-sm space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? "fill-[#084036] text-[#084036]"
                            : "text-[#D4DCD7]"
                        }`}
                      />
                    ))}
                  </div>

                  {rev.isCertified ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036]">
                      <Award className="w-3 h-3" />
                      <span>Certified Graduate</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F3F2E7] text-[#147A65] border border-[#E6E8E0]">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified Scholar</span>
                    </span>
                  )}
                </div>

                {rev.title && (
                  <h3 className="text-xs font-semibold text-[#084036]">{rev.title}</h3>
                )}

                <p className="text-xs text-[#4B5B56] leading-relaxed">{rev.comment}</p>
              </div>

              <div className="pt-2 border-t border-[#E6E8E0] flex items-center justify-between text-[11px] text-[#6D7D77]">
                <div className="truncate">
                  <span className="font-semibold text-[#084036]">{rev.authorName}</span>
                  {rev.authorHeadline && <span className="ml-1.5">• {rev.authorHeadline}</span>}
                </div>
                <span className="shrink-0">
                  {new Date(rev.updatedAt).toLocaleDateString([], {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
