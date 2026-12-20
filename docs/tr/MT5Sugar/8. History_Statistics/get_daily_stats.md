# Günlük İstatistikleri Getirme (`get_daily_stats`)

> **Sugar yöntemi:** Belirtilen gün için kapsamlı işlem istatistiklerini döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_daily_stats(target_date)`
* **Döndürdüğü değer:** Tüm istatistikleri içeren `DailyStats` veri sınıfı
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Hayır | `None` | İstatistikleri alınacak tarih (`None` = bugün) |

---

## Dönen Değer

Aşağıdaki alanları içeren `DailyStats` veri sınıfı:

| Alan | Tür | Açıklama |
|-------|------|-------------|
| `date` | `date` | İstatistiklerin ait olduğu tarih |
| `deals_count` | `int` | Kapanan pozisyon sayısı |
| `profit` | `float` | Toplam brüt kâr/zarar |
| `commission` | `float` | Ödenen toplam komisyon |
| `swap` | `float` | Toplam swap (gecelik taşıma maliyeti) |
| `volume` | `float` | İşlem gören toplam hacim (lot cinsinden) |

**Hesaplanan alan:**

- `net_profit = profit + commission + swap` (elle hesaplayın)

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Belirtilen gün içinde kapanan tüm pozisyonları getirir
- Kapsamlı istatistikleri hesaplar
- Yapılandırılmış DailyStats nesnesi döndürür
- Komisyon ve swap dökümünü içerir

**Temel davranışlar:**

- Tarih belirtilmezse bugünü varsayılan olarak kullanır
- En fazla 10.000 pozisyon getirir
- Komisyon genellikle negatiftir
- Swap pozitif veya negatif olabilir
- İşlem olmasa bile istatistikleri döndürür (tüm değerler sıfır olur)

---

## ⚡ Arka Planda

```
MT5Sugar.get_daily_stats()
    ↓ tarihi datetime aralığına dönüştürür
    ↓ çağırır
MT5Service.get_positions_history()
    ↓ pozisyonlarda yineleme yapar
    ↓ profit, commission, swap ve volume değerlerini toplar
    ↓ DailyStats veri sınıfını döndürür
```

**Çağrı sırası:**

1. Sugar, tarihi bir datetime aralığına dönüştürür (00:00:00–23:59:59)
2. Sugar, gün için Service.get_positions_history() yöntemini çağırır
3. Sugar, history_positions üzerinde yineleme yapar
4. Sugar şu alanları toplar: profit, commission, swap ve volume
5. Sonuçları içeren DailyStats veri sınıfını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Ne Zaman Kullanılır

**`get_daily_stats()` yöntemini şu durumlarda kullanın:**

- Günlük dökümün tamamı gerektiğinde
- Komisyon maliyetlerini takip ederken
- Ücretler sonrası net kârı analiz ederken
- Günlük performans raporları hazırlarken
- Hacim analizi yaparken

**Şu durumlarda kullanmayın:**

- Yalnızca brüt kâr gerektiğinde (`get_profit()` kullanın)
- İşlem ayrıntıları gerektiğinde (`get_deals()` kullanın)
- Birden fazla günün istatistikleri gerektiğinde (yöntemi her gün için ayrı çağırın)

---

## 🔗 Örnekler

### Örnek 1: Bugünün tüm istatistikleri

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bugünün istatistiklerini getir
    stats = await sugar.get_daily_stats()

    # Net kârı hesapla
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} tarihli günlük rapor:")
    print(f"  İşlem sayısı: {stats.deals_count}")
    print(f"  Hacim: {stats.volume} lot")
    print(f"  Brüt kâr: ${stats.profit:.2f}")
    print(f"  Komisyon: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Net kâr: ${net_profit:.2f}")

# Çıktı:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### Örnek 2: Birden fazla günü karşılaştırma

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Son 5 günü getir
    print("Son 5 günün performansı:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} işlem, "
              f"${net:+.2f} net P&L")

# Çıktı:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### Örnek 3: Maliyet analizi

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # İşlem başına maliyeti hesapla
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Maliyet analizi:")
        print(f"  İşlem başına ortalama komisyon: ${avg_commission:.2f}")
        print(f"  Toplam işlem maliyeti: ${total_costs:.2f}")
        print(f"  Maliyetlerin brüt kâra oranı: {costs_pct:.1f}%")
```

---

## Sık Yapılan Hatalar

**Hata 1: Komisyonun negatif olduğunu unutmak**
```python
stats = await sugar.get_daily_stats()

# ERROR: Komisyon zaten negatif; tekrar çıkarmayın
net_profit = stats.profit - stats.commission  # WRONG!

# DOĞRU: Komisyon negatif olduğu için toplama ekleyin
net_profit = stats.profit + stats.commission  # RIGHT
```

**Hata 2: deals_count değerini kontrol etmemek**
```python
stats = await sugar.get_daily_stats()

# Sıfır olup olmadığını kontrol etmeden ortalama hesaplamak
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**Çözüm:** Önce her zaman deals_count değerini kontrol edin
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Hata 3: Geçmiş verilerin mutlaka mevcut olacağını varsaymak**
```python
# Hesap açılmadan önceki bir tarihi sorgulamak
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Hata yerine tüm alanlarda sıfır döndürür
```

**Çözüm:** Verinin mevcut olup olmadığını kontrol edin
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Bu tarihte işlem yok")
```

---

## İpuçları

**İpucu 1: Net kâr yardımcı işlevi**
```python
def calculate_net(stats):
    """DailyStats değerlerinden net kârı hesaplar."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net kâr: ${net:.2f}")
```

**İpucu 2: Haftalık özet**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Haftalık istatistikleri bir araya getirir."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Son 7 günü getir
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Haftalık özet:")
    print(f"  Toplam işlem: {total_deals}")
    print(f"  Toplam hacim: {total_volume} lot")
    print(f"  Net kâr: ${net_profit:.2f}")
```

**İpucu 3: Kâr faktörünü hesaplama**
```python
async def profit_factor():
    """Kâr faktörünü hesaplar (brüt kâr / brüt zarar)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Bu ayın verilerini getir
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Kâr faktörü: {pf:.2f}")
    else:
        print("Zararla kapanan işlem yok")
```

---

## 📚 Ayrıca Bakınız

- [get_deals](get_deals.md) - Geçmiş işlemleri getir
- [get_profit](get_profit.md) - Dönemin brüt kârını getir
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Değişken kâr
