-- Jalankan seluruh isi file ini di Supabase > SQL Editor > Run
create table profiles(id uuid primary key references auth.users on delete cascade,name text,phone text,role text default 'customer',created_at timestamptz default now());
create table categories(id bigint generated always as identity primary key,name text not null);
create table products(id bigint generated always as identity primary key,name text not null,description text,price int default 0,image text,category_id bigint references categories on delete set null,kind text default 'product',active boolean default true,created_at timestamptz default now());
create table banners(id bigint generated always as identity primary key,title text,subtitle text,image text);
create table faqs(id bigint generated always as identity primary key,q text,a text);
create table testimonials(id bigint generated always as identity primary key,name text,text text);
create table settings(key text primary key,value text);
create table orders(id bigint generated always as identity primary key,user_id uuid references auth.users,items jsonb,total int default 0,method text,proof text,status text default 'pending',kind text default 'shop',note text,created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function handle_new() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into profiles(id,name,phone,role) values(new.id,new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'phone',case when new.email='admin@bbyshaea.com' then 'admin' else 'customer' end); return new; end $$;
create trigger on_auth_user after insert on auth.users for each row execute function handle_new();

alter table profiles enable row level security; alter table categories enable row level security; alter table products enable row level security;
alter table banners enable row level security; alter table faqs enable row level security; alter table testimonials enable row level security;
alter table settings enable row level security; alter table orders enable row level security;

create policy "pub read" on categories for select using(true); create policy "admin all" on categories for all using(is_admin()) with check(is_admin());
create policy "pub read" on products for select using(true); create policy "admin all" on products for all using(is_admin()) with check(is_admin());
create policy "pub read" on banners for select using(true); create policy "admin all" on banners for all using(is_admin()) with check(is_admin());
create policy "pub read" on faqs for select using(true); create policy "admin all" on faqs for all using(is_admin()) with check(is_admin());
create policy "pub read" on testimonials for select using(true); create policy "admin all" on testimonials for all using(is_admin()) with check(is_admin());
create policy "pub read" on settings for select using(true); create policy "admin all" on settings for all using(is_admin()) with check(is_admin());
create policy "own profile" on profiles for select using(id=auth.uid() or is_admin());
create policy "own orders read" on orders for select using(user_id=auth.uid() or is_admin());
create policy "own orders insert" on orders for insert with check(user_id=auth.uid() and status='pending');
create policy "admin orders" on orders for update using(is_admin());
create policy "admin orders del" on orders for delete using(is_admin());

insert into storage.buckets(id,name,public) values('media','media',true);
create policy "media read" on storage.objects for select using(bucket_id='media');
create policy "media upload" on storage.objects for insert to authenticated with check(bucket_id='media');
create policy "media admin" on storage.objects for all using(bucket_id='media' and is_admin());

insert into settings values('dana_number','08xxxxxxxxxx'),('dana_name','bbyshaea'),('qris_image',''),('whatsapp','628xxxxxxxxxx');
insert into categories(name) values('Template'),('Aset Digital'),('Jasa');
insert into banners(title,subtitle) values('Website cantik, tampil premium','Toko digital pastel by @bbyshaea');
insert into faqs(q,a) values('Berapa lama pengerjaan website?','Sekitar 3–7 hari kerja tergantung paket.'),('Bagaimana cara membayar?','Lewat QRIS atau DANA, lalu upload bukti pembayaran.');
insert into testimonials(name,text) values('Dinda','Hasilnya cantik banget, prosesnya cepat!');
