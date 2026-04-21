-- Precify (Supabase) schema + seed data
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1) Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Men', 'Women', 'Kids')),
  brand text not null,
  name text not null,
  original_price numeric(10,2) not null check (original_price >= 0),
  image_url text not null,
  rating numeric(2,1) not null check (rating >= 0 and rating <= 5),
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public read products" on public.products;
create policy "Public read products"
on public.products
for select
using (true);

-- 2) Wishlist table (auth.users ↔ products)
create table if not exists public.wishlist (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table public.wishlist enable row level security;

drop policy if exists "Users can read their wishlist" on public.wishlist;
create policy "Users can read their wishlist"
on public.wishlist
for select
using (auth.uid() = user_id);

drop policy if exists "Users can add to their wishlist" on public.wishlist;
create policy "Users can add to their wishlist"
on public.wishlist
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can remove from their wishlist" on public.wishlist;
create policy "Users can remove from their wishlist"
on public.wishlist
for delete
using (auth.uid() = user_id);

-- 3) Seed: 100 unique products (Men/Women/Kids) with unique Unsplash placeholders.
-- Using source.unsplash.com with unique sig values to guarantee variety.
insert into public.products (category, brand, name, original_price, image_url, rating) values
('Men','Nike','AirLite Running Sneakers',4999,'https://source.unsplash.com/featured/800x1000?mens-shoes,streetwear&sig=1',4.6),
('Men','Adidas','Ultraboost Knit Trainers',7999,'https://source.unsplash.com/featured/800x1000?adidas,sneakers&sig=2',4.7),
('Men','Puma','Cushion Walk Sneakers',3999,'https://source.unsplash.com/featured/800x1000?puma,shoes&sig=3',4.3),
('Men','Levi''s','501 Straight Denim Jeans',2899,'https://source.unsplash.com/featured/800x1000?mens-jeans,denim&sig=4',4.5),
('Men','Wrangler','Slim Tapered Denim Jeans',2499,'https://source.unsplash.com/featured/800x1000?blue-jeans,men&sig=5',4.2),
('Men','H&M','Relaxed Fit Black Jeans',1799,'https://source.unsplash.com/featured/800x1000?black-jeans,fashion&sig=6',4.1),
('Men','Allen Solly','Oxford Button-Down Shirt',1599,'https://source.unsplash.com/featured/800x1000?oxford-shirt,men&sig=7',4.4),
('Men','Van Heusen','Slim Fit Formal Shirt',1999,'https://source.unsplash.com/featured/800x1000?formal-shirt,men&sig=8',4.5),
('Men','Roadster','Checked Flannel Shirt',1299,'https://source.unsplash.com/featured/800x1000?flannel-shirt,men&sig=9',4.0),
('Men','Jack & Jones','Printed Resort Shirt',1499,'https://source.unsplash.com/featured/800x1000?hawaiian-shirt,men&sig=10',3.9),
('Men','U.S. Polo Assn.','Classic Polo T-Shirt',1299,'https://source.unsplash.com/featured/800x1000?polo-shirt,men&sig=11',4.5),
('Men','Bewakoof','Oversized Graphic T-Shirt',699,'https://source.unsplash.com/featured/800x1000?graphic-tee,men&sig=12',4.1),
('Men','Levi''s','Crew Neck Cotton Tee',799,'https://source.unsplash.com/featured/800x1000?mens-tshirt,minimal&sig=13',4.4),
('Men','H&M','Striped Round Neck Tee',899,'https://source.unsplash.com/featured/800x1000?striped-tshirt,men&sig=14',4.2),
('Men','Fossil','Stainless Steel Chronograph Watch',9999,'https://source.unsplash.com/featured/800x1000?men-watch,chronograph&sig=15',4.8),
('Men','Titan','Leather Strap Analog Watch',3499,'https://source.unsplash.com/featured/800x1000?leather-watch,men&sig=16',4.5),
('Men','Casio','Digital Sports Watch',2999,'https://source.unsplash.com/featured/800x1000?digital-watch,men&sig=17',4.6),
('Men','Timex','Outdoor Rugged Watch',4999,'https://source.unsplash.com/featured/800x1000?outdoor-watch,men&sig=18',4.4),
('Men','Woodland','Slip-On Driving Loafers',2999,'https://source.unsplash.com/featured/800x1000?loafers,men&sig=19',4.1),
('Men','Clarks','Brown Formal Derby Shoes',6499,'https://source.unsplash.com/featured/800x1000?derby-shoes,men&sig=20',4.5),

