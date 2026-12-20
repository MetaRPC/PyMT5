# BUY LIMIT Emri Verme (`buy_limit`)

> **Sugar yöntemi:** Güncel fiyatın altından alım yapmak için BUY LIMIT bekleyen emrini verir.

**API Bilgileri:**

* **Yöntem:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Döndürür:** Emir ticket numarası (`int`)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hayır | `None` | İşlem sembolü (belirtilmezse varsayılan kullanılır) |
| `volume` | `float` | Hayır | `0.01` | Lot cinsinden emir hacmi |
| `price` | `float` | Evet | `0.0` | Limit fiyatı (güncel ASK değerinin ALTINDA olmalıdır) |
| `comment` | `str` | Hayır | `""` | Emir yorumu (terminalde görünür) |
| `magic` | `int` | Hayır | `0` | Emirleri tanımlamak için magic number |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `int` | Emir ticket numarası (benzersiz tanımlayıcı) |

**Şu hatalar oluşabilir:**

- Sembol belirtilmemişse ve varsayılan sembol ayarlanmamışsa `ValueError`
- Emir verme başarısız olursa `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Bekleyen BUY LIMIT emri oluşturur
- ASK fiyatı belirtilen seviyeye düştüğünde emir tetiklenir
- Tetiklendiğinde otomatik olarak BUY pozisyonuna dönüşür
- Tetiklenene veya iptal edilene kadar emir beklemede kalır

**Temel davranışlar:**

- BUY LIMIT fiyatı güncel ASK değerinin ALTINDA olmalıdır
- Emir yalnızca belirtilen fiyattan veya daha iyi bir fiyattan gerçekleşir
- Daha düşük fiyattan alım (düşüşte alım) için kullanılır
- Slippage uygulanmaz (limit emir belirtilen fiyattan gerçekleşir)

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.buy_limit()
    ↓ OrderSendRequest oluşturur
MT5Service.place_order()
    ↓ çağırır
MT5Account.order_send()
    ↓ gRPC protobuf isteği
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, TMT5_ORDER_TYPE_BUY_LIMIT ile OrderSendRequest oluşturur
2. Sugar, Service.place_order() yöntemini istekle çağırır
3. Service, isteği Account.order_send() yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Sugar, returned_code == 10009 (TRADE_RETCODE_DONE) olduğunu doğrular
6. result.order içindeki emir ticket numarasını döndürür
7. Fiyata ulaşılana kadar emir terminalde beklemede kalır

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Ne Zaman Kullanılır

**`buy_limit()` yöntemini şu durumlarda kullanın:**

- Geri çekilmeyi bekleyip daha düşük fiyattan alım yapmak istiyorsanız
- Fiyat seviyeye ulaşmadan giriş planlıyorsanız
- Anında gerçekleşmede spread maliyetinden kaçınmak istiyorsanız
- Düşüşte alım stratejisi uyguluyorsanız

**Şu durumlarda kullanmayın:**

- Pozisyonu hemen açmanız gerekiyorsa (`buy_market()` kullanın)
- Güncel fiyatın üzerinden alım yapmak istiyorsanız (`buy_stop()` kullanın)
- Fiyat limit seviyesine hiç ulaşmayabilir; piyasa emrini değerlendirin

---

## 🔗 Örnekler

### Örnek 1: Temel BUY LIMIT Emri

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel ASK: 1.0850
    # Güncel fiyatın altındaki 1.0840 seviyesine BUY LIMIT emri ver
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT emri verildi: #{ticket}")

# Çıktı:
# BUY LIMIT order placed: #123456791
```

### Örnek 2: Birden Fazla Limit Emri (Grid İşlemi)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyat: 1.0850
    # Birden fazla seviyeye BUY LIMIT emirleri ver
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"{price} fiyatından emir #{ticket}")

    print(f"Verilen toplam emir sayısı: {len(tickets)}")
```

### Örnek 3: Koşullu Limit Emri

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Güncel fiyatı al
    ask = await sugar.get_ask()

    # Güncel fiyatın 20 pip altına limit emri ver
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pip aşağıda

    # Fiyatın makul olduğunu doğrula
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pip aşağıda"
        )
        print(f"BUY LIMIT şu fiyata ayarlandı: {limit_price}")
    else:
        print("Hesaplanan limit fiyatı geçersiz")
```

---

## Sık Yapılan Hatalar

**Hata 1: Fiyatın güncel ASK değerinin üzerinde olması**
```python
# HATA: BUY LIMIT güncel fiyatın ALTINDA olmalıdır
# Güncel ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Güncel fiyatın üzerinde
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Çözüm:** Limit fiyatının güncel ASK değerinin altında olduğundan emin olun
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (güncel fiyatın altında)
ticket = await sugar.buy_limit(price=limit_price)
```

**Hata 2: Yanlış fiyat biçimi**
```python
# HATA: Fiyat yerine pip kullanılması
ticket = await sugar.buy_limit(price=20)  # YANLIŞ: 20 bir fiyat değildir
```

**Çözüm:** Pip değerini değil, gerçek fiyatı kullanın
```python
# Önce güncel fiyatı al
ask = await sugar.get_ask()  # 1.0850

# Hedef fiyatı hesapla
target = ask - 0.0020  # 20 pip aşağıda for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Uzman İpuçları

**İpucu 1: Fiyat hassasiyeti için sembolün basamak sayısını kullanın**
```python
# Fiyatın doğru ondalık basamak sayısına sahip olduğundan emin ol
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Limit fiyatını sembolün basamak sayısına göre yuvarla
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**İpucu 2: Bekleyen emirleri izleyin**
```python
# Limit emrini ver
ticket = await sugar.buy_limit(price=1.0840)

# Emrin hâlâ beklemede mi yoksa gerçekleşmiş mi olduğunu kontrol et
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"{ticket} numaralı emir hâlâ beklemede")
        break
else:
    print(f"{ticket} numaralı emir gerçekleşti (pozisyona dönüştü)")
```

**İpucu 3: Stop Loss ile birlikte kullanın**
```python
# Limit emrini ver; gerçekleşince SL eklemek için değiştir
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Emrin gerçekleşmesini ve pozisyona dönüşmesini bekle
# Ardından Stop Loss ekle
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pip SL
    )
except ValueError:
    print("Emir henüz gerçekleşmedi")
```

---

## 📚 Ayrıca Bakınız

- [sell_limit](sell_limit.md) - SELL LIMIT bekleyen emri verme
- [buy_stop](buy_stop.md) - BUY STOP bekleyen emri verme
- [buy_market](buy_market.md) - Hemen BUY pozisyonu açma
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP içeren BUY LIMIT
