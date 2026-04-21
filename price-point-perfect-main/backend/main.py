import hashlib
import os
from typing import Literal

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client

load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:8080")

if not SUPABASE_URL or not SUPABASE_ANON_KEY:
    raise RuntimeError("Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment")

supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

app = FastAPI(title="Precify API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _stable_int(seed: str) -> int:
    return int(hashlib.sha256(seed.encode("utf-8")).hexdigest()[:8], 16)


def _category_to_ui(cat: str) -> Literal["men", "women", "kids"]:
    c = (cat or "").strip().lower()
    if c.startswith("m"):
        return "men"
    if c.startswith("w"):
        return "women"
    return "kids"


SUBCATEGORIES = {
    "men": ["Shirts", "T-Shirts", "Jeans", "Watches", "Shoes"],
    "women": ["Kurtis", "Sarees", "Dresses", "Tops", "Handbags"],
    "kids": ["T-Shirts", "Dresses", "Shoes", "Toys"],
}


def _mk_platform_prices(product_id: str, name: str, brand: str, base: float):
    # base = original_price (MRP). We generate 3 platform offers around it.
    n = _stable_int(product_id)
    # Discounts/markups in rupees
    d1 = 50 + (n % 400)  # 50..449
    d2 = 80 + ((n >> 3) % 550)  # 80..629
    d3 = 30 + ((n >> 7) % 300)  # 30..329

    amazon = max(99, int(round(base - d1)))
    flipkart = max(99, int(round(base - d2)))
    ajio = max(99, int(round(base - d3)))

    q = f"{name} {brand}".strip().replace(" ", "+")
    return [
        {"platform": "Amazon", "price": amazon, "url": f"https://www.amazon.in/s?k={q}"},
        {"platform": "Flipkart", "price": flipkart, "url": f"https://www.flipkart.com/search?q={q}"},
        {"platform": "Ajio", "price": ajio, "url": f"https://www.ajio.com/search/?text={q}"},
    ]


def _to_product_dto(row: dict) -> dict:
    pid = row["id"]
    category = _category_to_ui(row.get("category", ""))
    mrp = float(row.get("original_price") or 0)
    # Optional listing/sale price from DB; platform mock deals are derived from MRP
    base = mrp

    prices = _mk_platform_prices(pid, row.get("name", ""), row.get("brand", ""), base)
    lowest = min(p["price"] for p in prices) if prices else int(mrp)

    subcats = SUBCATEGORIES[category]
    subcategory = subcats[_stable_int(pid + category) % len(subcats)]

    review_count = 80 + (_stable_int(pid + "reviews") % 1400)

    badge = None
    if float(row.get("rating") or 0) >= 4.6:
        badge = "new"
    elif mrp > 0 and ((mrp - lowest) / mrp) >= 0.12:
        badge = "sale"

    return {
        "id": pid,
        "name": row.get("name", ""),
        "brand": row.get("brand", ""),
        "category": category,
        "subcategory": subcategory,
        # UI uses this as the struck-through reference (MRP)
        "price": int(round(mrp)),
        "rating": float(row.get("rating") or 0),
        "reviewCount": int(review_count),
        "image": row.get("image_url", ""),
        "prices": prices,
        **({"badge": badge} if badge else {}),
    }


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/products")
def get_products(
    sort: Literal["category", "rating", "price"] | None = Query(
        default=None, description="Sort by category, rating, or price (low-to-high)."
    ),
    category: Literal["men", "women", "kids"] | None = Query(
        default=None, description="Optional category filter."
    ),
):
    # Pull raw rows from Supabase then map to UI Product shape.
    q = supabase.table("products").select("*")

    # We store category as 'Men'/'Women'/'Kids' per requirement; filter accordingly if requested.
    if category:
        q = q.eq("category", category.capitalize())

    if sort == "category":
        q = q.order("category", desc=False).order("rating", desc=True)
    elif sort == "rating":
        q = q.order("rating", desc=True)
    elif sort == "price":
        # Prefer listing price when column exists
        q = q.order("price", desc=False)

    res = q.execute()
    if getattr(res, "error", None):
        raise HTTPException(status_code=500, detail="Failed to fetch products")

    rows = res.data or []
    return [_to_product_dto(r) for r in rows]


@app.get("/product-comparison/{product_id}")
def product_comparison(product_id: str):
    # Fetch product to build stable, realistic search links + a base price.
    res = supabase.table("products").select("*").eq("id", product_id).limit(1).execute()
    if getattr(res, "error", None):
        raise HTTPException(status_code=500, detail="Failed to fetch product")
    rows = res.data or []
    if not rows:
        raise HTTPException(status_code=404, detail="Product not found")

    row = rows[0]
    base = float(row.get("original_price") or 0)
    prices = _mk_platform_prices(product_id, row.get("name", ""), row.get("brand", ""), base)
    return sorted(prices, key=lambda x: x["price"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)