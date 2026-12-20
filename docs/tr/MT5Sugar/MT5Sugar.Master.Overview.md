# MT5Sugar - Ana Genel Bakış

> Python ile MetaTrader 5 işlemlerini otomatikleştirmeye yönelik üst düzey kullanım kolaylığı sağlayan yöntemler

**MT5Sugar**, bir `MT5Service` örneğini bileşim yoluyla kullanır (kalıtım yoluyla değil) ve şu işlemler için kullanışlı yöntemler sunar:

- Riske dayalı pozisyon büyüklüğü (yüzdelik risk, pip cinsinden SL/TP)
- Hacim ve fiyatları otomatik normalleştirme
- Toplu işlemler (tüm pozisyonları kapatma, birden fazla işlemi yönetme)
- Geçmiş verilerin analizi ve istatistikler
- İşlem öncesi doğrulama ve teminat kontrolü
- Gerçek zamanlı P/L takibi ve pozisyon izleme
- Basitleştirilmiş bağlantı yönetimi

---

## Kategorilere Göre Gezinme

### 🔌 [01] BAĞLANTI

**MT5 terminaline bağlanın ve bağlantı durumunu kontrol edin**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `quick_connect()` | Küme adını kullanarak bağlanır (ÖNERİLEN) | [Doküman](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5 bağlantısını kontrol eder | [Doküman](1.%20Connection/is_connected.md) |
| `ping()` | Bağlantının etkin olduğunu doğrular | [Doküman](1.%20Connection/ping.md) |

---

### 💰 [02] HESAP ÖZELLİKLERİ

**Hesap bakiyesine ve teminat ölçümlerine hızlı erişim**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `get_balance()` | Hesap bakiyesi (yalnızca gerçekleşmiş kâr) | [Doküman](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Güncel öz sermaye (bakiye + değişken P/L) | [Doküman](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Kullanılan teminat | [Doküman](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Yeni pozisyonlar için kullanılabilir teminat | [Doküman](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Teminat seviyesi yüzdesi (öz sermaye / teminat × 100) | [Doküman](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Tüm açık pozisyonlardaki toplam değişken kâr/zarar | [Doküman](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Tek çağrıda hesabın tam görünümü | [Doküman](2.%20Account_Properties/get_account_info.md) |

**Özellik kullanımı:**

- `balance` -- async özellik; şu yöntemle eşdeğerdir: `get_balance()` | [Doküman](2.%20Account_Properties/balance_property.md)

**Veri yapıları:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] FİYATLAR VE KOTASYONLAR

**Güncel piyasa fiyatlarıyla çalışma**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `get_bid()` | Sembolün güncel BID fiyatı | [Doküman](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Sembolün güncel ASK fiyatı | [Doküman](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Güncel spread (ASK - BID), fiyat birimiyle | [Doküman](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Fiyatların tam görünümü (bid, ask, spread, time) | [Doküman](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Zaman aşımı süresiyle geçerli fiyatı bekler | [Doküman](3.%20Prices_Quotes/wait_for_price.md) |

**Veri yapıları:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] BASİT İŞLEM

**SL/TP olmadan market ve bekleyen emirler gönderin**

#### Market Emirleri

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `buy_market()` | Güncel ASK fiyatından BUY işlemi | [Doküman](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | Güncel BID fiyatından SELL işlemi | [Doküman](4.%20Simple_Trading/sell_market.md) |

#### Bekleyen Emirler

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- güncel fiyatın altından alım | [Doküman](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- güncel fiyatın üstünden satış | [Doküman](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- güncel fiyatın üstünden alım (kırılma) | [Doküman](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- güncel fiyatın altından satış (aşağı yönlü kırılma) | [Doküman](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP İLE İŞLEM

**Stop Loss ve Take Profit seviyelerini tek çağrıda belirterek emir gönderin**

`sl_pips` / `tp_pips` parametreleriyle hem mutlak fiyat değerlerini hem de pip cinsinden gösterimi destekler.

#### SL/TP İçeren Market Emirleri

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP içeren BUY (fiyat veya pip cinsinden) | [Doküman](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP içeren SELL (fiyat veya pip cinsinden) | [Doküman](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP İçeren Bekleyen Emirler

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP içeren Buy Limit | [Doküman](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP içeren Sell Limit | [Doküman](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Örnek:**
```python
# EURUSD için BUY: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POZİSYON YÖNETİMİ

**Mevcut pozisyonları değiştirin ve kapatın**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `close_position()` | Pozisyonun tamamını ticket numarasıyla kapatır | [Doküman](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Belirtilen hacimde kısmi kapatma yapar | [Doküman](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Tüm açık pozisyonları kapatır (isteğe bağlı olarak sembole göre filtreleyebilir) | [Doküman](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL ve/veya TP seviyelerini değiştirir (korumak için None geçin) | [Doküman](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Yalnızca Stop Loss seviyesini değiştirir | [Doküman](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Yalnızca Take Profit seviyesini değiştirir | [Doküman](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POZİSYON BİLGİLERİ

**Açık pozisyonları sorgulayın ve analiz edin**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `get_open_positions()` | Tüm açık pozisyonları getirir | [Doküman](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Belirli bir pozisyonu ticket numarasına göre getirir (bulunamazsa None) | [Doküman](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Belirli bir sembole ait tüm pozisyonları getirir | [Doküman](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Pozisyon olup olmadığını kontrol eder (isteğe bağlı olarak sembole göre) | [Doküman](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Toplam açık pozisyon sayısı | [Doküman](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Tüm pozisyonlardaki toplam değişken P/L | [Doküman](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Belirli bir sembolün değişken P/L değeri | [Doküman](7.%20Position_Information/get_profit_by_symbol.md) |

**Veri yapıları:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] GEÇMİŞ VE İSTATİSTİKLER

**İşlem geçmişini ve performans analizlerini getirir**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `get_deals()` | Belirtilen dönemde kapanan pozisyonlar | [Doküman](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Belirtilen dönemdeki toplam gerçekleşmiş P/L | [Doküman](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Kapsamlı günlük istatistikler | [Doküman](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` için pratik yardımcı yöntemler:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (pazartesiden şu ana kadar)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` için pratik yardımcı yöntemler:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Veri yapıları:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SEMBOL BİLGİLERİ

**Sembol özellikleri ve işlem koşulları**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `get_symbol_info()` | Tek çağrıda sembolün tüm parametreleri | [Doküman](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Brokerda kullanılabilir tüm sembollerin listesi | [Doküman](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Sembolün var olup olmadığını ve kullanılabilirliğini kontrol eder | [Doküman](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Point cinsinden minimum SL/TP mesafesi | [Doküman](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Sembol fiyatının ondalık hassasiyeti | [Doküman](9.%20Symbol_Information/get_symbol_digits.md) |

**Veri yapıları:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RİSK YÖNETİMİ

**Pozisyon büyüklüğü, teminat hesaplamaları ve işlem öncesi doğrulama**

| Yöntem | Açıklama | Dokümantasyon |
|--------|-------------|---------------|
| `calculate_position_size()` | Risk yüzdesine göre lot büyüklüğünü otomatik hesaplar | [Doküman](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Belirli bir pozisyon için gereken teminat | [Doküman](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 order_check üzerinden eksiksiz işlem öncesi doğrulama | [Doküman](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Sembol için işlem yapılabilir maksimum hacim | [Doküman](10.%20Risk_Management/get_max_lot_size.md) |

**Örnek:**
```python
# 50 pip SL ile %2 risk için lot büyüklüğünü otomatik hesapla
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Yaygın Kullanım Örnekleri

### 1. Basit market emri
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Pozisyon açıldı: #{ticket}")
```

### 2. Pip cinsinden SL/TP içeren market emri
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} açıldı (1:2 R:R)")
```

### 3. Riske dayalı pozisyon büyüklüğü
```python
symbol = "EURUSD"
risk_percent = 2.0      # Bakiye üzerinden %2 risk
sl_pips = 50            # 50 pip stop loss

# Lot büyüklüğünü otomatik hesapla
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# İşlemden önce doğrula
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"İşlem yapılamıyor: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"#{ticket} numaralı pozisyon açıldı (risk %{risk_percent})")
```

### 4. Eksiksiz işlem akışı
```python
# Adım 1: Bağlan
await sugar.quick_connect("FxPro-MT5 Demo")

# Adım 2: Sembolü kontrol et
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Sembol kullanılamıyor")

# Adım 3: Pozisyon büyüklüğünü hesapla (%2 risk)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Adım 4: Doğrula
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"İşlem yapılamıyor: {reason}")

# Adım 5: İşlem yap
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"#{ticket} numaralı pozisyon açıldı")
```

### 5. Pozisyonları izleme ve düşüşte kapatma
```python
total_profit = await sugar.get_total_profit()
print(f"Değişken P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("$500 düşüş -- tüm pozisyonlar kapatılıyor")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} pozisyon kapatıldı")
```

### 6. Günlük performans raporu
```python
info = await sugar.get_account_info()
print(f"Hesap: #{info.login}, Bakiye: ${info.balance:.2f}, Öz sermaye: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Bugün -- İşlem sayısı: {stats.deals_count}, Kâr: ${stats.profit:.2f}")
```

### 7. Sembole özel analiz
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} için açık pozisyon var: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} değişken P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol} için {closed} pozisyon kapatıldı")
```

### 8. Doğrulamalı bekleyen emir
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Güncel fiyatı getir
price_info = await sugar.get_price_info(symbol)
print(f"Güncel bid: {price_info.bid}, ask: {price_info.ask}")

# Teminatı doğrula
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Yetersiz teminat")

# Güncel fiyatın altına Buy Limit emri gönder
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit emri gönderildi: #{ticket}")
```

### 9. Haftalık performans takibi
```python
deals = await sugar.get_deals_this_week()
print(f"Bu haftaki işlem sayısı: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Kazanma oranı: {win_rate:.1f}%")
    print(f"Toplam kâr: ${total_profit:.2f}")
```

### 10. Çok sembollü portföy
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTFÖY DURUMU")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} pozisyon, P/L: ${profit:.2f}")

print(f"\nToplam değişken P/L: ${total_floating:.2f}")
```

---

## İlgili Dokümantasyon

- **MT5Account** -- Düşük seviyeli gRPC/Proto yöntemleri | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Orta seviyeli servis katmanı | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (bu belge) -- Üst seviyeli kullanım kolaylığı sağlayan yöntemler

---

## Mimari

```
MT5Sugar (Üst seviye)  <-- Buradasınız
    |  Simplified trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  Type conversion, timeout management
    v
MT5Account (Low-level)
    |  Direct gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**Katmanların Karşılaştırması:**

| Özellik | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Karmaşıklık | Düşük seviyeli Proto | Orta seviyeli tür güvenli | Üst seviyeli kullanım kolaylığı |
| Öğrenme eğrisi | Dik | Orta | Kolay |
| Ayrıntı düzeyi | Yüksek | Orta | Düşük |
| Risk yönetimi | Elle | Elle | Yerleşik |
| Pozisyon büyüklüğü | Elle | Elle | Otomatik |
| SL/TP | Yalnızca fiyat | Yalnızca fiyat | Pip veya fiyat |
| Kullanım alanı | Özel wrapper'lar | Standart uygulamalar | İşlem botları |

---

## Kurallar

- Tüm yöntemler async çalışır; her zaman `await` kullanın
- Fiyatlar her zaman göreceli değil, mutlak değerlerdir (ör. 1.08500)
- Hacimler para birimi cinsinden değil, her zaman lot cinsindendir (ör. 0.1)
- **Point** -- minimum fiyat artışı (5 basamaklı fiyatlamada: 0.00001)
- **Pip** -- standart işlem birimi (5 basamaklı fiyatlamada: 1 pip = 10 point = 0.0001)
- `sl_pips` / `tp_pips` parametreleri pip cinsinden değer alır
- `get_min_stop_level()` pip değil, point döndürür
- Zaman aşımı varsayılan olarak ayarlanmıştır (genellikle 5 saniye); ayrıca belirtmeniz gerekmez
- Tüm saatler yerel saate göre değil, MT5 sunucu saatine göredir
- Sembol adları büyük/küçük harfe duyarlıdır; büyük harf kullanın (ör. "EURUSD")
- `get_profit()` brüt kârı döndürür; komisyon/swap değerlerini çıkarmaz. Net tutar için `get_daily_stats()` kullanın
- `get_deals()` her request için en fazla 10.000 pozisyon döndürür; geniş tarih aralıklarını bölün

---

## En İyi Uygulamalar

### Risk Yönetimi

```python
# Riske dayalı işlemlerde HER ZAMAN calculate_position_size kullanın
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # İyi

# Sabit lot büyüklüğü kullanmayın; hesap büyüklüğüne göre ölçeklenmez
# volume = 0.1  # Kötü
```

### İşlem Öncesi Doğrulama

```python
# İşlemden önce HER ZAMAN doğrulama yapın
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"İşlem yapılamıyor: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### error-handling

```python
# Hataları HER ZAMAN kontrol edin
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Başarılı: #{ticket}")
except RuntimeError as e:
    print(f"İşlem başarısız: {e}")
```

### Pip Tabanlı Yöntemleri Kullanma

```python
# Pip cinsinden gösterimi tercih edin (daha sezgiseldir)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # İyi

# Fiyatları elle hesaplamak yerine (hataya açıktır)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Kötü -- elle hesaplama
```

### Bağlantı Yönetimi

```python
# İşlem yapmadan önce bağlantıyı kontrol edin
if not sugar.is_connected():  # is_connected() is synchronous (no await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping ile doğrulayın
if not await sugar.ping():
    raise RuntimeError("Bağlantı kesildi")
```

---

## Hızlı Başlangıç

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Örnekleri oluştur
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Bağlan
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Pozisyon büyüklüğünü hesapla (%2 risk)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Doğrula
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"İşlem yapılamıyor: {reason}")

    # 5. Pip cinsinden değerlerle işlem yap
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"#{ticket} numaralı pozisyon açıldı")
    print(f"Risk: %2 | SL: 50 pip | TP: 100 pip | R:R 1:2")
```

---

`buy_market_with_sltp()`, `calculate_position_size()` ve `can_open_position()` yöntemleriyle başlayın; bu üç yöntem işlem ihtiyaçlarının %80'ini karşılar.
