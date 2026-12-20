# MT5 Sunucusuna Ping Atma (`ping`)

> **Sugar yöntemi:** Hafif bir istek göndererek sunucunun yanıt verip vermediğini test eder.

**API Bilgileri:**

* **Yöntem:** `sugar.ping(timeout: float = 5.0)`
* **Döndürdüğü değer:** Sunucu yanıt verirse `True`, aksi hâlde `False`
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Hayır | `5.0` | Ping isteği için saniye cinsinden zaman aşımı |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | Sunucu zaman aşımı süresi içinde yanıt verirse `True`, aksi hâlde `False` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- MT5 sunucusuna hafif bir istek gönderir
- Zaman aşımı süresi boyunca yanıt bekler
- Yalnızca kanal durumunu değil, sunucunun gerçek erişilebilirliğini test eder
- Zaman aşımı veya herhangi bir hata durumunda False döndürür

**Temel davranışlar:**

- Ping isteği olarak `get_symbols_total()` yöntemini kullanır
- Varsayılan zaman aşımı 5 saniyedir
- `TimeoutError` ve diğer tüm istisnaları yakalar
- Herhangi bir durumu değiştirmez

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.ping()
    ↓ asyncio.timeout ile sınırlandırır
MT5Service.get_symbols_total(selected_only=True)
    ↓ çağırır
MT5Account.symbols_total()
    ↓ gRPC protobuf isteği
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Çağrı zinciri:**

1. Sugar, isteği `asyncio.timeout` bağlamıyla sarar
2. `Service.get_symbols_total()` yöntemini `selected_only=True` ile çağırır
3. Service, isteği `Account.symbols_total()` yöntemine iletir
4. Account, terminale gRPC isteği gönderir
5. Yanıt zaman aşımı süresi içinde gelirse True döndürür
6. Zaman aşımı veya istisna oluşursa False döndürür

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Ne Zaman Kullanılır

**`ping()` yöntemini şu durumlarda kullanın:**

- Sunucunun gerçekten yanıt verip vermediğini test ederken
- Zaman aşımından sonra bağlantıyı doğrularken
- İzleme sistemlerinde sağlık kontrolü yaparken
- Kritik işlemlerden önce

**Şu durumlarda kullanmayın:**

- Yalnızca kanal durumunu kontrol etmeniz gerekiyorsa (`is_connected()` kullanın)
- Gerçek işlemleri gerçekleştirirken (önceden ping atmanız gerekmez)
- Çok sık kontrol yaparken (gereksiz yük oluşturur)

---

## 🔗 Örnekler

### Örnek 1: Sunucuya Temel Ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sunucuya ping at
    responsive = await sugar.ping()

    if responsive:
        print("Sunucu yanıt veriyor")
    else:
        print("Sunucu yanıt vermiyor")

# Çıktı:
# Server is responsive
```

### Örnek 2: Özel Zaman Aşımıyla Ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2 saniyelik zaman aşımıyla hızlı ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Sunucu 2 saniye içinde yanıt verdi")
    else:
        print("Sunucu yavaş veya yanıt vermiyor")
```

### Örnek 3: Bağlantı Sağlığı İzleyicisi

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Hem kanalı hem sunucuyu kontrol et
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Sağlık durumu: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Sağlık durumu: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Yeniden bağlanılıyor...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Sık Yapılan Hatalar

**Hata 1: Her işlemden önce ping atmak**
```python
# YANLIŞ: Her işlemden önce ping atmak
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Gereksiz yere fazla yük oluşturur!
```

**Çözüm:** Her işlemden önce değil, belirli aralıklarla ping atın
```python
# Başlangıçta bir kez ping at
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Ping atmadan işlemleri gerçekleştirin
for _ in range(100):
    balance = await sugar.get_balance()
```

**Hata 2: Zaman aşımının çok kısa olması**
```python
# HATA: 0,1 saniyelik zaman aşımı çok kısa
responsive = await sugar.ping(timeout=0.1)
# Bağlantı iyi olsa bile başarısız olabilir
```

**Çözüm:** Makul bir zaman aşımı kullanın (2-5 saniye)
```python
# Ağ üzerinden gidiş-dönüş için yeterli süre tanı
responsive = await sugar.ping(timeout=3.0)
```

**Hata 3: False sonucunu ele almamak**
```python
# Ping başarısız olduğunda hiçbir işlem yapılmıyor
if not await sugar.ping():
    pass  # Şimdi ne yapılmalı?
```

**Çözüm:** Kurtarma mantığı uygulayın
```python
if not await sugar.ping():
    print("Ping başarısız - yeniden bağlanılıyor")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Yeniden bağlantı başarısız: {e}")
```

---

## İpuçları

**İpucu 1: Tam kontrol için is_connected ile birlikte kullanın**

```python
# Bağlantının tamamını kontrol et
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Hızlı kanal kontrolü
    server_ok = await sugar.ping()     # Gerçek sunucu testi

    return channel_ok and server_ok

# Kritik işlemlerden önce kullan
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**İpucu 2: Kademeli zaman aşımı kullanın**
```python
# Önce kısa, sonra daha uzun zaman aşımıyla ping at
async def smart_ping(sugar):
    # Kısa deneme (1 saniye)
    if await sugar.ping(timeout=1.0):
        return True

    # Daha uzun deneme (5 saniye)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**İpucu 3: Ping gecikmesini günlüğe kaydedin**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f} ms")
    else:
        print("Ping: zaman aşımı")

    return responsive
```

---

## 📚 Ayrıca Bakınız

- [is_connected](is_connected.md) - Kanal durumunu kontrol eder
- [quick_connect](quick_connect.md) - MT5 kümesine bağlanır
