# Açık Pozisyon Sayısını Öğrenme (`count_open_positions`)

> **Sugar yöntemi:** Açık pozisyon sayısını döndürür; istenirse sembole göre filtreleyebilirsiniz.

**API Bilgileri:**

* **Yöntem:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Döndürdüğü değer:** Pozisyon sayısını tam sayı olarak döndürür
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | Sembole göre filtreler (`None` = tüm pozisyonları say) |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Açık pozisyon sayısı (yoksa 0) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Açık pozisyonları sayar
- İsteğe bağlı olarak sembole göre filtreler
- Sayımı tam sayı olarak döndürür
- Pozisyon yoksa 0 döndürür

**Temel davranışlar:**

- Sembol belirtilmezse tüm pozisyonları sayar
- Sembol belirtilirse yalnızca o sembole ait pozisyonları sayar
- Sembol eşleştirmesi büyük/küçük harfe duyarlıdır
- Her zaman tam sayı döndürür (`None` döndürmez)

---

## ⚡ Arka Planda

```
MT5Sugar.count_open_positions()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) değerini sayar
    ↓ veya sembolü eşleşen pozisyonların sayısını toplar
    ↓ sayıyı döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sembol belirtilmezse len(position_infos) döndürür
3. Sembol belirtilirse eşleşen pozisyonları sayar
4. Sayımı tam sayı olarak döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`count_open_positions()` yöntemini şu durumlarda kullanın:**

- Pozisyon sayısı gerektiğinde
- Maksimum pozisyon sayısını sınırlama
- Pozisyon sayısını izleme
- İstatistik ve raporlama

**Şu durumlarda kullanmayın:**

- Yalnızca var olup olmadığını kontrol ederken (`has_open_position()`)
- Pozisyon ayrıntıları gerektiğinde (`get_open_positions()`)
- Belirli bir pozisyon gerektiğinde (`get_position_by_ticket()`)

---

## 🔗 Örnekler

### Örnek 1: Temel pozisyon sayımı

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tüm pozisyonları say
    total = await sugar.count_open_positions()
    print(f"Toplam açık pozisyon: {total}")

    # Sembole göre say
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Örnek 2: Maksimum pozisyon sayısını sınırlama

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Pozisyon açmadan önce kontrol etme
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"#{ticket} numaralı pozisyon açıldı ({current_count + 1}/{max_positions})")
    else:
        print(f"Maksimum pozisyon sayısına ulaşıldı ({max_positions})")
```

### Örnek 3: Sembole özel sınırlar

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD pozisyonlarını say
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} pozisyonu açıldı ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol} için maksimum pozisyon sayısına ulaşıldı")
```

---

## Sık Yapılan Hatalar

**Hata 1: Sembol adı büyük/küçük harfe duyarlıdır**
```python
# ERROR: Sembol adında büyük/küçük harf önemlidir
count = await sugar.count_open_positions("eurusd")
# Pozisyonlar "EURUSD" ise 0 döndürür
```

**Çözüm:** Sembol adlarında büyük harf kullanın
```python
count = await sugar.count_open_positions("EURUSD")
```

**Hata 2: 0 yerine None beklemek**
```python
# count_open_positions `None` yerine 0 döndürür
count = await sugar.count_open_positions()

if count:  # Bu çalışır (0, False olarak değerlendirilir)
    print("Açık pozisyon var")
```

**Çözüm:** Açıkça karşılaştırın veya boolean değer olarak kullanın
```python
# İkisi de çalışır
if count > 0:
    print("Açık pozisyon var")

if count:
    print("Açık pozisyon var")
```

**Hata 3: Sayımı önbelleğe almamak**
```python
# Verimsiz: döngü içinde tekrar tekrar saymak
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Her yinelemede tüm pozisyonları getirir
        pass
```

**Çözüm:** Birden fazla kez kontrol edecekseniz sayıyı önbelleğe alın
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Önbellekteki değeri kullan
        pass
```

---

## İpuçları

**İpucu 1: Pozisyon kapasitesini kontrol etme**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Daha kaç pozisyon açılabileceğini bulur."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Kullanım
remaining = await get_remaining_capacity(sugar)
print(f"{remaining} pozisyon daha açabilirsiniz")
```

**İpucu 2: Sembol dağılımını analiz etme**
```python
# Pozisyonların sembollere göre dağılımını analiz et
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} pozisyon")
```

**İpucu 3: Sayı hedefe ulaşana kadar bekleme**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Wait until position count reaches expected."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} pozisyona ulaşıldı")
            break

        print(f"Bekleniyor... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Ayrıca Bakınız

- [has_open_position](has_open_position.md) - Pozisyon olup olmadığını kontrol edin
- [get_open_positions](get_open_positions.md) - Tüm pozisyonları getir
- [get_positions_by_symbol](get_positions_by_symbol.md) - Sembol pozisyonlarını getir
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tümünü kapat