('Women','Zara','Floral Midi Dress',2999,'https://source.unsplash.com/featured/800x1000?floral-dress,women&sig=21',4.5),
('Women','H&M','A-Line Summer Dress',1999,'https://source.unsplash.com/featured/800x1000?summer-dress,women&sig=22',4.3),
('Women','Forever 21','Bodycon Party Dress',2499,'https://source.unsplash.com/featured/800x1000?party-dress,women&sig=23',4.1),
('Women','ONLY','Cotton Shirt Dress',2199,'https://source.unsplash.com/featured/800x1000?shirt-dress,women&sig=24',4.2),
('Women','Vero Moda','Satin Wrap Top',1599,'https://source.unsplash.com/featured/800x1000?satin-top,women&sig=25',4.3),
('Women','Zara','Lace Cami Top',1499,'https://source.unsplash.com/featured/800x1000?cami-top,women&sig=26',4.4),
('Women','H&M','Classic Crop Top',799,'https://source.unsplash.com/featured/800x1000?crop-top,women&sig=27',4.0),
('Women','Biba','Anarkali Kurti (Floral)',1999,'https://source.unsplash.com/featured/800x1000?kurti,women&sig=28',4.4),
('Women','W','Cotton Straight Kurti',1499,'https://source.unsplash.com/featured/800x1000?cotton-kurti,women&sig=29',4.2),
('Women','Aurelia','Embroidered A-Line Kurti',1799,'https://source.unsplash.com/featured/800x1000?embroidered-kurti,women&sig=30',4.3),
('Women','Global Desi','Kalamkari Print Kurti',1299,'https://source.unsplash.com/featured/800x1000?ethnic-kurti,women&sig=31',4.0),
('Women','FabIndia','Cotton Handloom Saree',3999,'https://source.unsplash.com/featured/800x1000?saree,india&sig=32',4.5),
('Women','Saree Mall','Banarasi Silk Saree',6999,'https://source.unsplash.com/featured/800x1000?banarasi-saree&sig=33',4.8),
('Women','Mirraw','Georgette Party Saree',3499,'https://source.unsplash.com/featured/800x1000?party-saree&sig=34',4.3),
('Women','Lavie','Structured Office Handbag',2999,'https://source.unsplash.com/featured/800x1000?handbag,women&sig=35',4.4),
('Women','Baggit','Crossbody Sling Bag',1999,'https://source.unsplash.com/featured/800x1000?crossbody-bag,women&sig=36',4.3),
('Women','Aldo','Quilted Chain Bag',4999,'https://source.unsplash.com/featured/800x1000?chain-bag,women&sig=37',4.6),
('Women','H&M','Canvas Bucket Bag',1499,'https://source.unsplash.com/featured/800x1000?bucket-bag,women&sig=38',4.1),
('Women','Nike','AirFlex Training Shoes',5499,'https://source.unsplash.com/featured/800x1000?womens-shoes,nike&sig=39',4.6),
('Women','Adidas','Lite Racer Sneakers',4999,'https://source.unsplash.com/featured/800x1000?womens-sneakers,adidas&sig=40',4.5),

