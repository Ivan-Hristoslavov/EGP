-- =====================================================================
-- Launch content for the redesigned site
-- =====================================================================
-- Run ONCE, after the new code is live and the clinic has confirmed the
-- prices in part 1 and the opening hours in part 8. Run it as a whole: if one
-- part fails, nothing is changed.
--
-- Prices, durations and texts come from the clinic's redesign documents.
-- The number after "was" is the value in the database when this was written
-- (20 December 2026).

BEGIN;

-- 1. Prices that differ from the documents. These are what clients PAY online.
UPDATE services SET price = 220.0 WHERE slug = 'injectable-mesotherapy'; -- Injectable Mesotherapy, was 200
UPDATE services SET price = 200.0 WHERE slug = 'microneedling-facial'; -- Microneedling Facial, was 170
UPDATE services SET price = 950.0 WHERE slug = 'sculptra-face'; -- Sculptra® Collagen Biostimulator, was 790
UPDATE services SET price = 329.0 WHERE slug = 'bruxism-grinding'; -- Bruxism / Teeth Grinding, was 279
UPDATE services SET price = 179.0 WHERE slug = 'gummy-smile'; -- Gummy Smile, was 129
UPDATE services SET price = 1050.0 WHERE slug = '5-point-facelift'; -- 5 Points Non-Surgical Face Lift, was 950
UPDATE services SET price = 750.0 WHERE slug = 'jawline-filler'; -- Jawline Definition, was 550

-- 2. Durations that differ. They decide how long the calendar is blocked.
UPDATE services SET duration = 90 WHERE slug = 'exosomes-face'; -- Exosomes Therapy, was 45
UPDATE services SET duration = 90 WHERE slug = 'prp-face'; -- PRP/PRF Plasma Facial, was 45
UPDATE services SET duration = 90 WHERE slug = 'sculptra-face'; -- Sculptra® Collagen Biostimulator, was 60
UPDATE services SET duration = 120 WHERE slug = '5-point-facelift'; -- 5 Points Non-Surgical Face Lift, was 60

-- 3. Two new categories.
INSERT INTO service_categories (main_tab_id, name, slug, display_order)
SELECT tab.id, new.name, new.slug, new.display_order
FROM main_tabs tab
CROSS JOIN (VALUES
  ('PICOSURE', 'picosure', 90),
  ('LASER HAIR REMOVAL', 'laser-hair-removal', 91)
) AS new(name, slug, display_order)
WHERE tab.slug = 'book-now'
  AND NOT EXISTS (
    SELECT 1 FROM service_categories existing
    WHERE existing.main_tab_id = tab.id AND existing.slug = new.slug
  );

-- 4. New treatments, switched OFF. The site already shows them and leads to the
-- free consultation; switch one on in Admin > Services to take bookings for it.
INSERT INTO services
  (category_id, name, slug, description, duration, price, downtime_days, is_active)
SELECT category.id, new.name, new.slug, new.description, new.duration,
       new.price, new.downtime_days, FALSE
