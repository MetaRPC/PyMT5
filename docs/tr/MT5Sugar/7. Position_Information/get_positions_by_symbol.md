# Sembole Göre Pozisyonları Getirme (`get_positions_by_symbol`)

> **Sugar yöntemi:** Belirtilen sembole ait tüm pozisyonları döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_positions_by_symbol(symbol)`
* **Döndürdüğü değer:** Sembole ait pozisyonların listesi (boş olabilir)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Sembole ait pozisyonların listesi (yoksa boş liste) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Tüm açık pozisyonları sembole göre filtreler
- Eşleşen pozisyonların listesini döndürür
- Eşleşme yoksa boş liste döndürür
- Sembol eşleştirmesi büyük/küçük harfe duyarlıdır

**Temel davranışlar:**

- Listeyi döndürür (boş olabilir)
- Sembolün tam olarak eşleşmesi gerekir
- BUY ve SELL pozisyonlarının ikisini de içerir
- Aynı sembolde birden fazla pozisyon olabilir

---

## ⚡ Arka Planda

```
MT5Sugar.get_positions_by_symbol()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ position_infos listesini filtreler
    ↓ pos.symbol == symbol
    ↓ filtrelenmiş listeyi döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sugar, position_infos listesini sembole göre filtreler
3. Eşleşen pozisyonların listesini döndürür
4. Eşleşme yoksa boş liste döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`get_positions_by_symbol()` yöntemini şu durumlarda kullanın:**

- Belirli bir semboldeki pozisyonları yönetirken
- Sembole özel pozisyon büyüklüğünü hesaplarken
- Bir semboldeki tüm pozisyonları kapatırken
- Sembol odaklı stratejiler

**Şu durumlarda kullanmayın:**

- Tüm pozisyonlar gerektiğinde (`get_open_positions()`)
- Yalnızca sayı gerektiğinde (`count_open_positions(symbol)`)
- Yalnızca var olup olmadığını kontrol ederken (`has_open_position(symbol)`)

---

## 🔗 Örnekler

### Örnek 1: EURUSD pozisyonlarını getirme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tüm EURUSD pozisyonlarını getir
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD pozisyonu yok")
    else:
        print(f"EURUSD pozisyonları: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lot, "
                  f"${pos.profit:.2f}")

# Çıktı:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Örnek 2: Semboldeki tüm pozisyonları kapatma

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Tüm GBPUSD pozisyonlarını getir
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{symbol} için {len(positions)} pozisyon kapatılıyor...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} kapatıldı")

    print(f"{closed}/{len(positions)} pozisyon kapatıldı")
```

### Örnek 3: Sembol pozisyon büyüklüğünü analiz etme

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Net pozisyon büyüklüğünü hesapla
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # P&L değerini hesapla
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} pozisyon büyüklüğü:")
        print(f"  BUY: {buy_volume} lot")
        print(f"  SELL: {sell_volume} lot")
        print(f"  NET: {net_volume:+.2f} lot")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Sık Yapılan Hatalar

**Hata 1: Büyük/küçük harf duyarlılığı**
```python
# ERROR: Sembol adında büyük/küçük harf önemlidir
positions = await sugar.get_positions_by_symbol("eurusd")
# Pozisyonlar "EURUSD" ise [] döndürür
```

**Çözüm:** Sembol adlarında büyük harf kullanın
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Hata 2: Listenin hiçbir zaman boş olmayacağını varsaymak**
```python
# ERROR: Açık pozisyon yoksa hata verir
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # Liste boşsa IndexError oluşur
```

**Çözüm:** Listenin boş olup olmadığını kontrol edin
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD pozisyonu yok")
```

**Hata 3: Yineleme sırasında listeyi değiştirmek**
```python
# ERROR: Yineleme sırasında pozisyonları kapatmak
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Liste yineleme sırasında güncellenmez
```

**Çözüm:** Önce ticket numaralarını toplayın
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## İpuçları

**İpucu 1: Net pozisyonu hesaplama**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Net pozisyon büyüklüğünü hesapla (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lot")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lot")
else:
    print("Net pozisyon yok (hedge edilmiş)")
```

**İpucu 2: En büyük pozisyonu bulma**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"En büyük pozisyon: #{largest.ticket} ({largest.volume} lot)")
```

**İpucu 3: Tüm sembolleri tek seferde kontrol etme**
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # Sembole göre gruplama
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pozisyon, "
              f"{total_volume} lot, ${total_profit:.2f}")
```

---

## 📚 Ayrıca Bakınız

- [get_open_positions](get_open_positions.md) - Tüm pozisyonları getir
- [get_position_by_ticket](get_position_by_ticket.md) - Belirli pozisyonu getir
- [count_open_positions](count_open_positions.md) - Sembole göre say
- [get_profit_by_symbol](get_profit_by_symbol.md) - Symbol profit
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Semboldeki tüm pozisyonları kapat
