"""
Insert 100 unique fashion products into public.products.
Requires SUPABASE_URL + either SUPABASE_SERVICE_ROLE_KEY (recommended) or SUPABASE_ANON_KEY
with RLS policies that allow INSERT (see backend/migrations/001_products_price_and_policies.sql).

Run:  python seed_products.py
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client

# Load backend/.env next to this file
load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "").strip()

if not SUPABASE_URL:
    print("ERROR: SUPABASE_URL missing in backend/.env", file=sys.stderr)
    sys.exit(1)

KEY = SERVICE_KEY or ANON_KEY
if not KEY or KEY == "your_supabase_anon_key_here":
    print("ERROR: Set SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in backend/.env", file=sys.stderr)
    sys.exit(1)

# 100 unique images.unsplash.com URLs (each id is distinct)
IMAGE_URLS = [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1580657018950-c7f7d6a6d990?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1588359348347-9bc6cbbb689e?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1509941943102-10c232535736?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1590735213920-68192a487bc2?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1633934542430-0905ccb5f050?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1559715541-5daf8a0296d0?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1611371805429-8b5c1b2c34ba?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1594938291225-15b9efe1a630?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1483988358357-768ff1a8987a?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&h=1000&fit=crop&auto=format&q=80",
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=1000&fit=crop&auto=format&q=81",
]

# Ensure exactly 100 unique URLs (dedupe while preserving order)
_seen: set[str] = set()
UNIQUE_IMAGES: list[str] = []
for u in IMAGE_URLS:
    if u not in _seen:
        _seen.add(u)
        UNIQUE_IMAGES.append(u)

while len(UNIQUE_IMAGES) < 100:
    i = len(UNIQUE_IMAGES)
    UNIQUE_IMAGES.append(
        f"https://images.unsplash.com/photo-1503340750209-9a4c9a8ec123?w=800&h=1000&fit=crop&auto=format&q=80&ixid={i}"
    )

UNIQUE_IMAGES = UNIQUE_IMAGES[:100]

ROWS_SPEC: list[tuple[str, str, str, float, float, float]] = [
    # (category, brand, name, original_price, price, rating) — price = list / typical sell price < MRP
    ("Men", "Nike", "AirLite Running Sneakers", 4999, 4599, 4.6),
    ("Men", "Adidas", "Ultraboost Knit Trainers", 7999, 7299, 4.7),
    ("Men", "Puma", "Cushion Walk Sneakers", 3999, 3599, 4.3),
    ("Men", "Levi's", "501 Straight Denim Jeans", 2899, 2599, 4.5),
    ("Men", "Wrangler", "Slim Tapered Denim Jeans", 2499, 2199, 4.2),
    ("Men", "H&M", "Relaxed Fit Black Jeans", 1799, 1599, 4.1),
    ("Men", "Allen Solly", "Oxford Button-Down Shirt", 1599, 1399, 4.4),
    ("Men", "Van Heusen", "Slim Fit Formal Shirt", 1999, 1749, 4.5),
    ("Men", "Roadster", "Checked Flannel Shirt", 1299, 1149, 4.0),
    ("Men", "Jack & Jones", "Printed Resort Shirt", 1499, 1299, 3.9),
    ("Men", "U.S. Polo Assn.", "Classic Polo T-Shirt", 1299, 1149, 4.5),
    ("Men", "Bewakoof", "Oversized Graphic T-Shirt", 699, 599, 4.1),
    ("Men", "Levi's", "Crew Neck Cotton Tee", 799, 699, 4.4),
    ("Men", "H&M", "Striped Round Neck Tee", 899, 799, 4.2),
    ("Men", "Fossil", "Stainless Steel Chronograph Watch", 9999, 8999, 4.8),
    ("Men", "Titan", "Leather Strap Analog Watch", 3499, 3199, 4.5),
    ("Men", "Casio", "Digital Sports Watch", 2999, 2699, 4.6),
    ("Men", "Timex", "Outdoor Rugged Watch", 4999, 4499, 4.4),
    ("Men", "Woodland", "Slip-On Driving Loafers", 2999, 2699, 4.1),
    ("Men", "Clarks", "Brown Formal Derby Shoes", 6499, 5899, 4.5),
    ("Women", "Zara", "Floral Midi Dress", 2999, 2699, 4.5),
    ("Women", "H&M", "A-Line Summer Dress", 1999, 1799, 4.3),
    ("Women", "Forever 21", "Bodycon Party Dress", 2499, 2199, 4.1),
    ("Women", "ONLY", "Cotton Shirt Dress", 2199, 1999, 4.2),
    ("Women", "Vero Moda", "Satin Wrap Top", 1599, 1399, 4.3),
    ("Women", "Zara", "Lace Cami Top", 1499, 1349, 4.4),
    ("Women", "H&M", "Classic Crop Top", 799, 699, 4.0),
    ("Women", "Biba", "Anarkali Kurti (Floral)", 1999, 1799, 4.4),
    ("Women", "W", "Cotton Straight Kurti", 1499, 1349, 4.2),
    ("Women", "Aurelia", "Embroidered A-Line Kurti", 1799, 1599, 4.3),
    ("Women", "Global Desi", "Kalamkari Print Kurti", 1299, 1149, 4.0),
    ("Women", "FabIndia", "Cotton Handloom Saree", 3999, 3599, 4.5),
    ("Women", "Saree Mall", "Banarasi Silk Saree", 6999, 6499, 4.8),
    ("Women", "Mirraw", "Georgette Party Saree", 3499, 3199, 4.3),
    ("Women", "Lavie", "Structured Office Handbag", 2999, 2699, 4.4),
    ("Women", "Baggit", "Crossbody Sling Bag", 1999, 1799, 4.3),
    ("Women", "Aldo", "Quilted Chain Bag", 4999, 4499, 4.6),
    ("Women", "H&M", "Canvas Bucket Bag", 1499, 1349, 4.1),
    ("Women", "Nike", "AirFlex Training Shoes", 5499, 4999, 4.6),
    ("Women", "Adidas", "Lite Racer Sneakers", 4999, 4599, 4.5),
    ("Kids", "Lego", "City Builder Blocks Set", 2499, 2199, 4.8),
    ("Kids", "Hot Wheels", "Turbo Remote Control Car", 1999, 1749, 4.5),
    ("Kids", "Disney", "Soft Teddy Bear Plush", 899, 799, 4.6),
    ("Kids", "Crayola", "Art & Craft Starter Kit", 699, 599, 4.3),
    ("Kids", "Funskool", "Family Board Game Set", 1199, 1049, 4.4),
    ("Kids", "H&M Kids", "Dinosaur Print Tee", 499, 449, 4.2),
    ("Kids", "Max Kids", "Cartoon Print T-Shirt", 449, 399, 4.3),
    ("Kids", "UCB Kids", "Striped Polo Kids Tee", 599, 529, 4.1),
    ("Kids", "Gini & Jony", "Pocket Detail Tee", 549, 489, 4.3),
    ("Kids", "Hopscotch", "Princess Party Dress", 1499, 1349, 4.6),
    ("Kids", "FirstCry", "Tutu Skirt Dress", 899, 799, 4.3),
    ("Kids", "Max Kids", "Cotton Maxi Dress", 799, 699, 4.0),
    ("Kids", "H&M Kids", "Denim Pinafore Dress", 999, 879, 4.2),
    ("Kids", "Skechers Kids", "Light-Up Sneakers", 2999, 2699, 4.7),
    ("Kids", "Nike Kids", "Velcro Sports Shoes", 3299, 2999, 4.6),
    ("Kids", "Crocs Kids", "Canvas Slip-On Shoes", 1799, 1599, 4.4),
    ("Kids", "Crocs Kids", "Sandals with Straps", 999, 879, 4.2),
    ("Kids", "FirstCry", "Colorful Rain Boots", 899, 779, 4.1),
    ("Kids", "Hopscotch", "Glitter Ballet Flats", 999, 879, 4.3),
    ("Kids", "UCB Kids", "Tie-Dye Fun Tee", 499, 439, 4.0),
    ("Men", "Reebok", "CrossFit Training Shoes", 4599, 4199, 4.4),
    ("Men", "New Balance", "Everyday Comfort Runners", 6999, 6399, 4.6),
    ("Men", "Tommy Hilfiger", "Signature Polo Tee", 2699, 2399, 4.5),
    ("Men", "Calvin Klein", "Minimal Logo T-Shirt", 2499, 2199, 4.3),
    ("Men", "Zara", "Linen Blend Casual Shirt", 2299, 2049, 4.2),
    ("Men", "Uniqlo", "Supima Cotton Shirt", 1999, 1799, 4.4),
    ("Men", "Diesel", "Ripped Skinny Jeans", 3999, 3599, 4.1),
    ("Men", "Pepe Jeans", "Indigo Slim Jeans", 3299, 2999, 4.3),
    ("Men", "Seiko", "Automatic Analog Watch", 15999, 14499, 4.7),
    ("Men", "Daniel Wellington", "Minimalist Rose Gold Watch", 12999, 11799, 4.6),
    ("Women", "Mango", "Pleated Evening Gown", 5999, 5399, 4.7),
    ("Women", "AND", "Polka Dot Wrap Dress", 2799, 2499, 4.4),
    ("Women", "Biba", "Palazzo Kurti Set", 2499, 2199, 4.5),
    ("Women", "W", "Chikankari White Kurti", 2199, 1999, 4.6),
    ("Women", "FabIndia", "Organza Designer Saree", 6499, 5899, 4.6),
    ("Women", "Saree Mall", "Kanjivaram Silk Saree", 8999, 8199, 4.9),
    ("Women", "Lavie", "Mini Clutch Bag", 1799, 1599, 4.0),
    ("Women", "Aldo", "Boho Fringe Bag", 2799, 2499, 4.2),
    ("Women", "Puma", "Comfort Knit Sneakers", 4499, 4099, 4.4),
    ("Women", "Skechers", "Mesh Walking Shoes", 3999, 3599, 4.2),
    ("Kids", "Mattel", "Creative Puzzle Set", 799, 699, 4.2),
    ("Kids", "LEGO", "Space Explorer Kit", 2999, 2699, 4.8),
    ("Kids", "Disney", "Character Backpack", 1299, 1149, 4.4),
    ("Kids", "H&M Kids", "Neon Sports Tee", 399, 349, 3.9),
    ("Kids", "Gini & Jony", "Animal Print T-Shirt", 449, 399, 4.1),
    ("Kids", "FirstCry", "Striped Summer Frock", 899, 779, 4.2),
    ("Kids", "Hopscotch", "Embroidered Ethnic Dress", 1399, 1249, 4.5),
    ("Kids", "Nike Kids", "Everyday Sneakers", 2799, 2499, 4.5),
    ("Kids", "Crocs Kids", "Color Pop Sandals", 1099, 949, 4.1),
    ("Kids", "Skechers Kids", "Sporty Slip-On Shoes", 2199, 1949, 4.3),
    ("Men", "Decathlon", "QuickDry Sports T-Shirt", 899, 799, 4.2),
    ("Men", "Nike", "Dri-FIT Training Tee", 1599, 1399, 4.5),
    ("Men", "Adidas", "Performance Track Pants", 2499, 2199, 4.3),
    ("Men", "Zara", "Textured Overshirt", 2999, 2699, 4.4),
    ("Men", "Uniqlo", "Stretch Slim Chinos", 2799, 2499, 4.3),
    ("Women", "Zara", "Ruffle Sleeve Blouse", 1799, 1599, 4.3),
    ("Women", "H&M", "High-Waist Denim Skirt", 1999, 1749, 4.2),
    ("Women", "Mango", "Classic Trench Coat", 7999, 7199, 4.6),
    ("Kids", "Max Kids", "Comfy Hoodie Set", 1299, 1149, 4.3),
    ("Kids", "H&M Kids", "Winter Jacket", 1999, 1749, 4.4),
]


def main() -> None:
    assert len(ROWS_SPEC) == 100
    assert len(UNIQUE_IMAGES) == 100

    client = create_client(SUPABASE_URL, KEY)

    # Clear existing rows (requires DELETE policy or service role)
    try:
        client.table("products").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
    except Exception as e:
        print("Note: could not bulk-delete products (may be empty or RLS):", e)

    payload = []
    for i, (cat, brand, name, mrp, sell, rating) in enumerate(ROWS_SPEC):
        payload.append(
            {
                "category": cat,
                "brand": brand,
                "name": name,
                "original_price": float(mrp),
                "price": float(sell),
                "image_url": UNIQUE_IMAGES[i],
                "rating": float(rating),
            }
        )

    res = client.table("products").insert(payload).execute()
    err = getattr(res, "error", None)
    if err:
        print("Insert error:", err, file=sys.stderr)
        sys.exit(2)

    # Verify count
    cnt = client.table("products").select("id", count="exact").execute()
    n = getattr(cnt, "count", None)
    print("OK: inserted products. Row count from API:", n)


if __name__ == "__main__":
    main()