FROM (VALUES
  ('face', 'Jalupro Young Eye (3 Sessions Recommended)', 'jalupro-young-eye', 'Our Jalupro Young Eye treatment is an advanced injectable skin booster designed to rejuvenate the delicate eye area, improving hydration, firmness and overall skin quality for a fresher, more rested appearance.', 30, 159.0, 0),
  ('face', 'JULÄINE™', 'julaine', 'JULÄINE™ by Nordberg Medical is an advanced regenerative injectable designed to support your skin''s natural collagen production, helping improve firmness, structure and overall skin quality through gradual, natural-looking rejuvenation.', 90, 950.0, 0),
  ('face', 'Profhilo — Two Sessions', 'profhilo-two-sessions', 'Experience the full Profhilo® treatment protocol with two sessions, spaced approximately four weeks apart, designed to progressively improve skin hydration, firmness, elasticity and radiance.', 45, 690.0, 0),
  ('face', 'PRP/PRF Under Eye Treatment', 'prp-under-eye', 'Our PRP/PRF Under Eye Treatment is a targeted regenerative treatment designed to improve the appearance of dark circles, crepey skin and early hollowing beneath the eyes.', 60, 290.0, 0),
  ('face', 'PRX Peel', 'prx-peel', 'Our PRX Peel is an advanced bio-revitalising treatment designed to improve skin firmness, texture and radiance without the visible peeling typically associated with traditional chemical peels.', 45, 250.0, 0),
  ('anti-wrinkle', '1 Area – Anti-Wrinkle Injections', 'anti-wrinkle-one-area', 'This targeted anti-wrinkle treatment focuses on a single area of the face, using precise, individually determined doses to relax the muscular activity that contributes to expression lines.', 30, 199.0, 0),
  ('anti-wrinkle', '2 Areas – Anti-Wrinkle Injections', 'anti-wrinkle-two-areas', 'This targeted anti-wrinkle treatment focuses on two areas of the face, using precise, individually determined doses to relax the muscular activity that contributes to expression lines.', 30, 279.0, 0),
  ('anti-wrinkle', 'Custom Anti-Wrinkle Injections', 'custom-anti-wrinkle-injections', 'Anti-wrinkle injections planned around your own expressions: precise doses that relax the muscle activity behind unwanted lines while your face keeps its character.', 30, 199.0, 0),
  ('anti-wrinkle', 'Lip Flip', 'lip-flip', 'The Lip Flip is a targeted injectable treatment that uses small doses of botulinum toxin to relax selected muscles around the upper lip, allowing it to roll gently outwards and reveal more of its natural fullness.', 15, 179.0, 0),
  ('anti-wrinkle', 'Nose Slimming', 'nose-slimming', 'Nose Slimming is a targeted injectable treatment designed to soften the downward movement of the nasal tip, creating a subtly lifted appearance and enhancing the natural proportions of the nose.', 15, 179.0, 0),
  ('fillers', 'Self Regen (Natural Alternative to Dermal Fillers)', 'self-regen', 'Self Regen is an advanced regenerative injectable treatment that uses your own biological material to restore facial volume, soften areas of hollowness and improve overall skin quality.', 90, 1350.0, 3),
  ('picosure', 'Face — Single Session – Pico Sure Laser', 'picosure-face', 'PicoSure® is an advanced, non-surgical laser treatment designed to address unwanted pigmentation, improve skin texture and restore a clearer, more radiant complexion.', 60, 450.0, 0),
  ('picosure', 'Carbon Peel – Pico Sure Laser', 'picosure-carbon-peel', 'The Carbon Peel is an advanced, non-surgical facial treatment that combines a specialised carbon lotion with laser technology to refine visible pores, reduce excess oil and revitalise dull, congested skin.', 60, 170.0, 0),
  ('picosure', 'Face — Course of 6 Sessions – Pico Sure Laser', 'picosure-face-course-of-six', 'PicoSure® is an advanced, non-surgical laser treatment designed to address unwanted pigmentation, improve skin texture and restore a clearer, more radiant complexion.', 60, 2295.0, 0),
  ('picosure', 'Neck and Décolletage – Pico Sure Laser', 'picosure-neck-decolletage', 'This PicoSure® treatment focuses on the neck and décolletage, two areas where sun damage, uneven pigmentation and crêpey skin texture can become particularly noticeable over time.', 40, 450.0, 0),
  ('picosure', 'Small Area — Course of 4 Sessions – Pico Sure Laser', 'picosure-small-area-course-of-four', 'This targeted course consists of four PicoSure® sessions over one small area, such as the cheeks, upper lip or a defined patch of pigmentation, spaced to allow the skin to clear between treatments.', 60, 900.0, 0),
  ('picosure', 'Small Area — One Session – Pico Sure Laser', 'picosure-small-area', 'This targeted, single-session PicoSure® treatment focuses on a small area, such as the cheeks, upper lip or a defined patch of pigmentation.', 30, 250.0, 0),
  ('picosure', 'Tattoo Removal – Pico Sure Laser', 'picosure-tattoo-removal', 'PicoSure® is an advanced laser technology designed to progressively remove unwanted tattoos, targeting ink particles beneath the surface of the skin.', 60, 250.0, 0),
  ('laser-hair-removal', 'Free Patch Test and Consultation – Laser Hair Removal', 'laser-hair-removal-patch-test', 'Our complimentary patch test and consultation is the first step towards smoother skin and long-lasting hair reduction.', 30, 0.0, 0),
  ('laser-hair-removal', 'Large Area — Single Session – Laser Hair Removal', 'laser-hair-removal-large-area', 'This laser hair removal treatment focuses on a single large area of the body, such as the full legs, back or chest.', 50, 75.0, 0),
  ('laser-hair-removal', 'Medium Area — Single Session – Laser Hair Removal', 'laser-hair-removal-medium-area', 'This targeted laser hair removal treatment focuses on a single medium-sized area, such as the lower arms or bikini line.', 40, 47.0, 0),
  ('laser-hair-removal', 'Small Area — Single Session – Laser Hair Removal', 'laser-hair-removal-small-area', 'This targeted laser hair removal treatment focuses on a single small area, such as the upper lip, chin or underarms.', 30, 36.0, 0),
  ('hair', 'Alopecia Hair Treatment', 'alopecia-hair-treatment', 'Our Alopecia Hair Treatment focuses on stimulating existing hair follicles and supporting the health of the surrounding scalp, with a personalised treatment plan designed around your individual experience of hair loss.', 90, 280.0, 0),
  ('hair', 'Male Pattern Baldness', 'male-pattern-baldness', 'Our regenerative treatment for male pattern hair loss is designed to help slow progressive thinning, support existing hair follicles and encourage healthier hair growth.', 60, 280.0, 0),
  ('body', 'Cellulite Mesotherapy (One Area 20x20 cm)', 'cellulite-mesotherapy', 'Cellulite Mesotherapy is a targeted injectable treatment designed to improve the appearance of cellulite, refine uneven skin texture and support a smoother, firmer skin appearance.', 40, 200.0, 0)
) AS new(category_slug, name, slug, description, duration, price, downtime_days)
JOIN main_tabs tab ON tab.slug = 'book-now'
JOIN service_categories category
  ON category.main_tab_id = tab.id AND category.slug = new.category_slug
