# Piyasadan SELL Pozisyonu Açma (`sell_market`)

> **Sugar yöntemi:** Tek çağrıda güncel piyasa fiyatından SELL pozisyonu açar.

**API Bilgileri:**

* **Yöntem:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Döndürür:** Pozisyon ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | İşlem sembolü (belirtilmezse varsayılan kullanılır) |
| `volume` | `float` | Hayır | `0.01` | Lot cinsinden pozisyon hacmi |
| `comment` | `str` | Hayır | `""` | Emir yorumu (terminalde görünür) |
| `magic` | `int` | Hayır | `0` | Emirleri tanımlamak için magic number |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Pozisyon ticket numarası (benzersiz tanımlayıcı) |

**Şu hatalar oluşabilir:**

- Sembol belirtilmemişse ve varsayılan sembol ayarlanmamışsa `ValueError`
- Emir yürütme başarısız olursa `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Terminalden güncel BID fiyatını alır
- SELL piyasa emri isteği oluşturur
- Emri 10 point slippage toleransıyla gerçekleştirir
- Başarılı olursa ticket numarasını döndürür

**Temel davranışlar:**

- SELL = fiyat DÜŞTÜĞÜNDE kâr
- BID fiyatını kullanır (daha düşük fiyat)
- Varsayılan slippage: 10 point
- Emir başarısız olursa exception oluşturur
- Pozisyon anında piyasa fiyatından açılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.sell_market()
    ↓ fiyatı alır
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, Service katmanı üzerinden güncel tick verisini alır
2. Sugar, TMT5_ORDER_TYPE_SELL ile OrderSendRequest oluşturur
3. Sugar, Service.place_order() yöntemini istekle çağırır
4. Service, isteği Account.order_send() yöntemine iletir
5. Account, terminale gRPC isteği gönderir
6. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
7. result.order içindeki ticket numarasını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`sell_market()` yöntemini şu durumlarda kullanın:**

- Fiyatın DÜŞMESİNİ bekliyorsanız
- Pozisyonun hemen açılması gerekiyorsa
- Girişte Stop Loss veya Take Profit gerekmiyorsa (basit giriş)
- Temel işlem stratejileri oluşturuyorsanız

**Şu durumlarda kullanmayın:**

- Girişte SL/TP gerekiyorsa (`sell_market_with_sltp()` kullanın)
- Belirli bir fiyattan giriş istiyorsanız (`sell_limit()` veya `sell_stop()` kullanın)
- Piyasa kapalıysa veya likidite düşükse
- Fiyat çok hızlı hareket ediyorsa bekleyen emirleri değerlendirin

---

## 🔗 Örnekler

### Örnek 1: Temel SELL Pozisyonu

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Varsayılan hacimle (0.01 lot) SELL pozisyonu aç
    ticket = await sugar.sell_market()
    print(f"Pozisyon açıldı: #{ticket}")

# Çıktı:
# Position opened: #123456790
```

### Örnek 2: Özel Parametrelerle SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD üzerinde 0.1 lot SELL pozisyonu aç
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Örnek 3: Hedging Stratejisi (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Hedging için zıt yönlü pozisyonlar aç
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedging pozisyonları açıldı: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Daha sonra kârlı tarafı izleyip kapat
        balance = await sugar.get_balance()
        print(f"Bakiye: ${balance}")

    except RuntimeError as e:
        print(f"Hedging başarısız: {e}")
```

---

## Sık Yapılan Hatalar

**Hata 1: BUY ve SELL işlemlerini karıştırmak**
```python
# YANLIŞ: SELL işleminin pozisyon kapatmak anlamına geldiğini sanmak
# SELL, fiyat düştüğünde kâr eden YENİ bir pozisyon açar
ticket = await sugar.sell_market()  # Yeni SELL pozisyonu açar

# Pozisyonu kapatmak için close_position() kullanın
await sugar.close_position(ticket)
```

**Çözüm:** SELL işleminin short pozisyon açtığını unutmayın
```python
# Short (SELL) pozisyonu aç
sell_ticket = await sugar.sell_market()  # Fiyat düşerse kâr eder

# Bu pozisyonu kapat
await sugar.close_position(sell_ticket)
```

**Hata 2: BID yerine ASK fiyatını düşünmek**
```python
# SELL işleminde daha düşük olan BID fiyatı kullanılır
# Güncel fiyatlar: BID=1.08430, ASK=1.08445
# SELL pozisyonu 1.08430 (BID) fiyatından açılır
# Fiyat 1.08430 seviyesinin altına düşerse kâr oluşur
```

**Çözüm:** SELL işleminde BID, BUY işleminde ASK kullanıldığını unutmayın
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL pozisyonu BID fiyatından açılır
sell_ticket = await sugar.sell_market()  # 1.08430 fiyatından açılır
```

**Hata 3: Kâr yönüyle ilgili yanlış beklenti**
```python
# YANLIŞ: Fiyat yükseldiğinde kâr beklemek
ticket = await sugar.sell_market()
# Fiyat 1.0843 → 1.0850 seviyesine yükseliyor
# Sonuç: ZARAR (kâr değil)

# DOĞRU: Fiyat düştüğünde kâr oluşur
ticket = await sugar.sell_market()
# Fiyat 1.0843 → 1.0835 seviyesine düşüyor
# Sonuç: KÂR
```

---

## Uzman İpuçları

**İpucu 1: SELL işleminden önce trendi kontrol edin**
```python
# Trend için basit hareketli ortalama kesişimi
current_price = await sugar.get_bid()

# Fiyat hareketli ortalamanın altındaysa SELL işlemi aç (düşüş trendi)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**İpucu 2: Pozisyon izlemeyle birlikte kullanın**
```python
import asyncio

# SELL pozisyonu aç ve kârı izle
ticket = await sugar.sell_market(volume=0.1)

# Hedefe ulaşılana kadar pozisyon kârını düzenli aralıklarla kontrol et
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # pozisyon artık açık değil
    print(f"Güncel kâr: ${pos.profit:.2f}")

    # Kâr hedefine ulaşılırsa pozisyonu kapat
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**İpucu 3: SELL işleminden önce spread değerini kontrol edin**
```python
# Satıştan önce spread değerinin düşük olduğundan emin ol
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD için 2 pip
    ticket = await sugar.sell_market()
else:
    print(f"SELL için spread çok geniş: {spread}")
```

---

## 📚 Ayrıca Bakınız

- [buy_market](buy_market.md) - Piyasadan BUY pozisyonu açma
- [sell_limit](sell_limit.md) - SELL LIMIT bekleyen emri verme
- [sell_stop](sell_stop.md) - SELL STOP bekleyen emri verme
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP ile SELL pozisyonu açma
- [close_position](../6.%20Position_Management/close_position.md) - Ticket numarasıyla pozisyon kapatma
