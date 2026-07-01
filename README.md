# Intertoto

Intertoto halı saha ligi için puan durumu, istatistikler ve oyuncu profilleri gösteren site. Next.js (App Router) + Prisma + Supabase (Postgres + Storage) ile yazıldı.

## Kurulum (yerel geliştirme)

1. Bağımlılıkları kur:
   ```bash
   npm install
   ```
2. `.env.example` dosyasını `.env` olarak kopyala ve değerleri doldur (Supabase bağlantı bilgileri, admin şifresi, session secret).
3. Veritabanı şemasını uygula:
   ```bash
   npx prisma migrate dev
   ```
4. Geçmiş sezonu ve yeni sezonu seed et:
   ```bash
   npm run seed
   ```
5. Geliştirme sunucusunu başlat:
   ```bash
   npm run dev
   ```
6. [http://localhost:3000](http://localhost:3000) adresini aç. Admin paneli: `/admin` (giriş: `/admin/login`, şifre `.env` içindeki `ADMIN_PASSWORD`).

## Veri modeli

- **Season**: bir sezon. `mode` alanı `ARCHIVED_FINAL` (sadece final toplamları elle girilir, maç detayı yok) veya `LIVE` (her hafta bir `Match` girilir, puan durumu otomatik hesaplanır) olabilir.
- **Player**: oyuncu, isim + fotoğraf.
- **SeasonPlayerStat**: bir `ARCHIVED_FINAL` sezonda oyuncu başına final toplamlar.
- **Match** / **MatchPlayerStat**: bir `LIVE` sezonda haftalık maç ve o maçtaki oyuncu bazlı gol/asist/MVP verisi. Puan durumu bunlardan hesaplanır, ayrıca saklanmaz.

Puan durumu, Gol Kralı ve Maçın Oyuncusu ödülleri hep aynı fonksiyondan (`src/lib/standings.ts` içindeki `getSeasonStandings`) türetilir.

## Deploy (Vercel)

1. GitHub'da bir repo oluştur, bu projeyi push'la.
2. Vercel'de "Add New Project" ile bu repoyu import et (Next.js otomatik algılanır).
3. Environment Variables kısmına `.env.example` içindeki tüm değişkenleri gerçek değerleriyle ekle.
4. Deploy et.