('Kids','Lego','City Builder Blocks Set',2499,'https://source.unsplash.com/featured/800x1000?lego,toy&sig=41',4.8),
('Kids','Hot Wheels','Turbo Remote Control Car',1999,'https://source.unsplash.com/featured/800x1000?toy-car,kids&sig=42',4.5),
('Kids','Disney','Soft Teddy Bear Plush',899,'https://source.unsplash.com/featured/800x1000?teddy-bear,toy&sig=43',4.6),
('Kids','Crayola','Art & Craft Starter Kit',699,'https://source.unsplash.com/featured/800x1000?kids-art,craft&sig=44',4.3),
('Kids','Funskool','Family Board Game Set',1199,'https://source.unsplash.com/featured/800x1000?board-game,family&sig=45',4.4),
('Kids','H&M Kids','Dinosaur Print Tee',499,'https://source.unsplash.com/featured/800x1000?kids-tshirt,dinosaur&sig=46',4.2),
('Kids','Max Kids','Cartoon Print T-Shirt',449,'https://source.unsplash.com/featured/800x1000?kids-tshirt,cartoon&sig=47',4.3),
('Kids','UCB Kids','Striped Polo Kids Tee',599,'https://source.unsplash.com/featured/800x1000?kids-polo,striped&sig=48',4.1),
('Kids','Gini & Jony','Pocket Detail Tee',549,'https://source.unsplash.com/featured/800x1000?kids-tee,fashion&sig=49',4.3),
('Kids','Hopscotch','Princess Party Dress',1499,'https://source.unsplash.com/featured/800x1000?kids-dress,party&sig=50',4.6),
('Kids','FirstCry','Tutu Skirt Dress',899,'https://source.unsplash.com/featured/800x1000?tutu-dress,kids&sig=51',4.3),
('Kids','Max Kids','Cotton Maxi Dress',799,'https://source.unsplash.com/featured/800x1000?kids-frock,cotton&sig=52',4.0),
('Kids','H&M Kids','Denim Pinafore Dress',999,'https://source.unsplash.com/featured/800x1000?pinafore-dress,kids&sig=53',4.2),
('Kids','Skechers Kids','Light-Up Sneakers',2999,'https://source.unsplash.com/featured/800x1000?kids-sneakers&sig=54',4.7),
('Kids','Nike Kids','Velcro Sports Shoes',3299,'https://source.unsplash.com/featured/800x1000?kids-shoes,nike&sig=55',4.6),
('Kids','Crocs Kids','Canvas Slip-On Shoes',1799,'https://source.unsplash.com/featured/800x1000?kids-slip-on,shoes&sig=56',4.4),
('Kids','Crocs Kids','Sandals with Straps',999,'https://source.unsplash.com/featured/800x1000?kids-sandals&sig=57',4.2),
('Kids','FirstCry','Colorful Rain Boots',899,'https://source.unsplash.com/featured/800x1000?rain-boots,kids&sig=58',4.1),
('Kids','Hopscotch','Glitter Ballet Flats',999,'https://source.unsplash.com/featured/800x1000?ballet-flats,kids&sig=59',4.3),
('Kids','UCB Kids','Tie-Dye Fun Tee',499,'https://source.unsplash.com/featured/800x1000?tie-dye,kids&sig=60',4.0),

('Men','Reebok','CrossFit Training Shoes',4599,'https://source.unsplash.com/featured/800x1000?training-shoes,men&sig=61',4.4),
('Men','New Balance','Everyday Comfort Runners',6999,'https://source.unsplash.com/featured/800x1000?new-balance,sneakers&sig=62',4.6),
('Men','Tommy Hilfiger','Signature Polo Tee',2699,'https://source.unsplash.com/featured/800x1000?tommy-hilfiger,polo&sig=63',4.5),
('Men','Calvin Klein','Minimal Logo T-Shirt',2499,'https://source.unsplash.com/featured/800x1000?calvin-klein,tshirt&sig=64',4.3),
('Men','Zara','Linen Blend Casual Shirt',2299,'https://source.unsplash.com/featured/800x1000?linen-shirt,men&sig=65',4.2),
('Men','Uniqlo','Supima Cotton Shirt',1999,'https://source.unsplash.com/featured/800x1000?cotton-shirt,men&sig=66',4.4),
('Men','Diesel','Ripped Skinny Jeans',3999,'https://source.unsplash.com/featured/800x1000?ripped-jeans,men&sig=67',4.1),
('Men','Pepe Jeans','Indigo Slim Jeans',3299,'https://source.unsplash.com/featured/800x1000?indigo-jeans,men&sig=68',4.3),
('Men','Seiko','Automatic Analog Watch',15999,'https://source.unsplash.com/featured/800x1000?automatic-watch,men&sig=69',4.7),
('Men','Daniel Wellington','Minimalist Rose Gold Watch',12999,'https://source.unsplash.com/featured/800x1000?rose-gold-watch&sig=70',4.6),

