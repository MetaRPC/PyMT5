# Geçmiş Kârı Getirme (`get_profit`)

> **Sugar yöntemi:** Belirtilen dönem için gerçekleşmiş toplam kâr/zararı hesaplar.

**API Bilgileri:**

* **Yöntem:** `sugar.get_profit(period, from_date, to_date)`
* **Döndürdüğü değer:** Toplam kârı kayan noktalı sayı olarak döndürür
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Hesap para biriminde gerçekleşmiş toplam kâr/zarar (pozitif = kâr, negatif = zarar) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Belirtilen dönemde kapanan pozisyonları getirir
- Tüm işlemlerdeki profit alanını toplar
- Gerçekleşmiş toplam P&L değerini döndürür
- İşlem yoksa 0.0 döndürür

**Temel davranışlar:**

- Yalnızca kapanan pozisyonları kapsar (gerçekleşmiş kâr)
- Kâr ve zararların ikisini de içerir
- Komisyonu/swap değerini çıkarmaz (net tutar için `get_daily_stats` kullanın)
- İşlem yoksa `None` yerine 0.0 döndürür

---

## ⚡ Arka Planda

```
MT5Sugar.get_profit()
    ↓ çağırır
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ tüm işlemlerdeki order.profit değerlerini toplar
    ↓ toplamı döndürür
```

**Çağrı sırası:**

1. Sugar, pozisyonları getirmek için get_deals() yöntemini çağırır
2. Sugar, tüm pozisyonlardaki order.profit alanlarını toplar
3. Toplamı döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- get_deals çağrısı: `src/pymt5/mt5_sugar.py:1437`

---

## Kolaylık sağlayan yöntemler

Bu yöntemlerin tümü, farklı dönemler için dahili olarak `get_profit()` yöntemini çağırır:

```python
# Bugünün kârı
profit = await sugar.get_profit_today()
# Şununla aynı: await sugar.get_profit(Period.TODAY)

# Bu haftanın kârı (pazartesiden bugüne)
profit = await sugar.get_profit_this_week()
# Şununla aynı: await sugar.get_profit(Period.THIS_WEEK)

# Bu ayın kârı
profit = await sugar.get_profit_this_month()
# Şununla aynı: await sugar.get_profit(Period.THIS_MONTH)

# Özel tarih aralığı
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Ne Zaman Kullanılır

**`get_profit()` yöntemini şu durumlarda kullanın:**

- Bir dönem için hızlı kâr kontrolü
- Günlük/haftalık/aylık performans takibi
- Dönemler arasındaki kârlılığı karşılaştırma
- Performans raporları

**Şu durumlarda kullanmayın:**

- İşlem ayrıntıları gerektiğinde (`get_deals()` kullanın)
- Komisyon/swap dökümü gerektiğinde (`get_daily_stats()` kullanın)
- Değişken kâr gerektiğinde (`get_total_profit()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Bugünün performansı

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bugünün kârını getir
    profit = await sugar.get_profit(Period.TODAY)
    # Alternatif: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Bugünkü kâr: ${profit:.2f}")
    elif profit < 0:
        print(f"Bugünkü zarar: ${abs(profit):.2f}")
    else:
        print("Başa baş veya bugün işlem yok")

# Çıktı:
# Today's profit: $125.50
```

### Örnek 2: Haftalık performans takibi

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bu haftanın kârını getir
    weekly = await sugar.get_profit_this_week()

    # Yüzdeyi hesaplamak için bakiyeyi getir
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Bu haftanın performansı:")
    print(f"  Kâr: ${weekly:.2f}")
    print(f"  Getiri: {weekly_pct:+.2f}%")
```

### Örnek 3: Aylık karşılaştırma

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Son 3 ayı karşılaştır
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Aylık performans:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Çıktı:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## Sık Yapılan Hatalar

**Hata 1: Değişken kârla karıştırmak**
```python
# get_profit() = GERÇEKLEŞMİŞ kâr (kapanan pozisyonlar)
realized = await sugar.get_profit_today()

# get_total_profit() = DEĞİŞKEN kâr (açık pozisyonlar)
floating = await sugar.get_total_profit()

# Bunlar farklıdır!
print(f"Gerçekleşmiş: ${realized:.2f}")
print(f"Değişken: ${floating:.2f}")
```

**Hata 2: 0 yerine None beklemek**
```python
# İşlem yoksa None yerine 0.0 döndürür
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("Kâr/zarar elde edildi")
```

**Çözüm:** Açıkça karşılaştırın
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Kâr: ${profit:.2f}")
elif profit < 0:
    print(f"Zarar: ${abs(profit):.2f}")
else:
    print("İşlem yok veya başa baş")
```

**Hata 3: Komisyon/swap değerlerini hesaba katmamak**
```python
# get_profit() yalnızca order.profit alanını toplar
# Komisyon ve swap değerlerini ayrıca çıkarmaz
profit = await sugar.get_profit_today()
# Bu net değil, brüt kârdır
```

**Çözüm:** Ayrıntılı döküm için get_daily_stats kullanın
```python
stats = await sugar.get_daily_stats()
print(f"Brüt kâr: ${stats.total_profit:.2f}")
print(f"Komisyon: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Net kâr: ${stats.net_profit:.2f}")
```

---

## İpuçları

**İpucu 1: Günlük kâr hedefi**
```python
# Günlük kâr hedefi belirle
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Hedefe ulaşıldı: ${profit:.2f}")

    # Günün geri kalanı için işlemleri durdur
    await sugar.close_all_positions()
```

**İpucu 2: Bugünü dünüyle karşılaştırma**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Bugün: ${today:.2f}")
print(f"Dün: ${yesterday:.2f}")
print(f"Değişim: ${change:+.2f}")
```

**İpucu 3: Haftanın günlerine göre kâr**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Haftanın günlerine göre ortalama kârı hesaplar."""
    from collections import defaultdict

    # Geçen ayın verilerini getir
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mon, 6=Sun
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} ort.")
```

---

## 📚 Ayrıca Bakınız

- [get_deals](get_deals.md) - Geçmiş işlemleri (pozisyonları) getir
- [get_daily_stats](get_daily_stats.md) - Komisyon/swap dahil kapsamlı günlük istatistikler
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Değişken kâr (açık pozisyonlar)
