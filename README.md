## Amazon-style Product Search App (Next.js + SQLite)

This is a simple Amazon-style product search app built with **Next.js** and **SQLite**.  
It has two main pages:

- **`/productSearch`**: Search and filter products, view them in a grid, and navigate to details.
- **`/productDetail?productId=...`**: View full details for a single product.

The app uses a `products` table stored in a local SQLite database, with a `productCategory` field that can be used for filtering.

### Tech stack

- **Next.js 14 (pages router)**
- **React 18**
- **SQLite** via `sql.js` (pure JavaScript, no native compilation required)

---

### Getting started

**Important:** If you had a previous failed installation, clean up first:

```bash
# Remove the failed node_modules folder
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue

# Remove package-lock.json if it exists
Remove-Item package-lock.json -ErrorAction SilentlyContinue
```

1. **Install dependencies**

   From the project root (`Assignment 2`):

   ```bash
   npm install
   ```

2. **Run the development server**

   ```bash
   npm run dev
   ```

3. **Open the app in your browser**

   Go to `http://localhost:3000`  
   You’ll be redirected to `http://localhost:3000/productSearch`.

---

### Database and schema

The SQLite database file is created automatically in the `data` folder as `products.sqlite` the first time the server code runs.

The `products` table has the following fields:

- **`id`**: integer primary key (auto-increment)
- **`name`**: product name
- **`description`**: product description
- **`price`**: numeric price
- **`imageUrl`**: URL of a product image
- **`productCategory`**: category of the product (used for filtering)
- **`createdAt`**: ISO timestamp
- **`updatedAt`**: ISO timestamp

On first run, the table is automatically seeded with sample products in three categories:

- **Books**
- **Coffee Mug**
- **Sunglasses**

You can see and adjust this in `lib/db.js`.

---

### APIs

#### `GET /api/products`

Returns products from the `products` table, with optional search and category filtering.

**Query parameters:**

- **`search`** (optional): text to search for; interpreted as a JavaScript **regular expression**.  
  - Example: `?search=Clean` matches any product with "Clean" in its name or description.
  - Example: `?search=^The` matches products whose name/description starts with `"The"`.
  - If the regex is invalid, the API falls back to a simple case-insensitive substring search.
- **`productCategory`** (optional): filters products by the `productCategory` column.
  - Example: `?productCategory=Books`
  - Example: `?search=coffee&productCategory=Coffee Mug`

**Response:**

```json
{
  "products": [
    {
      "id": 1,
      "name": "The Pragmatic Programmer",
      "description": "...",
      "price": 42.99,
      "imageUrl": "https://...",
      "productCategory": "Books",
      "createdAt": "2026-02-17T12:34:56.000Z",
      "updatedAt": "2026-02-17T12:34:56.000Z"
    }
  ]
}
```

#### `GET /api/products/[id]`

Returns details for a single product identified by `id`.

**Example:**

- `GET /api/products/1`

**Response:**

```json
{
  "product": {
    "id": 1,
    "name": "The Pragmatic Programmer",
    "description": "...",
    "price": 42.99,
    "imageUrl": "https://...",
    "productCategory": "Books",
    "createdAt": "2026-02-17T12:34:56.000Z",
    "updatedAt": "2026-02-17T12:34:56.000Z"
  }
}
```

---

### Pages

#### `pages/productSearch.js`

- Displays a **search bar** and **category dropdown** (Books, Coffee Mugs, Sunglasses).
- Calls the **`/api/products`** API with:
  - `search` (regex-enabled) and
  - optional `productCategory`.
- Shows results in a **responsive card grid** (image, name, category badge, short description, price).
- Each card links to `productDetail` with `productId` as a query parameter, e.g. `/productDetail?productId=1`.

#### `pages/productDetail.js`

- Reads `productId` from the query string.
- Calls **`/api/products/[id]`** to retrieve product details.
- Renders:
  - Image
  - Name
  - Category badge
  - Price
  - Full description
  - Product ID and timestamps
- Includes a link back to the product search page.

---

### Notes

- Search is intentionally simple and implemented using JavaScript **regex** on the API side, **not** using a search engine like Elasticsearch.
- `productCategory` is required on the DB schema and is used as the filter in the search API and dropdown on the search page.
- This app uses `sql.js` instead of `better-sqlite3` to avoid native compilation issues on Windows. `sql.js` is a pure JavaScript SQLite implementation that works without requiring C++ build tools.