('Women','Mango','Pleated Evening Gown',5999,'https://source.unsplash.com/featured/800x1000?evening-gown,women&sig=71',4.7),
('Women','AND','Polka Dot Wrap Dress',2799,'https://source.unsplash.com/featured/800x1000?wrap-dress,women&sig=72',4.4),
('Women','Biba','Palazzo Kurti Set',2499,'https://source.unsplash.com/featured/800x1000?palazzo,kurti&sig=73',4.5),
('Women','W','Chikankari White Kurti',2199,'https://source.unsplash.com/featured/800x1000?chikankari,kurti&sig=74',4.6),
('Women','FabIndia','Organza Designer Saree',6499,'https://source.unsplash.com/featured/800x1000?organza,saree&sig=75',4.6),
('Women','Saree Mall','Kanjivaram Silk Saree',8999,'https://source.unsplash.com/featured/800x1000?kanjivaram,saree&sig=76',4.9),
('Women','Lavie','Mini Clutch Bag',1799,'https://source.unsplash.com/featured/800x1000?clutch,women&sig=77',4.0),
('Women','Aldo','Boho Fringe Bag',2799,'https://source.unsplash.com/featured/800x1000?fringe-bag,women&sig=78',4.2),
('Women','Puma','Comfort Knit Sneakers',4499,'https://source.unsplash.com/featured/800x1000?womens-knit-sneakers&sig=79',4.4),
('Women','Skechers','Mesh Walking Shoes',3999,'https://source.unsplash.com/featured/800x1000?walking-shoes,women&sig=80',4.2),

('Kids','Mattel','Creative Puzzle Set',799,'https://source.unsplash.com/featured/800x1000?puzzle,kids&sig=81',4.2),
('Kids','LEGO','Space Explorer Kit',2999,'https://source.unsplash.com/featured/800x1000?space-toy,lego&sig=82',4.8),
('Kids','Disney','Character Backpack',1299,'https://source.unsplash.com/featured/800x1000?kids-backpack&sig=83',4.4),
('Kids','H&M Kids','Neon Sports Tee',399,'https://source.unsplash.com/featured/800x1000?neon,kids-tshirt&sig=84',3.9),
('Kids','Gini & Jony','Animal Print T-Shirt',449,'https://source.unsplash.com/featured/800x1000?animal-print,kids&sig=85',4.1),
('Kids','FirstCry','Striped Summer Frock',899,'https://source.unsplash.com/featured/800x1000?kids-frock,striped&sig=86',4.2),
('Kids','Hopscotch','Embroidered Ethnic Dress',1399,'https://source.unsplash.com/featured/800x1000?ethnic-dress,kids&sig=87',4.5),
('Kids','Nike Kids','Everyday Sneakers',2799,'https://source.unsplash.com/featured/800x1000?kids-sneaker&sig=88',4.5),
('Kids','Crocs Kids','Color Pop Sandals',1099,'https://source.unsplash.com/featured/800x1000?kids-sandals,colorful&sig=89',4.1),
('Kids','Skechers Kids','Sporty Slip-On Shoes',2199,'https://source.unsplash.com/featured/800x1000?kids-slipons&sig=90',4.3),

('Men','Decathlon','QuickDry Sports T-Shirt',899,'https://source.unsplash.com/featured/800x1000?sports-tshirt,men&sig=91',4.2),
('Men','Nike','Dri-FIT Training Tee',1599,'https://source.unsplash.com/featured/800x1000?nike,training-shirt&sig=92',4.5),
('Men','Adidas','Performance Track Pants',2499,'https://source.unsplash.com/featured/800x1000?track-pants,men&sig=93',4.3),
('Men','Zara','Textured Overshirt',2999,'https://source.unsplash.com/featured/800x1000?overshirt,men&sig=94',4.4),
('Men','Uniqlo','Stretch Slim Chinos',2799,'https://source.unsplash.com/featured/800x1000?chinos,men&sig=95',4.3),

('Women','Zara','Ruffle Sleeve Blouse',1799,'https://source.unsplash.com/featured/800x1000?ruffle-blouse,women&sig=96',4.3),
('Women','H&M','High-Waist Denim Skirt',1999,'https://source.unsplash.com/featured/800x1000?denim-skirt,women&sig=97',4.2),
('Women','Mango','Classic Trench Coat',7999,'https://source.unsplash.com/featured/800x1000?trench-coat,women&sig=98',4.6),

('Kids','Max Kids','Comfy Hoodie Set',1299,'https://source.unsplash.com/featured/800x1000?kids-hoodie&sig=99',4.3),
('Kids','H&M Kids','Winter Jacket',1999,'https://source.unsplash.com/featured/800x1000?kids-jacket,winter&sig=100',4.4);

