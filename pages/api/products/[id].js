import { getProductById } from "../../../lib/db";

export default async function handler(req, res) {
  const {
    query: { id },
    method
  } = req;

  if (method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return res.status(400).json({ message: "Invalid productId" });
  }

  const product = await getProductById(numericId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.status(200).json({ product });
}

