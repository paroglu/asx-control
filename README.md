# ASX Control

GitHub Pages üzerinde çalışan, iPhone'a PWA olarak eklenebilen araç kontrol arayüzü.

## Özellikler
- Mobil uyumlu premium kontrol paneli
- Akü, yakıt, kabin sıcaklığı ve konum alanları
- Kilit, park ışıkları ve "aracı bul" komutları
- Demo modu (varsayılan)
- HTTPS Gateway API adaptörü
- PWA / çevrimdışı önbellek
- GitHub Actions ile otomatik Pages yayını
- Motor çalıştırma varsayılan olarak güvenlik nedeniyle devre dışı

## GitHub Pages'e yayınlama
1. Bu klasörün içeriğini yeni bir GitHub reposuna yükleyin.
2. Repo > Settings > Pages bölümüne girin.
3. Source olarak **GitHub Actions** seçin.
4. `main` branch'e push yaptığınızda workflow siteyi yayınlar.

GitHub Pages custom workflow yaklaşımı GitHub'ın önerdiği Pages action akışını kullanır.

## Telefona uygulama gibi ekleme
- iPhone: Safari > Paylaş > Ana Ekrana Ekle
- Android: Chrome > Uygulamayı yükle / Ana ekrana ekle

## Gerçek araç bağlantısı
Uygulama, araca doğrudan CAN mesajı göndermez. Bunun yerine profesyonelce monte edilmiş bir araç gateway cihazının HTTPS API'sine bağlanır.

Beklenen endpointler:

### GET /api/status
Authorization: Bearer <token>

Örnek cevap:
```json
{
  "locked": true,
  "lights": false,
  "battery": 12.6,
  "fuel": 68,
  "temp": 24,
  "location": "Park halinde"
}
```

### POST /api/command
Authorization: Bearer <token>
Content-Type: application/json

Örnek istek:
```json
{
  "command": "lock",
  "payload": {},
  "timestamp": "2026-08-20T19:30:00.000Z"
}
```

Desteklenen soyut komutlar:
- `lock`
- `unlock`
- `parking_lights_on`
- `parking_lights_off`
- `locate`

> Güvenlik: Kimlik doğrulama anahtarlarını GitHub reposuna commit etmeyin. Gerçek araç kontrolü için sigortalı, galvanik izoleli ve profesyonel montajlı donanım kullanın. Motor çalıştırma/immobilizer gibi güvenlik-kritik fonksiyonlar bu başlangıç sürümünde uygulanmamıştır.
