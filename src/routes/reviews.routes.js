import { Router } from "express";
import prisma from "../config/db.js"; 

const router = Router();


router.get("/", async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const total = reviews.length;
    const avgRating = total
      ? Number(
          (
            reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
            total
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      reviews,
      avgRating,
      total,
    });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
});


router.post("/", async (req, res) => {
  try {
    const { name, rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: "Comment is required" });
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be a whole number between 1 and 5" });
    }

    const created = await prisma.review.create({
      data: {
        name: (name && String(name).trim()) || "Anonymous",
        rating: numericRating,
        comment: String(comment).trim(),
      },
    });

    return res.status(201).json({ review: created });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return res.status(500).json({ message: "Failed to save review" });
  }
});

export default router;