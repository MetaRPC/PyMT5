# MT5 Kümesine Hızlı Bağlanma (`quick_connect`)

> **Sugar yöntemi:** MT5 sunucusuna küme adıyla bağlanmanın en kolay yoludur.

**API Bilgileri:**

* **Yöntem:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Döndürdüğü değer:** Yok (`None`; başarısız olursa istisna oluşturur)
* **Katman:** HIGH (MT5Sugar)

---

## Yöntem İmzası

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Girdi Parametreleri

| Parametre | Tür | Gerekli | Varsayılan | Açıklama |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Evet | - | MT5 kümesinin tanımlayıcısı (ör. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Hayır | `30` | Terminalin hazır olmasını beklemek için saniye cinsinden süre |
| `**kwargs` | - | Hayır | - | İleriye dönük uyumlu bağlantı seçenekleri için ayrılmıştır |

---

## Dönen Değer

| Tür | Açıklama |
|------|-------------|
| `None` | Başarılı olursa değer döndürmez, başarısız olursa istisna oluşturur |

**Oluşturabileceği istisnalar:**

- MT5Account içindeki kimlik bilgilerine erişilemiyorsa `RuntimeError`
- Kümeye bağlantı başarısız olursa `Exception`

---

## 🏛️ Temel Bilgiler

**Ne yapar:**

- Küme adını kullanarak MT5 sunucusuna bağlanır
- MT5Account içindeki kimlik bilgilerini kullanır
- Terminal bağlantısını doğrular
- Terminalin hazır olması için 30 saniyeye kadar bekler
- Oturum GUID değerini sunucudan günceller

**Temel davranışlar:**

- En basit bağlantı yöntemidir (yalnızca küme adı gerekir)
- Arka planda `connect_by_server_name` kullanır
- Terminal hazır olana veya zaman aşımına kadar bekler
- Yeniden bağlanmak veya hesap değiştirmek için uygundur

---

## ⚡ Arka Planda Nasıl Çalışır

```
MT5Sugar.quick_connect()
    ↓ kimlik bilgilerini doğrular
    ↓ çağırır
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf isteği
AccountHelperService.ConnectEx()
    ↓ MT5 Terminali
    ↓ terminalin hazır olmasını bekler (30 saniye zaman aşımı)
    ↓ oturum GUID değerini günceller
```

**Çağrı zinciri:**

1. Sugar, temel MT5Account nesnesine erişir
2. `user` ve `password` niteliklerinin mevcut olduğunu doğrular
3. `Account.connect_by_server_name()` yöntemini küme adıyla çağırır
4. Account, terminale ConnectEx gRPC isteği gönderir
5. Terminal kimlik bilgilerini doğrular ve bağlantıyı kurar
6. `terminal_is_alive` için 30 saniyelik zaman aşımıyla bekler
7. Oturum GUID değerini sunucu yanıtından günceller
8. Başarılı olursa döner, aksi hâlde istisna oluşturur

**İlgili dosyalar:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Ne Zaman Kullanılır

**`quick_connect()` yöntemini şu durumlarda kullanın:**

- MT5 sunucusuna ilk kez bağlanırken
- Bağlantı kesildikten sonra yeniden bağlanırken
- Demo ve canlı kümeler arasında geçiş yaparken
- Karmaşık ayarlar gerektirmeyen basit bir bağlantı kurarken

**Şu durumlarda kullanmayın:**

- Özel bağlantı parametrelerine ihtiyacınız varsa
- Küme adını bilmiyorsanız
- Bloklamayan bir bağlantı istiyorsanız

---

## 🔗 Örnekler

### Örnek 1: Temel Bağlantı

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Kimlik bilgileriyle hesap oluştur
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro demo kümesine bağlan
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Bağlantı başarıyla kuruldu")

    # Bağlantıyı kontrol et
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Bakiye: ${balance}")
```

### Örnek 2: Özel Zaman Aşımıyla Bağlanma

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Terminalin hazır olması için 60 saniyeye kadar bekle
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Bağlandı")
```

### Örnek 3: Başarısızlık Durumunda Otomatik Yeniden Bağlanma

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Bağlantı denemesi {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Bağlantı başarıyla kuruldu")
            break

        except Exception as e:
            print(f"{attempt}. deneme başarısız: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 saniye
                print(f"{wait_time} saniye sonra yeniden denenecek...")
                await asyncio.sleep(wait_time)
            else:
                print("Tüm bağlantı denemeleri başarısız oldu")
                raise

    # Bağlantıyı doğrula
    if await sugar.ping():
        print("Sunucu yanıt veriyor")
```

---

## Sık Yapılan Hatalar

**Hata 1: Yanlış küme adı**
```python
# HATA: Küme adı mevcut değil veya yazım hatası var
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Yanlış tire işareti
except Exception as e:
    print(e)  # Connection failed
```

**Çözüm:** Aracı kurumun verdiği küme adını aynen kullanın
```python
# Küme adını aracı kurumunuzun dokümantasyonundan alın
await sugar.quick_connect("FxPro-MT5 Demo")  # Doğru
```

**Hata 2: Kimlik bilgilerinin ayarlanmaması**
```python
# HATA: MT5Account kimlik bilgileri olmadan oluşturuldu
account = MT5Account(id_=uuid4())  # Kullanıcı adı/parola yok
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Çözüm:** Kimlik bilgileriyle her zaman `create()` kullanın
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Hata 3: Bağlantı hatasını ele almamak**

```python
# Hata işleme yok
await sugar.quick_connect("FxPro-MT5 Demo")
# Başarısız olursa program çöker
```

**Çözüm:** Çağrıyı try-except bloğuna alın
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Bağlandı")
except Exception as e:
    print(f"Bağlantı başarısız: {e}")
    # Hatayı uygun şekilde ele al
```

---

## İpuçları

**İpucu 1: Küme adını yapılandırma dosyasında saklayın**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**İpucu 2: Bağlandıktan sonra bağlantıyı doğrulayın**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Hem kanalı hem sunucuyu doğrula
assert sugar.is_connected(), "Kanal bağlı değil"
assert await sugar.ping(), "Sunucu yanıt vermiyor"

print("Bağlantı kuruldu ve doğrulandı")
```

**İpucu 3: Demo ve canlı hesap arasında geçiş yapın**
```python
# Demo hesabına bağlan
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO hesapta işlem yapılıyor")

# Daha sonra canlı hesaba geç (farklı hesap kullanılıyorsa)
# Not: Canlı hesap bilgileriyle yeni bir MT5Account oluşturulmalıdır
# quick_connect() mevcut kimlik bilgilerini kullanır
```

**İpucu 4: Otomatik temizlik için bağlam kullanın**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # İşlem yap
        balance = await sugar.get_balance()
        print(f"Bakiye: ${balance}")

    finally:
        # Gerekirse kaynakları temizle
        print("Oturum sona erdi")
```

---

## 📚 Ayrıca Bakınız

- [is_connected](is_connected.md) - Bağlantı durumunu kontrol eder
- [ping](ping.md) - Sunucunun yanıt verip vermediğini test eder
