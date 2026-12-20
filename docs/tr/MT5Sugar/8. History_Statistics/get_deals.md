# Geçmiş İşlemleri Getirme (`get_deals`)

> **Sugar yöntemi:** Belirtilen dönemde kapanan pozisyonları (işlemleri) getirir.

**API Bilgileri:**

* **Yöntem:** `sugar.get_deals(period, from_date, to_date)`
* **Döndürdüğü değer:** Kapanan pozisyon nesnelerinin listesi
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Hayır | `Period.TODAY` | Dönem enum değeri (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Hayır | `None` | Başlangıç tarihi (period=CUSTOM ise zorunludur) |
| `to_date` | `Optional[date]` | Hayır | `None` | Bitiş tarihi (period=CUSTOM ise zorunludur) |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `List` | Kapanan pozisyon nesnelerinin listesi (işlem yoksa boş liste) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Geçmişten kapanan pozisyonları getirir
- Period enum değeriyle önceden tanımlı dönemleri destekler
- Pozisyonun tüm ayrıntılarını döndürür (ticket, sembol, kâr, komisyon, swap vb.)
- Her request için en fazla 10.000 pozisyon getirir

**Temel davranışlar:**

- positions_history kullanır (profit/commission/swap alanlarını içerir)
- Açılış zamanına göre artan sırada sıralanır
- İşlem yoksa boş liste döndürür
- CUSTOM dönemi from_date ve to_date gerektirir

---

## ⚡ Arka Planda

```
MT5Sugar.get_deals()
    ↓ period değerini datetime aralığına dönüştürür
MT5Sugar._get_period_range()
    ↓ çağırır
MT5Service.get_positions_history()
    ↓ çağırır
MT5Account.positions_history()
    ↓ gRPC protobuf isteği
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Çağrı sırası:**

1. Sugar, Period enum değerini datetime aralığına dönüştürür
2. Sugar, tarih aralığıyla Service.get_positions_history() yöntemini çağırır
3. Service, isteği Account.positions_history() yöntemine iletir
4. Account, terminale gRPC request gönderir
5. history_positions listesini döndürür (en fazla 10.000 kayıt)

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Kolaylık sağlayan yöntemler

Bu yöntemlerin tümü, farklı dönemler için dahili olarak `get_deals()` yöntemini çağırır:

```python
# Bugünün işlemleri
deals = await sugar.get_deals_today()
# Şununla aynı: await sugar.get_deals(Period.TODAY)

# Dünün işlemleri
deals = await sugar.get_deals_yesterday()
# Şununla aynı: await sugar.get_deals(Period.YESTERDAY)

# Bu haftanın işlemleri (pazartesiden bugüne)
deals = await sugar.get_deals_this_week()
# Şununla aynı: await sugar.get_deals(Period.THIS_WEEK)

# Bu ayın işlemleri
deals = await sugar.get_deals_this_month()
# Şununla aynı: await sugar.get_deals(Period.THIS_MONTH)

# Özel tarih aralığı
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Şununla aynı: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Ne Zaman Kullanılır

**`get_deals()` yöntemini şu durumlarda kullanın:**

- İşlem geçmişini analiz ederken
- İstatistikleri hesaplarken (kazanma oranı, ortalama kâr vb.)
- Geçmiş işlemleri gözden geçirirken
- İşlem günlüğü oluştururken

**Şu durumlarda kullanmayın:**

- Yalnızca toplam kâr gerektiğinde (`get_profit()` kullanın)
- Mevcut açık pozisyonlar gerektiğinde (`get_open_positions()` kullanın)
- Gerçek zamanlı veri gerektiğinde (bu yöntem geçmiş verileri getirir)

---

## 🔗 Örnekler

### Örnek 1: Bugünün işlemleri

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bugünün işlemlerini getir
    deals = await sugar.get_deals(Period.TODAY)
    # Alternatif: deals = await sugar.get_deals_today()

    print(f"Bugünkü işlemler: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol}, {deal.volume} lot, "
              f"Kâr: ${deal.profit:.2f}")

# Çıktı:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### Örnek 2: Bu haftanın performansı

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bu haftanın işlemlerini getir
    deals = await sugar.get_deals_this_week()

    if deals:
        # İstatistikleri hesapla
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Bu haftanın performansı:")
        print(f"  Toplam işlem: {total_trades}")
        print(f"  Kazanma oranı: {win_rate:.1f}%")
        print(f"  Toplam P&L: ${total_profit:.2f}")
```

### Örnek 3: Özel tarih aralığı analizi

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ocak 2024 işlemlerini getir
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Alternatif: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Sembole göre analiz et
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Ocak 2024: sembollere göre")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} işlem, ${profit:.2f}")
```

---

## Sık Yapılan Hatalar

**Hata 1: CUSTOM dönemi için from_date/to_date değerlerini vermemek**
```python
# ERROR: CUSTOM için tarihler gereklidir
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Çözüm:** CUSTOM için her zaman tarih belirtin
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Hata 2: Listenin hiçbir zaman boş olmayacağını varsaymak**
```python
# ERROR: İşlem yoksa hata verir
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**Çözüm:** Listenin boş olup olmadığını kontrol edin
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Bugün işlem yok")
```

**Hata 3: 10.000 pozisyon sınırını aşmak**
```python
# Tüm yılın işlemlerini getir
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# En fazla 10.000 pozisyon döndürür
```

**Çözüm:** Geniş tarih aralıklarını bölün
```python
# Geniş tarih aralıkları için işlemleri ay ay getir
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## İpuçları

**İpucu 1: Kazanma oranını hesaplama**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Kazanma oranı: {win_rate:.1f}%")
```

**İpucu 2: En iyi/en kötü işlemi bulma**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"En kârlı işlem: #{best.ticket} ${best.profit:.2f}")
    print(f"En zararlı işlem: #{worst.ticket} ${worst.profit:.2f}")
```

**İpucu 3: İşlem başına ortalama kâr**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"İşlem başına ortalama: ${avg_profit:.2f}")
```

---

## 📚 Ayrıca Bakınız

- [get_profit](get_profit.md) - Dönemin toplam kârını getir
- [get_daily_stats](get_daily_stats.md) - Kapsamlı günlük istatistikler
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Mevcut pozisyonlar
