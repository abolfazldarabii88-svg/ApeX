-- Demo seed data. Image paths are intentionally stable placeholders for files uploaded to Storage.
insert into public.categories (name,slug,description,sort_order) values
 ('Motorsport Watches','motorsport-watches','Precision timepieces inspired by racing heritage.',1),
 ('Carbon Fiber','carbon-fiber','Autoclave-cured carbon fiber components and lifestyle goods.',2),
 ('Racing Equipment','racing-equipment','Track-ready equipment for the serious driver.',3),
 ('Sports Car Accessories','sports-car-accessories','Premium details for the road and paddock.',4),
 ('Collectible Models','collectible-models','Scale icons and limited-run collector pieces.',5),
 ('Limited Editions','limited-editions','Numbered APEX exclusives and collaborations.',6)
on conflict (slug) do nothing;
insert into public.brands (name,slug,description,website_url) values
 ('APEX Atelier','apex-atelier','APEX house label for numbered automotive objects.','https://apex.example'),
 ('Chronosport','chronosport','Swiss-made racing chronographs.','https://chronosport.example'),
 ('Veloce Works','veloce-works','Carbon engineering for the modern garage.','https://veloce.example'),
 ('Gridline','gridline','Track essentials developed with professional drivers.','https://gridline.example'),
 ('Scalehaus','scalehaus','Museum-grade automotive miniatures.','https://scalehaus.example')
on conflict (slug) do nothing;

insert into public.products (category_id,brand_id,name,slug,sku,short_description,description,status,base_price,compare_at_price,specifications,is_featured,is_limited_edition,limited_edition_number) values
 ((select id from categories where slug='motorsport-watches'),(select id from brands where slug='chronosport'),'Chronosport GP-R Chronograph','chronosport-gp-r-chronograph','CSP-GPR-001','A 44mm automatic chronograph with a forged-carbon dial.','Built for the pit lane and finished for the boardroom. The GP-R pairs a column-wheel chronograph with a racing-inspired tachymeter bezel.','active',4850,5200,'{"case":"Grade 5 titanium","movement":"Automatic column-wheel chronograph","water_resistance":"100m","strap":"Perforated Italian leather","diameter":"44mm"}',true,false,null),
 ((select id from categories where slug='carbon-fiber'),(select id from brands where slug='veloce-works'),'Veloce Works Carbon Travel Case','veloce-carbon-travel-case','VWC-TC-001','A lightweight hard-shell case for watches and essentials.','Autoclave-cured 3K twill carbon fiber with a precision-machined aluminum frame and Alcantara interior.','active',695,795,'{"material":"3K twill carbon fiber","interior":"Black Alcantara","capacity":"2 watches + accessories","weight":"420g"}',true,false,null),
  ((select id from categories where slug='racing-equipment'),(select id from brands where slug='gridline'),'Gridline Apex GT Gloves','gridline-apex-gt-gloves','GLV-AGT-001','FIA 8856-2018 homologated racing gloves.','Seamless palm construction and external stitching deliver direct wheel feel without sacrificing protection.','active',285,null,'{"homologation":"FIA 8856-2018","construction":"Aramid outer with silicone grip","closure":"Elasticated wrist","sizes":"S-XXL"}',true,false,null),
  ((select id from categories where slug='sports-car-accessories'),(select id from brands where slug='apex-atelier'),'APEX Titanium Key Fob','apex-titanium-key-fob','APX-KF-001','A machined titanium key fob with black PVD details.','A tactile daily object finished with the APEX monogram and supplied with a split-ring hardware set.','active',145,null,'{"material":"Grade 5 titanium","finish":"Black PVD + bead blast","dimensions":"58 x 28 x 5mm"}',false,false,null),
 ((select id from categories where slug='collectible-models'),(select id from brands where slug='scalehaus'),'Scalehaus 1:18 GT-R LM 1995','scalehaus-gt-r-lm-1995','SH-GTR-018','Museum-grade 1:18 resin model of a 1995 endurance racer.','Hand-finished, individually numbered model with opening display case and archival specification card.','active',420,0,'{"scale":"1:18","material":"Resin composite","edition":"250 pieces","features":"Opening display case, numbered plaque"}',true,true,'118 / 250'),
  ((select id from categories where slug='limited-editions'),(select id from brands where slug='apex-atelier'),'APEX x Chronosport Founders Edition','apex-chronosport-founders-edition','APX-CS-FE-001','A numbered 50-piece collaboration for the APEX launch collection.','A collector-grade chronograph presented in a carbon fiber presentation case with signed provenance card.','active',12500,null,'{"edition":"50 pieces","case":"Forged carbon + titanium","movement":"Automatic chronograph","includes":"Signed provenance card, presentation case"}',true,true,'01 / 50')
on conflict (slug) do nothing;

insert into public.product_variants (product_id,name,sku,price,option_values) values
 ((select id from products where slug='gridline-apex-gt-gloves'),'Medium','GLV-AGT-001-M',285,'{"size":"M"}'),
 ((select id from products where slug='gridline-apex-gt-gloves'),'Large','GLV-AGT-001-L',285,'{"size":"L"}'),
  ((select id from products where slug='gridline-apex-gt-gloves'),'XL','GLV-AGT-001-XL',285,'{"size":"XL"}') on conflict (sku) do nothing;

insert into public.product_images (product_id,storage_path,alt_text,is_primary,sort_order)
select id, 'catalog/'||slug||'/hero.webp', name, true, 0 from public.products
on conflict (product_id,storage_path) do nothing;
insert into public.inventory (product_id,quantity_on_hand,reorder_level)
select p.id, case when p.is_limited_edition then 50 else 100 end, case when p.is_limited_edition then 5 else 15 end
from public.products p
where not exists(select 1 from public.product_variants v where v.product_id = p.id and v.is_active)
  and not exists(select 1 from public.inventory i where i.product_id=p.id and i.variant_id is null);
insert into public.inventory (product_id,variant_id,quantity_on_hand,reorder_level)
select v.product_id,v.id,35,8 from public.product_variants v where not exists(select 1 from inventory i where i.variant_id=v.id);
insert into public.coupons (code,description,discount_type,discount_value,minimum_order_amount,maximum_discount_amount,expires_at) values
 ('APEXWELCOME','10% off your first APEX order','percentage',10,250,500,now()+interval '180 days'),
 ('PADDOCK250','$250 off orders over $2,500','fixed',250,2500,null,now()+interval '90 days') on conflict (code) do nothing;