ON CONFLICT (slug) DO NOTHING;

-- 5. About page: keep the old sections, switched off, and add the new ones so
-- they can be edited in Admin > About.
UPDATE about_content SET is_active = FALSE;

INSERT INTO about_content (section_type, heading, content, "order", is_active)
VALUES
  ('story', 'Our Story', 'EGP is a luxury, family-run clinic founded by two sisters, where medical experience and a personal approach to well-being shape innovative, non-surgical care for the face and body.', 1, TRUE),
  ('story', 'Our Philosophy: Natural, Bespoke Rejuvenation', 'At EGP Aesthetics, we believe in enhancing your individual beauty rather than altering who you are. Our role is to understand what matters to you, assess what your skin needs and offer honest advice about the treatments that can help.

Honesty and trust underpin every recommendation we make. We will never recommend a treatment unless we believe it is right for you. We combine evidence-based treatments with attentive patient care, taking the time to explain your options so you can make informed, confident decisions.', 2, TRUE),
  ('story', 'Our Why: The Vision Behind EGP Aesthetics', 'We believe that taking care of your appearance can also be a meaningful part of taking care of yourself. We created EGP Aesthetics with the belief that beauty, health and well-being belong in the same conversation. This connection shapes our vision and the care we offer.

Our skin is more than what we see in the mirror. It is a living organ that communicates with us. Changes in skin quality, pigmentation, inflammation and signs of ageing can sometimes reflect deeper influences, from hormonal changes and nutrition to lifestyle and overall well-being.

Addressing visible concerns is an important part of our work. Understanding the factors that may contribute to them allows us to consider your skin more fully and support its care over time.

For us, aesthetic medicine and a holistic approach to health complement one another. We combine modern aesthetic treatments, including injectables, regenerative therapies and advanced skin treatments, with a broader perspective informed by preventative healthcare, skin biology, lifestyle and principles of functional medicine.

Sharing that knowledge is part of our care. Where appropriate, we offer guidance on caring for your skin and relevant lifestyle factors, or recommend other healthcare specialists to support your long-term skin health and well-being.

Our vision is to change the way people think about aesthetic medicine. Alongside the opportunity to enhance your appearance, we see the potential for a deeper understanding of your skin and body, greater awareness of your health and a more intentional approach to self-care.

If you leave our clinic feeling better about your appearance and with a deeper understanding of your skin and how to care for it, we believe we have achieved something meaningful that extends beyond the aesthetic result.

That is the future of aesthetic medicine we believe in.', 3, TRUE),
  ('story', 'The Luxury of Feeling Understood', 'Feeling understood begins with having the space to speak openly about your concerns and expectations. We listen carefully, welcome your questions and give you time to consider your options.

Our clinic offers an exclusive, personal well-being experience, with care and discretion woven into every appointment. From your first conversation with us through to your aftercare, we want you to feel comfortable, informed and looked after.', 4, TRUE),
  ('story', 'Regenerative Science & Advanced Technology', 'We select our products, lasers and clinical technologies for the research supporting them, their performance and their relevance to our patients. We consider both their potential benefits and their limitations, assessing where they can make a valuable contribution to your treatment.

Our interest in skin longevity also shapes how we plan care over time, looking beyond an individual appointment to your longer-term goals.

Every treatment we introduce must serve a clear purpose. We assess new developments carefully and recommend them according to your needs.', 5, TRUE),
  ('story', 'The Experience Behind Your Care', 'Our practice combines more than two decades of hands-on medical experience with a refined aesthetic eye and a holistic understanding of health. Alongside our clinical knowledge, empathy shapes how we listen, advise and care for you.

EGP Aesthetics has grown through word-of-mouth referrals and patient recommendations. We value the trust behind every recommendation and the relationships we continue to build with the people we care for.', 6, TRUE);

-- 6. Example reviews from the first version of the site must not be published.
UPDATE reviews SET is_approved = FALSE, is_featured = FALSE
WHERE customer_email ILIKE '%@email.com'
   OR comment ~* 'https?://|www\.|\.com\M';

-- 7. Treatment names as written in the documents. The pages already show them;
-- this changes the name in confirmation emails, payments and the admin.
UPDATE services SET name = 'Deep Hydro Detox' WHERE slug = 'deep-hydra-detox-facial'; -- was Deep Hydro Detox Facial
UPDATE services SET name = 'Digital Skin Analysis and Consultation' WHERE slug = 'digital-skin-analysis-consultation'; -- was Digital Skin Analysis & Consultation
UPDATE services SET name = 'Facial Skin Booster' WHERE slug = 'skin-boosters'; -- was Skin Boosters
UPDATE services SET name = 'Free Discovery Consultation (Video or Face-to-Face)' WHERE slug = 'free-discovery-consultation'; -- was Free Discovery Consultation
UPDATE services SET name = 'Medical Skin Peel' WHERE slug = 'medical-skin-peels'; -- was Medical Peels
UPDATE services SET name = 'NCTF Bright Eye Booster' WHERE slug = 'nctf-under-eye-skin-booster'; -- was NCTF under-eye skin booster
UPDATE services SET name = 'Polynucleotides (PDRN)' WHERE slug = 'polynucleotides-face'; -- was Polynucleotides
UPDATE services SET name = 'Exosomes Therapy' WHERE slug = 'exosomes-face'; -- was EXOSOMES
UPDATE services SET name = 'Profhilo® — One Session' WHERE slug = 'profhilo'; -- was Profhilo® Skin Remodelling Treatment
UPDATE services SET name = 'PRP/PRF Plasma Facial' WHERE slug = 'prp-face'; -- was PRP Stem Cells Rejuvenation (Face)
UPDATE services SET name = 'Three-Step Signature Under-Eye Treatment' WHERE slug = '3-step-under-eye-signature-treatment'; -- was 3-step under-eye signature treatment
UPDATE services SET name = '3 Areas – Anti-Wrinkle Injections' WHERE slug = 'anti-wrinkle-injections'; -- was Anti-Wrinkle Injections (Botox)
UPDATE services SET name = 'Bruxism / Teeth Grinding' WHERE slug = 'bruxism-grinding'; -- was Bruxism (deep grinding / bruxism)
UPDATE services SET name = 'Jawline Slimming (With Botulinum Toxin)' WHERE slug = 'jaw-slimming'; -- was Jaw Slimming
UPDATE services SET name = '5 Points Non-Surgical Face Lift' WHERE slug = '5-point-facelift'; -- was 5-point facelift
UPDATE services SET name = 'Jawline Definition' WHERE slug = 'jawline-filler'; -- was Jawline filler
UPDATE services SET name = 'Lip Fillers' WHERE slug = 'lip-enhancement'; -- was Lip enhancement

-- 8. Opening hours from the Find Us document: Tuesday and Wednesday 10:00-18:00.
-- In Admin both days are switched off (last saved 8 December 2026). CONFIRM WITH
-- THE CLINIC FIRST: this also lets clients BOOK on Tuesday and Wednesday. If they
-- stay closed, delete part 8 before running the file.
UPDATE working_hours
SET start_time = '10:00', end_time = '18:00', is_working_day = TRUE,
    max_appointments = 12
WHERE day_of_week IN (2, 3);

UPDATE admin_settings
SET value = value || jsonb_build_object(
  'tuesday', jsonb_build_object('open', '10:00:00', 'close', '18:00:00',
    'isOpen', TRUE, 'bufferMinutes', 15, 'maxAppointments', 12),
  'wednesday', jsonb_build_object('open', '10:00:00', 'close', '18:00:00',
    'isOpen', TRUE, 'bufferMinutes', 15, 'maxAppointments', 12))
WHERE key = 'business_hours';

-- 9. Address and phone written the way the clinic writes them.
UPDATE admin_profile SET company_address = '809 Wandsworth Road, London SW8 3JH'
WHERE company_address = '809 Wandsworth Road, SW8 3JH, London';

UPDATE admin_profile SET phone = '07944 24 2079'
WHERE phone = '07944 24 20 79';

COMMIT;
