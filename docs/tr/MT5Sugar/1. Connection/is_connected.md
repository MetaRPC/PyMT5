# Bağlantı Durumunu Kontrol Etme (`is_connected`)

> **Sugar yöntemi:** MT5 sunucusuyla gRPC bağlantısının etkin olup olmadığını kontrol eder.

**API Bilgileri:**

* **Yöntem:** `sugar.is_connected()`
* **Döndürdüğü değer:** Bağlantı varsa `True`, yoksa `False`
* **Katman:** HIGH (MT5Sugar)
* **Tür:** Senkron yöntem (`async/await` kullanmaz)

---

## Yöntem İmzası

```python
def is_connected(self) -> bool
```

---

## 🔽 Girdi Parametreleri

Yok

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `bool` | gRPC kanalı READY veya IDLE durumundaysa `True`, aksi hâlde `False` |

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- gRPC kanalının bağlantı durumunu kontrol eder
- READY veya IDLE durumlarında True döndürür
- Kanal kullanılamıyorsa veya hata durumundaysa False döndürür
- Bağlantı kurmayı denemez (bloklamayan kontrol)

**Temel davranışlar:**

- Senkron yöntemdir (`await` gerekmez)
- Her zaman güvenle çağrılabilir (istisnaları yakalar)
- Bağlantı durumunu değiştirmez
- Herhangi bir istisnada False döndürür

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.is_connected()
    ↓ erişir
MT5Service.get_account()
    ↓ kanal durumunu kontrol eder
grpc.Channel.get_state(try_to_connect=False)
    ↓ döndürür
ChannelConnectivity enum (READY/IDLE/...)
```

**Çağrı zinciri:**

1. Sugar, servisteki temel MT5Account nesnesine erişir
2. Hesapta channel niteliği olup olmadığını kontrol eder
3. `channel.get_state()` yöntemini `try_to_connect=False` ile çağırır
4. Durumu READY veya IDLE değerleriyle karşılaştırır
5. Bağlıysa True, değilse False döndürür
6. Tüm istisnaları yakalar ve False döndürür

**İlgili dosyalar:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Ne Zaman Kullanılır

**`is_connected()` yöntemini şu durumlarda kullanın:**

- İşlem yapmadan önce bağlantıyı kontrol ederken
- Bağlantı sağlığını izleme uygularken
- Kritik işlemlerden önce durumu doğrularken
- Bağlantı için yeniden deneme mantığı oluştururken

**Şu durumlarda kullanmayın:**

- Sunucuya ping atmak istiyorsanız (`ping()` kullanın)
- Sunucunun gerçekten yanıt verip vermediğini test etmek istiyorsanız
- Bağlantı kurmak istiyorsanız (`quick_connect()` kullanın)

---

## 🔗 Örnekler

### Örnek 1: Temel Bağlantı Kontrolü

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar örneği oluştur
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Bağlantıyı kontrol et (`await` gerekmez; yöntem senkrondur)
if sugar.is_connected():
    print("MT5 sunucusuna bağlandı")
else:
    print("Bağlı değil")

# Çıktı:
# Connected to MT5 server
```

### Örnek 2: Koşullu İşlemler

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Önce bağlantı kur
    await sugar.quick_connect("FxPro-MT5 Demo")

    # İşlemden önce bağlantıyı kontrol et
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Bakiye: ${balance}")
    else:
        print("Bakiye alınamıyor - bağlantı yok")
```

### Örnek 3: Bağlantı İzleme Döngüsü

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bağlantıyı her 10 saniyede bir kontrol et
    while True:
        if sugar.is_connected():
            print("Bağlantı sorunsuz")
        else:
            print("Bağlantı kesildi - yeniden bağlanılıyor...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Sık Yapılan Hatalar

**Hata 1: ping ile karıştırmak**
```python
# is_connected() yalnızca kanal durumunu kontrol eder, sunucu sağlığını değil
if sugar.is_connected():
    # Kanal açık olabilir, ancak sunucu yanıt vermeyebilir
    pass
```

**Çözüm:** Sunucu sağlığını gerçekten kontrol etmek için `ping()` kullanın
```python
# Kanal durumunu kontrol et
channel_ok = sugar.is_connected()

# Sunucunun yanıt verip vermediğini kontrol et
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Bağlantı kuruldu ve sunucu yanıt veriyor")
```

**Hata 2: `await` kullanmak (yöntem senkrondur)**
```python
# HATA: is_connected() asenkron DEĞİLDİR
connected = await sugar.is_connected()  # SyntaxError
```

**Çözüm:** `await` kullanmadan çağırın
```python
# Doğru: senkron çağrı
connected = sugar.is_connected()
```

**Hata 3: False değerini kalıcı bağlantı hatası sanmak**
```python
if not sugar.is_connected():
    print("Bağlantı kalıcı olarak kesildi")
    # Bu kesin olmayabilir; bağlantı kuruluyor olabilir
```

**Çözüm:** Yeniden deneme mantığıyla birlikte kullanın
```python
if not sugar.is_connected():
    print("Bağlı değil - bağlantı kurulmaya çalışılıyor")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## İpuçları

**İpucu 1: İşlem öncesi hızlı kontrol**
```python
# Kritik işlemlerden önce kontrol et
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# İşlemlere devam et
balance = await sugar.get_balance()
```

**İpucu 2: Hata ayıklama için assertion kullanın**
```python
# Testlerde bağlantıyı doğrula
assert sugar.is_connected(), "Testten önce bağlantı kurulmuş olmalı"

# Test işlemlerini çalıştır
await sugar.buy_market(volume=0.01)
```

**İpucu 3: Bağlantı durumu değişikliklerini günlüğe kaydedin**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Bağlantı yeniden kuruldu")
        else:
            print("Bağlantı kesildi")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Ayrıca Bakınız

- [ping](ping.md) - Sunucunun yanıt verip vermediğini test eder
- [quick_connect](quick_connect.md) - MT5 kümesine bağlanır
