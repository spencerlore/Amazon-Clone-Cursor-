import { getAllProducts, getProductsByCategory } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const { search = "", productCategory } = req.query;

  let products;
  if (productCategory && productCategory.trim() !== "") {
    products = await getProductsByCategory(productCategory.trim());
  } else {
    products = await getAllProducts();
  }

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch.length > 0) {
    let regex;
    try {
      regex = new RegExp(trimmedSearch, "i");
    } catch (err) {
      // Invalid regex, fall back to simple substring match
      const lower = trimmedSearch.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          (p.description || "").toLowerCase().includes(lower)
      );
      return res.status(200).json({ products });
    }

    products = products.filter(
      (p) => regex.test(p.name) || regex.test(p.description || "")
    );
  }

  return res.status(200).json({ products });
}

