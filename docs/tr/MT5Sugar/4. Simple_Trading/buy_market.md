# Piyasadan BUY Pozisyonu Açma (`buy_market`)

> **Sugar yöntemi:** Tek çağrıda güncel piyasa fiyatından BUY pozisyonu açar.

**API Bilgileri:**

* **Yöntem:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Döndürür:** Pozisyon ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def buy_market(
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

- Terminalden güncel ASK fiyatını alır
- BUY piyasa emri isteği oluşturur
- Emri 10 point slippage toleransıyla gerçekleştirir
- Başarılı olursa ticket numarasını döndürür

**Temel davranışlar:**

- BUY = fiyat YÜKSELDİĞİNDE kâr
- ASK fiyatını kullanır (daha yüksek fiyat)
- Varsayılan slippage: 10 point
- Emir başarısız olursa exception oluşturur
- Pozisyon anında piyasa fiyatından açılır

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.buy_market()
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
2. Sugar, TMT5_ORDER_TYPE_BUY ile OrderSendRequest oluşturur
3. Sugar, Service.place_order() yöntemini istekle çağırır
4. Service, isteği Account.order_send() yöntemine iletir
5. Account, terminale gRPC isteği gönderir
6. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
7. result.order içindeki ticket numarasını döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`buy_market()` yöntemini şu durumlarda kullanın:**

- Fiyatın YÜKSELMESİNİ bekliyorsanız
- Pozisyonun hemen açılması gerekiyorsa
- Girişte Stop Loss veya Take Profit gerekmiyorsa (basit giriş)
- Temel işlem stratejileri oluşturuyorsanız

**Şu durumlarda kullanmayın:**

- Girişte SL/TP gerekiyorsa (`buy_market_with_sltp()` kullanın)
- Belirli bir fiyattan giriş istiyorsanız (`buy_limit()` veya `buy_stop()` kullanın)
- Piyasa kapalıysa veya likidite düşükse
- Fiyat çok hızlı hareket ediyorsa bekleyen emirleri değerlendirin

---

## 🔗 Örnekler

### Örnek 1: Temel BUY Pozisyonu

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Varsayılan hacimle (0.01 lot) BUY pozisyonu aç
    ticket = await sugar.buy_market()
    print(f"Pozisyon açıldı: #{ticket}")

# Çıktı:
# Position opened: #123456789
```

### Örnek 2: Özel Parametrelerle BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD üzerinde 0.1 lot BUY pozisyonu aç
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Örnek 3: error-handling

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Başarılı! Ticket: {ticket}")

        # İşlemden sonra bakiyeyi al
        balance = await sugar.get_balance()
        print(f"Yeni bakiye: ${balance}")

    except RuntimeError as e:
        print(f"Emir gönderilemedi (error): {e}")
        # Başarısızlığı ele al (ör. yetersiz margin veya piyasanın kapalı olması)
```

---

## Sık Yapılan Hatalar

**Hata 1: Sembol belirtilmemesi**
```python
# HATA: Varsayılan sembol ayarlanmamış
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError oluşturur
```

**Çözüm:** Varsayılan sembolü ayarlayın veya sembolü açıkça belirtin
```python
# Seçenek 1: Varsayılanı ayarla
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Seçenek 2: Sembolü açıkça belirt
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Hata 2: Yetersiz margin**
```python
# HATA: Hesabın margin değerinin izin verdiğinden büyük pozisyon açılmaya çalışılıyor
try:
    ticket = await sugar.buy_market(volume=10.0)  # Gereğinden büyük
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Çözüm:** İşlem yapmadan önce serbest teminat miktarını kontrol edin
```python
free_margin = await sugar.get_free_margin()
# Serbest teminat miktarına göre güvenli işlem hacmini hesapla
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Hata 3: Piyasanın kapalı olması**
```python
# HATA: Hafta sonu veya tatilde işlem yapılmaya çalışılıyor
try:
    ticket = await sugar.buy_market()  # Piyasa kapalı
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Çözüm:** Piyasa saatlerini kontrol edin veya durumu uygun şekilde ele alın
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Piyasa kapalı, daha sonra yeniden denenecek")
    else:
        raise
```

---

## Uzman İpuçları

**İpucu 1: Sonraki işlemler için ticket numarasını saklayın**
```python
# Pozisyonu aç ve ticket numarasını sakla
ticket = await sugar.buy_market(volume=0.1)

# Daha sonra bu pozisyonu kapat
await sugar.close_position(ticket)
```

**İpucu 2: İşlemleri gruplamak için magic number kullanın**
```python
# Strateji 1 işlemlerinde magic 1000 kullanılır
ticket1 = await sugar.buy_market(magic=1000)

# Strateji 2 işlemlerinde magic 2000 kullanılır
ticket2 = await sugar.buy_market(magic=2000)

# magic number ile filtreleyerek yalnızca Strateji 1 işlemlerini kapat
```

**İpucu 3: Pozisyon açmadan önce fiyatı kontrol edin**
```python
# Giriş fiyatının makul olduğunu doğrula
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Yalnızca spread makulse işlem yap
if spread < 0.0005:  # EURUSD için 5 pip
    ticket = await sugar.buy_market()
else:
    print(f"Spread çok geniş: {spread}")
```

---

## 📚 Ayrıca Bakınız

- [sell_market](sell_market.md) - Piyasadan SELL pozisyonu açma
- [buy_limit](buy_limit.md) - BUY LIMIT bekleyen emri verme
- [buy_stop](buy_stop.md) - BUY STOP bekleyen emri verme
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP ile BUY pozisyonu açma
- [close_position](../6.%20Position_Management/close_position.md) - Ticket numarasıyla pozisyon kapatma
