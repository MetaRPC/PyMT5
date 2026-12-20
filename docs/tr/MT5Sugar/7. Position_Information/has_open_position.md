# Açık Pozisyon Olup Olmadığını Kontrol Etme (`has_open_position`)

> **Sugar yöntemi:** Açık pozisyon olup olmadığını hızlıca kontrol eder; istenirse sembole göre filtreler.

**API Bilgileri:**

* **Yöntem:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Döndürdüğü değer:** Pozisyon varsa `True`, yoksa `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | Sembole göre filtreler (`None` = tüm sembollerde kontrol et) |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Filtreye uyan pozisyon varsa `True`, yoksa `False` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Açık pozisyon olup olmadığını kontrol eder
- İsteğe bağlı olarak sembole göre filtreler
- Boolean değer döndürür (`True`/`False`)
- Tüm ayrıntıları getirmeden hızlıca kontrol eder

**Temel davranışlar:**

- Sembol belirtilmezse herhangi bir açık pozisyonu kontrol eder
- Sembol belirtilirse yalnızca o sembole ait pozisyonları kontrol eder
- Sembol eşleştirmesi büyük/küçük harfe duyarlıdır
- Pozisyon yoksa `False` döndürür

---

## ⚡ Arka Planda

```
MT5Sugar.has_open_position()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) > 0 koşulunu kontrol eder
    ↓ veya any(pos.symbol == symbol) koşulunu kontrol eder
    ↓ boolean değer döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sembol belirtilmezse position_infos uzunluğunun 0'dan büyük olup olmadığını kontrol eder
3. Sembol belirtilirse eşleşen pozisyon olup olmadığını kontrol eder
4. Bulursa True, aksi durumda False döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`has_open_position()` yöntemini şu durumlarda kullanın:**

- İşlem öncesi hızlı varlık kontrolünde
- İşlem öncesinde açık pozisyon olmadığını doğrularken
- Pozisyonlara göre koşullu işlem yaparken
- İşlem öncesi kontrollerde

**Şu durumlarda kullanmayın:**

- Pozisyon sayısı gerektiğinde (`count_open_positions()`)
- Pozisyon ayrıntıları gerektiğinde (`get_open_positions()`)
- Belirli bir pozisyon gerektiğinde (`get_position_by_ticket()`)

---

## 🔗 Örnekler

### Örnek 1: Pozisyon açmadan önce kontrol etme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Yalnızca açık pozisyon yoksa aç
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"#{ticket} numaralı pozisyon açıldı")
    else:
        print("Zaten açık pozisyon var; atlanıyor")
```

### Örnek 2: Sembole özel kontrol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Belirli bir sembolü kontrol et
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD pozisyonları: {'Evet' if has_eurusd else 'Hayır'}")
    print(f"GBPUSD pozisyonları: {'Evet' if has_gbpusd else 'Hayır'}")

    # Yalnızca EURUSD pozisyonu yoksa aç
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Örnek 3: Tümü kapanana kadar bekleme

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tüm pozisyonları kapat
    await sugar.close_all_positions()

    print("Tüm pozisyonların kapanması bekleniyor...")

    # Hiç pozisyon kalmayana kadar bekle
    while await sugar.has_open_position():
        print("Hâlâ açık pozisyonlar var...")
        await asyncio.sleep(2)

    print("Tüm pozisyonlar kapandı")
```

---

## Sık Yapılan Hatalar

**Hata 1: Sembol adı büyük/küçük harfe duyarlıdır**
```python
# ERROR: Sembol adında büyük/küçük harf önemlidir
has_pos = await sugar.has_open_position("eurusd")
# Pozisyonlar "EURUSD" ise False döndürür
```

**Çözüm:** Sembol adlarında büyük harf kullanın
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Hata 2: Sayım yöntemiyle karıştırmak**
```python
# has_open_position sayı değil, bool döndürür
if await sugar.has_open_position():
    # Kaç pozisyon olduğunu göstermez
    pass
```

**Çözüm:** Sayısal değer gerekiyorsa count yöntemini kullanın
```python
count = await sugar.count_open_positions()
print(f"{count} pozisyon var")
```

**Hata 3: await kullanmamak (async yöntem)**
```python
# ERROR: await kullanmayı unutmak
if sugar.has_open_position():  # Missing await
    pass
```

**Çözüm:** Async yöntemleri her zaman await ile çağırın
```python
if await sugar.has_open_position():
    pass
```

---

## İpuçları

**İpucu 1: Hızlı ön kontrol kalıbı**
```python
# Yaygın kullanım: işlemden önce kontrol et
if await sugar.has_open_position("EURUSD"):
    print("EURUSD için zaten işlem yapılıyor")
else:
    # Yeni pozisyon açmak güvenli
    await sugar.buy_market("EURUSD", volume=0.1)
```

**İpucu 2: Birden fazla sembolü kontrol etme**
```python
# Birden çok sembolü verimli biçimde kontrol edin
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: işlem açık")
    else:
        print(f"{symbol}: açık pozisyon yok")
```

**İpucu 3: Assertion olarak kullanma**
```python
# Testten önce açık pozisyon olmadığını doğrulayın
assert not await sugar.has_open_position(), "Must start with no positions"

# Test işlemlerini çalıştırın
ticket = await sugar.buy_market(volume=0.01)

# Pozisyonun açıldığını doğrulayın
assert await sugar.has_open_position(), "Açık pozisyon olmalı"
```

---

## 📚 Ayrıca Bakınız

- [count_open_positions](count_open_positions.md) - Pozisyon sayısını getir
- [get_open_positions](get_open_positions.md) - Tüm pozisyonları getir
- [get_positions_by_symbol](get_positions_by_symbol.md) - Sembol pozisyonlarını getir
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tümünü kapat
