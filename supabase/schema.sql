-- Cotton Flare E-Commerce Database Schema for Supabase (PostgreSQL)
-- Run this in your Supabase SQL Editor when connecting your live Supabase project.

create extension if not exists "pgcrypto";

-- 1. Profiles (extends Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own non-role profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public can view categories"
  on public.categories for select using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2) not null check (original_price >= 0),
  discount_percent int not null default 0,
  category_slug text not null references public.categories(slug) on update cascade,
  section_tag text not null default 'catalogue',
  image text not null,
  images jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  stock int not null default 10 check (stock >= 0),
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Public can view active products"
  on public.products for select using (is_active = true);

create policy "Admins can manage products"
  on public.products for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 4. Orders & Order Items
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  subtotal numeric(10, 2) not null,
  discount numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  payment_status text not null default 'CREATED' check (payment_status in ('CREATED', 'PAID', 'FAILED', 'REFUNDED')),
  payment_method text,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  razorpay_signature text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Customers can read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Admins can read and update all orders"
  on public.orders for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text not null,
  variant text not null default 'Standard',
  quantity int not null check (quantity > 0),
  unit_price numeric(10, 2) not null
);

alter table public.order_items enable row level security;

create policy "Customers can read own order items"
  on public.order_items for select
  using (exists (select 1 from public.orders where id = order_id and user_id = auth.uid()));

create policy "Admins can manage order items"
  on public.order_items for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 5. Newsletter & Contact Messages
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert with check (true);

create policy "Admins can read subscribers"
  on public.newsletter_subscribers for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 6. Atomic Stock Decrement RPC (called by server/Edge Function after Razorpay verification)
create or replace function public.decrement_product_stock(p_product_id uuid, p_qty int)
returns boolean
language plpgsql
security definer
as $$
declare
  updated_rows int;
begin
  update public.products
  set stock = stock - p_qty
  where id = p_product_id and stock >= p_qty;

  get diagnostics updated_rows = row_count;
  return updated_rows > 0;
end;
$$;
