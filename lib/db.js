import initSqlJs from "sql.js";
import path from "path";
import fs from "fs";

let db = null;
let SQL = null;

function getDbFilePath() {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "products.sqlite");
}

async function getConnection() {
  if (!SQL) {
    SQL = await initSqlJs();
  }

  if (!db) {
    const dbFile = getDbFilePath();
    let buffer = null;

    if (fs.existsSync(dbFile)) {
      buffer = fs.readFileSync(dbFile);
    }

    db = new SQL.Database(buffer);
    await initializeSchemaAndSeed(db);
    saveDatabase(db);
  }

  return db;
}

function saveDatabase(database) {
  const dbFile = getDbFilePath();
  const data = database.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbFile, buffer);
}

function initializeSchemaAndSeed(database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      imageUrl TEXT,
      productCategory TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  const result = database.exec("SELECT COUNT(*) as count FROM products");
  const rowCount = result.length > 0 && result[0].values.length > 0 
    ? result[0].values[0][0] 
    : 0;

  if (rowCount === 0) {
    const now = new Date().toISOString();
    const stmt = database.prepare(`
      INSERT INTO products (name, description, price, imageUrl, productCategory, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      {
        name: "The Pragmatic Programmer",
        description:
          "Classic book on software craftsmanship and pragmatic thinking in software development.",
        price: 42.99,
        imageUrl:
          "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
        productCategory: "Books"
      },
      {
        name: "Clean Code",
        description:
          "A handbook of agile software craftsmanship with a focus on writing clean, maintainable code.",
        price: 37.5,
        imageUrl:
          "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80",
        productCategory: "Books"
      },
      {
        name: "Minimalist Ceramic Coffee Mug",
        description:
          "11oz matte white ceramic mug with a modern minimalist design, perfect for your morning coffee.",
        price: 14.99,
        imageUrl:
          "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=900&q=80",
        productCategory: "Coffee Mug"
      },
      {
        name: "Insulated Travel Coffee Mug",
        description:
          "Stainless steel double-wall insulated tumbler that keeps beverages hot or cold for hours.",
        price: 24.95,
        imageUrl:
          "https://images.unsplash.com/photo-1481391032119-d89fee407e44?auto=format&fit=crop&w=900&q=80",
        productCategory: "Coffee Mug"
      },
      {
        name: "Classic Aviator Sunglasses",
        description:
          "Metal frame aviator sunglasses with polarized lenses and UV400 protection.",
        price: 29.99,
        imageUrl:
          "https://images.unsplash.com/photo-1504033019-393ed86c14c6?auto=format&fit=crop&w=900&q=80",
        productCategory: "Sunglasses"
      },
      {
        name: "Retro Round Sunglasses",
        description:
          "Lightweight round sunglasses with tinted lenses and a vintage-inspired frame.",
        price: 19.99,
        imageUrl:
          "https://images.unsplash.com/photo-1534237710431-e2fc698436d0?auto=format&fit=crop&w=900&q=80",
        productCategory: "Sunglasses"
      }
    ];

    for (const p of products) {
      stmt.bind([
        p.name,
        p.description,
        p.price,
        p.imageUrl,
        p.productCategory,
        now,
        now
      ]);
      stmt.step();
      stmt.reset();
    }

    stmt.free();
    saveDatabase(database);
  }
}

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  
  const columns = result[0].columns;
  const values = result[0].values;
  
  return values.map((row) => {
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

export async function getAllProducts() {
  const database = await getConnection();
  const result = database.exec("SELECT * FROM products ORDER BY id");
  return rowsToObjects(result);
}

export async function getProductsByCategory(productCategory) {
  const database = await getConnection();
  const stmt = database.prepare(
    "SELECT * FROM products WHERE productCategory = ? ORDER BY id"
  );
  stmt.bind([productCategory]);
  
  const rows = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    rows.push(row);
  }
  stmt.free();
  
  return rows;
}

export async function getProductById(id) {
  const database = await getConnection();
  const stmt = database.prepare("SELECT * FROM products WHERE id = ?");
  stmt.bind([id]);
  
  let product = null;
  if (stmt.step()) {
    product = stmt.getAsObject();
  }
  stmt.free();
  
  return product;
}
