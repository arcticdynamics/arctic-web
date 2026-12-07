-- Uygulama icin kisitli Neon rolu (yalnizca veri okur/yazar, tablo olusturamaz/degistiremez).
-- 1) Neon Console > proje > Roles > New role: adi "arctic_app" (sifreyi Neon uretir, sohbete yapistirmayin).
-- 2) Neon Console > SQL Editor'da, tablolarin sahibi olan mevcut rolle asagidakini calistirin.
-- 3) Neon Console > Connect > rol: arctic_app, "Pooled connection" acik > baglanti adresini kopyalayin.
-- 4) Vercel > arcticdynamics > Settings > Environment Variables: APP_DATABASE_URL = o adres
--    (Production + Preview, "Sensitive"), sonra Redeploy.
-- Geri almak icin: Vercel'den APP_DATABASE_URL'i silip Redeploy etmek yeterli.

GRANT USAGE ON SCHEMA public TO arctic_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE waitlist, waitlist_attempts TO arctic_app;

-- SERIAL id sutunlari icin
GRANT USAGE, SELECT ON SEQUENCE waitlist_id_seq, waitlist_attempts_id_seq TO arctic_app;
