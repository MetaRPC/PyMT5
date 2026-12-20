# Ticket Numarasına Göre Pozisyon Getirme (`get_position_by_ticket`)

> **Sugar yöntemi:** Belirtilen ticket numarasına ait pozisyonu döndürür.

**API Bilgileri:**

* **Yöntem:** `sugar.get_position_by_ticket(ticket)`
* **Döndürdüğü değer:** Pozisyon nesnesi; bulunamazsa `None`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Zorunlu | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Evet | - | Aranacak pozisyonun ticket numarası |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `PositionInfo \| None` | Bulunursa pozisyon nesnesi, bulunamazsa `None` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Belirli bir ticket numarasına sahip pozisyonu arar
- Bulursa pozisyonun tüm bilgilerini döndürür
- Pozisyon bulunamazsa `None` döndürür
- Tüm açık pozisyonlarda arama yapar

**Temel davranışlar:**

- Bulunamazsa hata oluşturmak yerine `None` döndürür
- Yalnızca açık pozisyonlarda arar (kapananlarda aramaz)
- İlk eşleşmeyi döndürür (ticket numaraları benzersizdir)
- Tüm alanları içeren pozisyon nesnesini döndürür

---

## ⚡ Arka Planda

```
MT5Sugar.get_position_by_ticket()
    ↓ çağırır
MT5Service.get_opened_orders(sort_mode=0)
    ↓ position_infos listesinde yineleme yapar
    ↓ ticket numarasını eşleştirir
    ↓ pozisyonu veya None döndürür
```

**Çağrı sırası:**

1. Sugar, Service.get_opened_orders() yöntemini çağırır
2. Sugar, position_infos listesi üzerinde yineleme yapar
3. Her pos.ticket değerini hedef ticket ile karşılaştırır
4. Eşleşme varsa pozisyon nesnesini döndürür
5. Eşleşme bulunmazsa None döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Ne Zaman Kullanılır

**`get_position_by_ticket()` yöntemini şu durumlarda kullanın:**

- Belirli bir pozisyonun ayrıntıları gerektiğinde
- Önceki işlemden ticket numarası alındığında
- Belirli bir pozisyonun hâlâ açık olup olmadığını kontrol ederken
- Belirli bir işlemi izlerken

**Şu durumlarda kullanmayın:**

- Tüm pozisyonlar gerektiğinde (`get_open_positions()`)
- Yalnızca var olup olmadığını kontrol ederken (`has_open_position()`)
- Sembole göre pozisyonlar gerektiğinde (`get_positions_by_symbol()`)

---

## 🔗 Örnekler

### Örnek 1: Pozisyon durumunu kontrol etme

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pozisyon aç
    ticket = await sugar.buy_market(volume=0.1)
    print(f"#{ticket} numaralı pozisyon açıldı")

    # Daha sonra pozisyon ayrıntılarını getir
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Pozisyon bulundu:")
        print(f"  Sembol: {position.symbol}")
        print(f"  Hacim: {position.volume}")
        print(f"  Kâr: ${position.profit:.2f}")
    else:
        print(f"#{ticket} numaralı pozisyon bulunamadı (kapanmış olabilir mi?)")
```

### Örnek 2: Hedefe ulaşana kadar pozisyonu izleme

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pozisyon aç
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"#{ticket} numaralı pozisyon ${target_profit} kâra ulaşana kadar izleniyor")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Pozisyon kapandı (SL/TP tetiklendi veya elle kapatıldı)")
            break

        print(f"Güncel kâr: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Hedefe ulaşıldı, pozisyon kapatılıyor")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Örnek 3: Birden fazla pozisyonu doğrulama

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Birkaç pozisyon aç
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Daha sonra hâlâ açık olduklarını doğrula
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Açık olanlar: {len(still_open)}")
    print(f"Kapananlar: {len(closed)}")
```

---

## Sık Yapılan Hatalar

**Hata 1: None kontrolü yapmamak**
```python
# Pozisyon kapalıysa hata verir
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # None ise AttributeError oluşur
```

**Çözüm:** None olup olmadığını her zaman kontrol edin
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Pozisyon bulunamadı")
```

**Hata 2: Yanlış ticket numarası kullanmak**
```python
# Emir gönderiminden alınan ticket (bekleyen emir)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: Bekleyen emrin ticket numarası pozisyon ticket numarasından farklıdır
position = await sugar.get_position_by_ticket(order_ticket)
# Emir gerçekleşene kadar None döndürür
```

**Çözüm:** Emir ticket numarasıyla pozisyon ticket numarasını ayırt edin
```python
# Limit emir gerçekleştiğinde aynı ticket numarasını taşıyan bir pozisyona dönüşür
order_ticket = await sugar.buy_limit(price=1.0840)

# Emrin gerçekleşmesini bekle...
# Ardından pozisyona dönüşür
position = await sugar.get_position_by_ticket(order_ticket)
```

**Hata 3: Sık döngü içinde art arda çağırmak**
```python
# Verimsiz: tüm pozisyonları tekrar tekrar getirmek
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Her yinelemede tüm pozisyonları getirir
    await asyncio.sleep(0.1)  # 10 times per second!
```

**Çözüm:** Uygun bir sorgulama aralığı kullanın
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## İpuçları

**İpucu 1: Pozisyon verisini önbelleğe alma**

```python
# Tekrarlanan aramalardan kaçının
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Birden fazla işlem için önbellekteki veriyi kullanın
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lot = ${profit:.2f}")
```

**İpucu 2: Pozisyonu işlemler boyunca takip etme**
```python
# Pozisyon aç ve takip et
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Bir süre sonra
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Giriş fiyatından {pips_moved:.1f} pip uzaklaştı")
```

**İpucu 3: Birden fazla ticket numarasını toplu kontrol etme**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # Tüm pozisyonları tek seferde getir
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Bellekte filtrele
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Kullanım
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(tickets)} pozisyonun {len(positions)} tanesi bulundu")
```

---

## 📚 Ayrıca Bakınız

- [get_open_positions](get_open_positions.md) - Tüm pozisyonları getir
- [get_positions_by_symbol](get_positions_by_symbol.md) - Sembole göre filtrele
- [has_open_position](has_open_position.md) - Pozisyon olup olmadığını kontrol edin
- [close_position](../6.%20Position_Management/close_position.md) - Pozisyonu kapat
