# Tüm Açık Pozisyonları Getirme (`get_open_positions`)

> **Sugar yöntemi:** Şu anda açık olan tüm pozisyonların listesini döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_open_positions()`
* **Döndürdüğü değer:** Pozisyon nesnelerinin listesi
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_open_positions(self)
```

---

## 🔽 Girdi Parametreleri

None

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `list[PositionInfo]` | Tüm açık pozisyonların listesi (yoksa boş liste) |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Terminaldeki tüm açık pozisyonları getirir
- Python listesi olarak döndürür
- Her pozisyon tüm bilgileri içerir (ticket, sembol, hacim, kâr vb.)
- Açık pozisyon yoksa boş liste döndürür

**Temel davranışlar:**

- Özet yerine gerçek pozisyon nesnelerini döndürür
- Liste boş olabilir (açık pozisyon yoksa)
- Her pozisyonda şu alanlar bulunur: ticket, symbol, type, volume, price_open, profit, sl, tp vb.
- Varsayılan sıralama moduna (0) göre sıralanır

---

## ⚡ Arka Planda

```
MT5Sugar.get_open_positions()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ çağırır
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ position_infos listesini döndürür
```

**Çağrı sırası:**

1. Sugar, sort_mode=0 ile Service.get_opened_orders() yöntemini çağırır
2. Service, isteği Account.opened_orders() yöntemine iletir
3. Account, terminale gRPC request gönderir
4. Terminal tüm açık pozisyonları döndürür
5. Sugar, position_infos içeriğini Python listesine dönüştürür
6. Listeyi döndürür (boş olabilir)

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Ne Zaman Kullanılır

**`get_open_positions()` yöntemini şu durumlarda kullanın:**

- Tüm pozisyonlar üzerinde yineleme yapmak gerektiğinde
- Pozisyon ayrıntılarını kontrol ederken
- Özel pozisyon filtreleri oluştururken
- Tüm açık işlemleri izlerken

**Şu durumlarda kullanmayın:**

- Yalnızca pozisyon sayısı gerektiğinde (`count_open_positions()`)
- Yalnızca açık pozisyon olup olmadığını kontrol ederken (`has_open_position()`)
- Yalnızca belirli pozisyon gerektiğinde (`get_position_by_ticket()`)

---

## 🔗 Örnekler

### Örnek 1: Tüm pozisyonları listeleme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tüm pozisyonları getir
    positions = await sugar.get_open_positions()

    if not positions:
        print("Açık pozisyon yok")
    else:
        print(f"Açık pozisyonlar: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol}, {pos.volume} lot, "
                  f"Kâr: ${pos.profit:.2f}")

# Çıktı:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### Örnek 2: İstatistikleri hesaplama

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # İstatistikleri hesapla
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Toplam pozisyon: {len(positions)}")
        print(f"Toplam hacim: {total_volume} lot")
        print(f"Toplam kâr: ${total_profit:.2f}")
        print(f"Kârda: {profitable}, zararda: {losing}")
```

### Örnek 3: Kârlı pozisyonların tümünü kapatma

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} pozisyonu ${pos.profit:.2f} kârla kapatıldı")

    print(f"{closed_count} kârlı pozisyon kapatıldı")
```

---

## Sık Yapılan Hatalar

**Hata 1: Pozisyon listesinin hiçbir zaman boş olmayacağını varsaymak**
```python
# ERROR: Açık pozisyon yoksa hata verir
positions = await sugar.get_open_positions()
first_position = positions[0]  # Liste boşsa IndexError oluşur
```

**Çözüm:** Listenin boş olup olmadığını her zaman kontrol edin
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Açık pozisyon yok")
```

**Hata 2: Yineleme sırasında listeyi değiştirmek**
```python
# ERROR: Yineleme sırasında listeyi değiştirmek
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Liste yineleme sırasında değişebilir
```

**Çözüm:** Bir kopya üzerinde yineleyin veya önce ticket numaralarını toplayın
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Hata 3: Pozisyon türlerini dikkate almamak**
```python
# Tüm pozisyonları BUY varsaymak
for pos in positions:
    # pos.type SELL olabilir!
    pass
```

**Çözüm:** Pozisyon türünü kontrol edin
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY pozisyonu: {pos.symbol}")
    else:  # SELL
        print(f"SELL pozisyonu: {pos.symbol}")
```

---

## İpuçları

**İpucu 1: Birden fazla ölçüte göre filtreleme**
```python
positions = await sugar.get_open_positions()

# Kârlı ve hacmi yüksek EUR pozisyonlarını getir
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Kârlı ve hacmi yüksek {len(eur_profitable)} EUR pozisyonu bulundu")
```

**İpucu 2: Sembole göre gruplama**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Pozisyonları sembole göre grupla
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pozisyon, "
          f"{total_volume} lot, ${total_profit:.2f}")
```

**İpucu 3: Kâra göre sıralama**

```python
positions = await sugar.get_open_positions()

# Kâra göre sırala (azalan)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("En iyi performans gösterenler:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Ayrıca Bakınız

- [get_position_by_ticket](get_position_by_ticket.md) - Belirli pozisyonu getir
- [get_positions_by_symbol](get_positions_by_symbol.md) - Sembole göre filtrele
- [count_open_positions](count_open_positions.md) - Pozisyon sayısını getir
- [has_open_position](has_open_position.md) - Pozisyon olup olmadığını kontrol edin
