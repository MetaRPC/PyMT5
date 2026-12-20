# Sembole Göre Kârı Getirme (`get_profit_by_symbol`)

> **Sugar yöntemi:** Belirtilen semboldeki gerçekleşmemiş toplam kâr/zararı döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_profit_by_symbol(symbol)`
* **Döndürdüğü değer:** Sembolün toplam değişken P&L değerini kayan noktalı sayı olarak döndürür
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Evet | - | İşlem sembolü (ör. "EURUSD") |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `float` | Sembolün hesap para birimindeki toplam değişken P&L değeri (pozitif = kâr, negatif = zarar) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Belirtilen sembole ait tüm pozisyonların kâr/zararını toplar
- O sembole ait toplam gerçekleşmemiş P&L değerini döndürür
- Sembolde pozisyon yoksa 0.0 döndürür
- Hesap para birimi üzerinden hesaplanır

**Temel davranışlar:**

- Sembol eşleştirmesi büyük/küçük harfe duyarlıdır
- BUY ve SELL pozisyonlarının ikisini de içerir
- Eşleşen pozisyon yoksa 0.0 döndürür
- Yalnızca değişken (gerçekleşmemiş) P&L değerini kapsar

---

## ⚡ Arka Planda

```
MT5Sugar.get_profit_by_symbol()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sembole göre filtreler
    ↓ pos.symbol == symbol olan pozisyonların pos.profit değerlerini toplar
    ↓ toplamı döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sugar, position_infos listesini sembole göre filtreler
3. Eşleşen pozisyonların pos.profit değerlerini toplar
4. Toplamı döndürür (eşleşme yoksa 0.0)

**İlgili dosyalar:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`get_profit_by_symbol()` yöntemini şu durumlarda kullanın:**

- Sembole özel performansı izlerken
- Sembol bazlı risk yönetiminde
- Sembollerin kârlılığını karşılaştırırken
- Sembol odaklı stratejiler

**Şu durumlarda kullanmayın:**

- Tüm sembollerin toplam kârı gerektiğinde (`get_total_profit()`)
- Belirli bir pozisyonun kârı gerektiğinde (position.profit değerini kullanın)
- Gerçekleşmiş kâr gerektiğinde (geçmiş verisi yöntemlerini kullanın)

---

## 🔗 Örnekler

### Örnek 1: Sembol bazında temel P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD kârını getir
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD kârı: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD zararı: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD başa baş durumda veya açık pozisyon yok")
```

### Örnek 2: Sembollerin performansını karşılaştırma

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Sembol performansı:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "kâr" if profit > 0 else "zarar"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: pozisyon yok")
```

### Örnek 3: Sembole özel Stop Loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # EURUSD pozisyonlarını aç
    await sugar.buy_market(symbol, volume=0.1)

    print(f"{symbol} için azami ${max_loss} zarar sınırı izleniyor...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Azami zarar sınırına ulaşıldı; {symbol} pozisyonlarının tümü kapatılıyor")

            # Semboldeki tüm pozisyonları kapat
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol} için {closed} pozisyon kapatıldı")
            break

        await asyncio.sleep(5)
```

---

## Sık Yapılan Hatalar

**Hata 1: Sembol adı büyük/küçük harfe duyarlıdır**
```python
# ERROR: Sembol adında büyük/küçük harf önemlidir
profit = await sugar.get_profit_by_symbol("eurusd")
# Pozisyonlar "EURUSD" ise 0.0 döndürür
```

**Çözüm:** Sembol adlarında büyük harf kullanın
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Hata 2: 0 yerine None beklemek**
```python
# Pozisyon yoksa None yerine 0.0 döndürür
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0, False olarak değerlendirilir
    print("Kâr/zarar mevcut")
```

**Çözüm:** Açıkça karşılaştırın
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD pozisyonu yok veya net pozisyon sıfır")
```

**Hata 3: Pozisyon olup olmadığını kontrol etmemek**
```python
# Pozisyon olmayan sembolün kârını almaya çalışmak
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 döndürür; şu durumları birbirinden ayırt edemezsiniz:
# 1. Pozisyon yok
# 2. Pozisyonlar başa başta
```

**Çözüm:** Önce pozisyon sayısını kontrol edin
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD: {count} pozisyon, ${profit:.2f}")
else:
    print("XAUUSD pozisyonu yok")
```

---

## İpuçları

**İpucu 1: En iyi/en kötü performans gösteren sembolü bulma**
```python
# İşlem yapılan tüm sembolleri getir
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# En iyi performans göstereni bul
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"En iyi: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"En kötü: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**İpucu 2: Sembol pozisyon büyüklüğü ve P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Get complete symbol exposure info."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Kullanım
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pozisyon, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**İpucu 3: Kâr etmeyen sembolün pozisyonlarını kapatma**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Zarar eşiğini aşan sembollerin pozisyonlarını kapatır."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol} için {closed} pozisyon kapatıldı (zarar: ${profit:.2f})")
```

---

## 📚 Ayrıca Bakınız

- [get_total_profit](get_total_profit.md) - Tüm sembollerin toplam kârı
- [get_positions_by_symbol](get_positions_by_symbol.md) - Sembol pozisyonlarını getir
- [count_open_positions](count_open_positions.md) - Sembole göre say
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Semboldeki tüm pozisyonları kapat
