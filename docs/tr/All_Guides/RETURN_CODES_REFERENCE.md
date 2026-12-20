# MT5 Dönüş Kodları (RetCodes) Referansı - Python

## 🛡️ RetCode nedir?

**RetCode** (Return Code), MT5 terminalinin bir işlem operasyonunu gerçekleştirdikten sonra döndürdüğü durum kodudur. Kod, işlemin başarılı olup olmadığını veya başarısızlık nedenini belirtir.

RetCode'lar **yalnızca alım satım yöntemlerinden** döner; çünkü yalnızca bu işlemler aracı kurum üzerinden yürütülür ve yetersiz teminat, geçersiz fiyat veya piyasanın kapalı olması gibi nedenlerle reddedilebilir.

### Hızlı örnek: RetCode'u doğru ele alma

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Emir gönder
result = await service.place_order(request)

# ✅ returned_code değerini HER ZAMAN açıkça kontrol edin
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ İşlem başarılı! Emir #{result.order}")
else:
    print(f"✗ İşlem başarısız: {get_retcode_message(result.returned_code)}")
    # Örnek: "Yetersiz bakiye" (10019) veya "Piyasa kapalı" (10018)
```

**Önemli nokta:** Exception oluşmaması API çağrısının çalıştığını gösterir; ancak **işlemin başarılı olup olmadığını anlamak için RetCode'u kontrol edin**.

---

## RetCode'un kaynağı

RetCode'lar, MetaQuotes'un resmî dokümantasyonunda tanımlanan **standart MQL5 kodlarıdır**:

**MQL5 Documentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Bu kodlar:

- **Tüm dillerde aynıdır** (C#, Python, Java, Node.js, Go, PHP)
- **MT5 terminaliyle tutarlıdır** - doğrudan işlem sunucusundan döndürülür
- **protobuf içinde tanımlıdır** - işlem sonucu yapılarında `uint32` türündeki `returned_code` alanı olarak döner
- **Python sabitleri olarak kullanılabilir** - `package/MetaRpcMT5/helpers/errors.py` içinde tanımlıdır

---

## 📥 API'de RetCode nerelerde kullanılır?

RetCode, pozisyonları veya emirleri değiştiren **tüm alım satım işlemlerinden** döner:

### 1. OrderSend (emir açma)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API kullanımı
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Emir açıldı: #{ticket}")
except ApiError as e:
    # RetCode içeren bir işlem hatası olup olmadığını kontrol et
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Açıklama: {e.mql_error_trade_description()}")

# Service API kullanımı (orta seviye)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Emir açıldı! Ticket: {result.order}")
else:
    print(f"[X] Emir başarısız oldu: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP değiştirme)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API kullanımı
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP başarıyla değiştirildi")
except ApiError as e:
    print(f"[X] Değişiklik başarısız oldu: {e.mql_error_trade_description()}")

# Service API kullanımı
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP başarıyla değiştirildi")
else:
    print(f"[X] Değişiklik başarısız oldu: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (pozisyon kapatma)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API kullanımı
try:
    await sugar.close_position(ticket)
    print("[OK] Pozisyon kapatıldı")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
    print("[WARN] Pozisyon zaten kapalı")
    else:
        print(f"[X] Kapatma başarısız oldu: {e}")

# Service API kullanımı
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Pozisyon kapatıldı")
```

---

## 👁️ RetCode neden yalnızca alım satım yöntemlerinden döner?

**Bilgi alma metotları** (fiyat, sembol veya bakiye bilgisi alma) şu nedenlerle **RetCode döndürmez**:

- Aracı kurum üzerinden geçmezler
- "Reddedilemezler"; ya veri vardır ya da bir gRPC hatası oluşur
- Terminaldeki yerel verilerle çalışırlar

**Alım satım yöntemleri** ise şu nedenlerle RetCode döndürür:

- Request, işlem sunucusu üzerinden aracı kuruma gönderilir
- Aracı kurum teminatı, sembol kurallarını, işlem saatlerini ve limitleri doğrular
- Aracı kurum request'i onlarca farklı nedenle reddedebilir
- Her nedenin kendine özgü bir kodu vardır

---

## Eksiksiz RetCode listesi

### Başarı kodları

| Kod | Python sabiti | Açıklama | Ne zaman döner |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Request başarıyla tamamlandı** | Piyasa emri açıldı/kapatıldı |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Kısmi gerçekleşme** | Hacmin yalnızca bir bölümü gerçekleşti |
| **10008** | `TRADE_RETCODE_PLACED` | **Bekleyen emir gönderildi** | Limit/Stop emri gönderildi |

### Requote kodları (yeniden deneme önerilir)

| Kod | Python sabiti | Açıklama | Eylem |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Fiyat değişti, request'i yeniden deneyin |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Fiyat değişti** | Requote benzeri; yeniden deneyin |

**Yardımcı fonksiyon:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Güncellenmiş fiyatla yeniden dene
    pass
```

### ⚠️ Request doğrulama hataları

| Kod | Python sabiti | Açıklama | Yaygın neden |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Geçersiz request** | Hatalı parametreler |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Geçersiz hacim** | Hacim < MinVolume veya > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Geçersiz fiyat** | Fiyat sembol kurallarına uymuyor |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Geçersiz stops** | SL/TP fiyata çok yakın (StopLevel'ı kontrol edin) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Geçersiz sona erme zamanı** | Sona erme zamanı hatalı |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Geçersiz emir gerçekleştirme türü** | Fill türüne izin verilmiyor |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Geçersiz emir türü** | Sembol için emir türü yasak |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Geçersiz kapatma hacmi** | Kapatılacak hacim, pozisyon hacmini aşıyor |

### 🚫 İşlem kısıtlamaları

| Kod | Python sabiti | Açıklama | Neden |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Alım satım devre dışı** | Bu sembolde alım satım yapılamıyor |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Piyasa kapalı** | İşlem saatleri dışında |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Sunucu otomatik alım satımı devre dışı bıraktı** | Sunucu otomatik alım satımı kapattı |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **İstemci otomatik alım satımı devre dışı bıraktı** | Terminal otomatik alım satımı kapattı |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Yalnızca gerçek hesaplarda kullanılabilir** | Bu işlem demo hesapta kullanılamaz |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Yalnızca long pozisyonlara izin verilir** | Short pozisyonlar yasak |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Yalnızca short pozisyonlara izin verilir** | Long pozisyonlar yasak |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Yalnızca pozisyon kapatmaya izin verilir** | Yeni pozisyon açmak yasak |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Pozisyon yalnızca FIFO kuralına göre kapatılabilir** | FIFO kuralı uygulanıyor |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Ters pozisyonlara izin verilmiyor** | Hedging devre dışı |

### 💰 Resource Limits

| Kod | Python sabiti | Açıklama | Çözüm |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Yetersiz bakiye** | Serbest teminatı kontrol edin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Bekleyen emir limiti** | Bazı bekleyen emirleri kapatın |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Hacim limiti** | Pozisyon hacmini azaltın |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Pozisyon limiti** | Bazı pozisyonları kapatın |

### 🔄 Teknik sorunlar (yeniden denenebilir)

| Kod | Python sabiti | Açıklama | Yeniden denenebilir |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **İşleme hatası** | Hayır |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Request zaman aşımına uğradı** | Evet |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Kotasyon yok** | Evet |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **İstek sıklığı limiti** | Evet (gecikmeyle) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Request işlenmek üzere kilitlendi** | Evet |
| **10029** | `TRADE_RETCODE_FROZEN` | **Emir veya pozisyon donduruldu** | Evet |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Bağlantı yok** | Evet |

**Yardımcı fonksiyon:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Exponential backoff ile yeniden denemek güvenlidir
    await asyncio.sleep(2)
    # İşlemi yeniden dene...
```

### State Management

| Kod | Python sabiti | Açıklama | Anlamı |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Emir durumu değişti** | Emir zaten değiştirildi/kapatıldı |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Değişiklik yok** | Yeni parametreler = mevcut parametreler |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Pozisyon kapalı** | Pozisyon mevcut değil |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Kapatma emri mevcut** | Pozisyon hacminden fazlası kapatılamaz |

### ❌ Reddedilme kodları

| Kod | Python sabiti | Açıklama | Neden |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request reddedildi** | Aracı kurum reddetti |
| **10007** | `TRADE_RETCODE_CANCEL` | **Request iptal edildi** | İşlem yapan kişi tarafından iptal edildi |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Bekleyen emrin etkinleştirilmesi reddedildi** | Etkinleştirme reddedildi ve emir iptal edildi |

---

## Merkezi Error Handler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5, RetCode'larla çalışmayı kolaylaştıran merkezi bir error-handling modülü sunar.**

Dönüş kodlarını elle kontrol edip hata mesajlarını kendiniz yazmak yerine `package/MetaRpcMT5/helpers/errors.py` içindeki hazır yardımcı fonksiyonları kullanabilirsiniz:

### Modülün içeriği

Modül şunları içerir:

- **Tüm RetCode sabitleri** (ör. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- Dönüş kodlarını kontrol etmek için **yardımcı fonksiyonlar** (`is_retcode_success`, `is_retcode_requote` vb.)

- Tüm RetCode'lar için **kolay anlaşılır hata mesajları**

- Yaygın senaryolar için **hazır error-handling mantığı**

### Neden kullanmalı?

✅ **Magic number kullanmayın** - `10009`, `10019` yerine adlandırılmış sabitleri kullanın

✅ **Otomatik hata açıklamaları** - Herhangi bir RetCode için anlaşılır mesaj alın

✅ **Akıllı kategorilendirme** - Requote ve yeniden denenebilir error'ları kolayca belirleyin

✅ **Tutarlı error handling** - Projenin tamamında aynı mantığı kullanın

### RetCode ne zaman açıkça kontrol edilmeli?

**KRİTİK:** Her işlem operasyonundan sonra `returned_code` değerini **mutlaka açıkça kontrol edin**:

```python
# ❌ YANLIŞ - Yalnızca exception yakalamak YETERLİ DEĞİL!
try:
    result = await service.place_order(request)
    print(f"Emir verildi: {result.order}")  # ← Bu, işlemin başarılı olduğu anlamına gelmez!
except ApiError as e:
    print(f"Hata: {e}")

# ✅ DOĞRU - returned_code değerini her zaman kontrol edin
try:
    result = await service.place_order(request)

    # RetCode mutlaka açıkça kontrol edilmeli
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Emir verildi: {result.order}")
    else:
        print(f"✗ Emir başarısız oldu: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API hatası: {e}")
```

**Neden?** Çünkü:

- Exception oluşmaması **API çağrısının başarılı olduğu** (bağlantının çalıştığı, terminalin yanıt verdiği) anlamına gelir

- Ancak bu, **işlemin başarılı olduğu** anlamına **GELMEZ** (aracı kurum işlemi reddetmiş olabilir)

- **Gerçek işlem sonucunu** öğrenmek için `returned_code` değerini kontrol etmeniz gerekir

---

## Python yardımcı fonksiyonları

`package/MetaRpcMT5/helpers/errors.py` modülü, RetCode'larla çalışmak için yardımcı fonksiyonları sunar:

### is_retcode_success()

RetCode'un işlemin başarıyla gerçekleştiğini gösterip göstermediğini kontrol eder.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Kullanım
if is_retcode_success(result.returned_code):
    print("İşlem başarılı!")

# Yalnızca retcode == 10009 (TRADE_RETCODE_DONE) olduğunda True döndürür
```

### is_retcode_requote()

RetCode'un fiyat değişikliğini (requote) gösterip göstermediğini kontrol eder; hemen yeniden denemek güvenlidir.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Kullanım
if is_retcode_requote(result.returned_code):
    print("Fiyat değişti, yeniden deneniyor...")
    # Güncellenmiş fiyatla yeniden dene

# 10004 veya 10020 için True döndürür
```

### is_retcode_retryable()

RetCode'un geçici bir hatayı gösterip göstermediğini kontrol eder; gecikmeyle yeniden denemek güvenlidir.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Kullanım
if is_retcode_retryable(result.returned_code):
    # Bu hatalar geçicidir; gecikmeyle yeniden deneyin
    await asyncio.sleep(2)
    # İşlemi yeniden dene

# Timeout, NoConnection, Frozen, Locked, TooManyRequests ve NoQuotes için True döndürür
```

### get_retcode_message()

Herhangi bir RetCode için kolay anlaşılır bir açıklama döndürür.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Kullanım
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Hata: {get_retcode_message(result.returned_code)}")

# Herhangi bir RetCode için anlaşılır bir açıklama döndürür
```

### check_retcode()

Biçimlendirilmiş bir mesajı ipuçlarıyla birlikte yazdırır ve başarılıysa `True` döndürür.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Kullanım
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Emir ticket numarası: {result.order}")

# Biçimlendirilmiş mesajı ve yaygın hatalar için yararlı ipuçlarını yazdırır
```

---

## Kullanım örnekleri

### Örnek 1: RetCode kontrolüyle temel emir gönderme

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # MT5Account nesnesini oluştur
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 sunucusuna bağlan
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # MT5Service ve MT5Sugar nesnelerini oluştur
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Piyasa BUY emri gönder
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # RetCode'u kontrol et
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Emir başarıyla açıldı!")
            print(f"   Ticket: #{result.order}")
            print(f"   Hacim: {result.volume:.2f} lot")
            print(f"   Fiyat: {result.price:.5f}")
        else:
            print(f"[X] Emir başarısız oldu!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Açıklama: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Örnek 2: Yaygın hataları ele alma (if/elif ifadesi)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Emir #{ticket} açıldı")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Yetersiz bakiye!")
        print("   Çözüm: Hacmi azaltın veya teminat ekleyin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Piyasa kapalı")
        print("   Çözüm: İşlem saatlerinde yeniden deneyin")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP piyasa fiyatına çok yakın")
        print("   Çözüm: Mesafeyi artırın (StopLevel değerini kontrol edin)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Geçersiz işlem hacmi")
        # Sembol limitlerini al
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   En düşük: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Fiyat değişti, yeniden deneniyor...")
        await asyncio.sleep(0.1)
        # Emri yeniden dene

    else:
        print(f"[X] Hata: {e.mql_error_trade_description()}")
```

### Örnek 3: Geçici hatalar için yeniden deneme mantığı

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Emri otomatik yeniden deneme mantığıyla gönder."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Başarılı
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - hemen yeniden dene
            if is_retcode_requote(retcode):
                print(f"{attempt}. denemede requote oluştu; yeniden deneniyor...")
                await asyncio.sleep(0.1)
                continue

            # Yeniden denenebilir hata - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"{attempt}. denemede geçici error oluştu; "
                      f"{wait_time} saniye bekleniyor...")
                await asyncio.sleep(wait_time)
                continue

            # Kalıcı hata - yeniden denemeyi durdur
            raise RuntimeError(
                f"Kalıcı error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Diğer hata (ağ vb.)
            raise

    raise RuntimeError(f"{max_retries} denemeden sonra işlem başarısız oldu")

# Kullanım
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Emir verildi: #{ticket}")
except Exception as e:
    print(f"Emir gönderilemedi: {e}")
```

### Örnek 4: check_retcode() kullanımı

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode biçimlendirilmiş mesajı yazdırır ve başarı durumunda True döndürür
if check_retcode(result.returned_code, "Order placement"):
    print(f"Emir ticket numarası: {result.order}")

# Başarılı olduğunda çıktı:
#   [OK] Order placement successful (RetCode: 10009)

# Başarısız olduğunda çıktı (ör. piyasa kapalı):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - Check trading hours
```

### Örnek 5: SL/TP değerlerini doğrulayarak değiştirme

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP başarıyla güncellendi")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Yeni SL/TP değerleri mevcut değerlerle aynı; işlem yapılmadı")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Pozisyon SL/TP nedeniyle veya elle zaten kapatılmış")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Geçersiz SL/TP mesafesi")
        # Sembolün stop level değerini al
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimum mesafe: {symbol_info.spread} puan")

    else:
        print(f"[X] Değişiklik başarısız oldu: {get_retcode_message(retcode)}")
```

---

## En iyi uygulamalar

### Yapılması gerekenler:

1. İşlem operasyonlarından sonra **returned_code değerini her zaman kontrol edin**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Başarılı
       pass
   ```

2. Daha sade kod için **yardımcı fonksiyonlarını kullanın**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Requote durumunda yeniden deneyin** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Güncellenmiş fiyatla yeniden dene
       pass
   ```

4. 10019 hatasını önlemek için **işlemden önce teminatı kontrol edin**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Yetersiz teminat!")
   ```

### ❌ Yapılmaması gerekenler:

1. **returned_code değerini göz ardı etmeyin** - yalnızca exception yakalamak YETERLİ DEĞİL!
   ```python
   # ❌ YANLIŞ - Tehlikeli! Başarılı görünebilir ama işlem başarısız olmuş olabilir!
   try:
       result = await service.place_order(request)
       print(f"Emir: {result.order}")  # ← HAYIR! İşlem başarısızsa değer 0 olabilir
       # RetCode kontrol edilmezse hata fark edilmeyebilir!
   except ApiError:
       pass

   # ✅ DOĞRU - returned_code değerini her zaman kontrol edin
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Artık işlemin başarılı olduğunu biliyoruz
           print(f"Emir: {result.order}")
       else:
           # İşlem başarısız - hatayı ele alın
           print(f"Başarısız: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/bağlantı hatasını ele alın
       print(f"API hatası: {e}")
   ```

2. **Magic number kullanmayın** - sabitleri tercih edin
   ```python
   # YANLIŞ:
   if retcode == 10009: ...

   # DOĞRU:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Kalıcı hataları yeniden denemeyin** (yetersiz teminat, piyasanın kapalı olması)
   ```python
   # Kontrol etmek için is_retcode_retryable() kullanın
   if is_retcode_retryable(retcode):
       # Yeniden denemek güvenli
       pass
   ```

4. **Exception oluşmamasını başarı olarak varsaymayın**
   ```python
   # Hem exception'ı HEM de RetCode'u kontrol edin
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"İşlem başarısız: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Hatayı ele alın
       pass
   ```

---

## ℹ️ Hızlı başvuru tablosu

| Kategori | RetCode'lar | Eylem |
|----------|----------|--------|
| **Başarı** | 10008, 10009, 10010 | Normal şekilde devam edin |
| **Requote** | 10004, 10020 | Hemen yeniden deneyin |
| **Geçici** | 10012, 10021, 10024, 10028, 10029, 10031 | Gecikmeyle yeniden deneyin |
| **Doğrulama** | 10013-10016, 10022, 10030, 10035, 10038 | Parametreleri düzeltin |
| **Kısıtlamalar** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | İşlem koşullarını kontrol edin |
| **Limitler** | 10019, 10033, 10034, 10040 | Hacmi/pozisyon sayısını azaltın |
| **Durum** | 10023, 10025, 10036, 10039 | Mevcut durumu kontrol edin |
| **Reddedilme** | 10006, 10007, 10041 | Request'i kontrol edin |
| **Teknik** | 10011 | Destek ekibiyle iletişime geçin |

---

## Sabitler referansı

Tüm RetCode sabitleri `package/MetaRpcMT5/helpers/errors.py` içinde tanımlanmıştır:

```python
# Başarı kodları
TRADE_RETCODE_SUCCESS = 0           # Başarı (genel kod; nadiren kullanılır, DONE tercih edilir)
TRADE_RETCODE_DONE = 10009          # Request başarıyla tamamlandı
TRADE_RETCODE_DONE_PARTIAL = 10010  # Request'in yalnızca bir bölümü tamamlandı
TRADE_RETCODE_PLACED = 10008        # Emir gönderildi (bekleyen emir etkinleştirildi)

# Requote kodları
TRADE_RETCODE_REQUOTE = 10004       # Requote (fiyat değişti; yeniden denemek gerekir)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Fiyat değişti (requote ile aynı)

# Request reddetme kodları
TRADE_RETCODE_REJECT = 10006        # Request sunucu tarafından reddedildi
TRADE_RETCODE_CANCEL = 10007        # Request yatırımcı tarafından iptal edildi
TRADE_RETCODE_INVALID_REQUEST = 10013       # Geçersiz request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Request içindeki hacim geçersiz
TRADE_RETCODE_INVALID_PRICE = 10015         # Request içindeki fiyat geçersiz
TRADE_RETCODE_INVALID_STOPS = 10016         # Stop seviyeleri geçersiz (SL/TP fiyata çok yakın)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Emir için son kullanma tarihi geçersiz
TRADE_RETCODE_INVALID_FILL = 10030          # Emir gerçekleştirme türü geçersiz
TRADE_RETCODE_INVALID_ORDER = 10035         # Emir türü hatalı veya yasak
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Kapatma hacmi geçersiz

# Geriye dönük uyumluluk alias'ı
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# İşlem kısıtlama kodları
TRADE_RETCODE_TRADE_DISABLED = 10017    # Alım satım devre dışı
TRADE_RETCODE_MARKET_CLOSED = 10018     # Piyasa kapalı
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Sunucu otomatik alım satımı devre dışı bıraktı
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # İstemci terminali otomatik alım satımı devre dışı bıraktı
TRADE_RETCODE_ONLY_REAL = 10032         # İşlem yalnızca gerçek hesaplarda yapılabilir
TRADE_RETCODE_LONG_ONLY = 10042         # Yalnızca long pozisyonlara izin verilir
TRADE_RETCODE_SHORT_ONLY = 10043        # Yalnızca short pozisyonlara izin verilir
TRADE_RETCODE_CLOSE_ONLY = 10044        # Yalnızca pozisyon kapatma işlemlerine izin verilir
TRADE_RETCODE_FIFO_CLOSE = 10045        # Pozisyon yalnızca FIFO kuralına göre kapatılabilir
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Ters pozisyonlara izin verilmez (hedging devre dışı)

# Kaynak limiti kodları
TRADE_RETCODE_NO_MONEY = 10019          # Yetersiz bakiye (teminat yetersiz)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Bekleyen emir sayısı limite ulaştı
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Emir ve pozisyonların toplam hacmi limite ulaştı
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Açık pozisyon sayısı limite ulaştı

# Teknik sorun kodları
TRADE_RETCODE_ERROR = 10011             # Request işlenirken hata oluştu
TRADE_RETCODE_TIMEOUT = 10012           # Request zaman aşımı nedeniyle iptal edildi
TRADE_RETCODE_NO_QUOTES = 10021         # Request'i işlemek için kotasyon yok
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Request'ler çok sık gönderiliyor
TRADE_RETCODE_LOCKED = 10028            # Request işlenmek üzere kilitlendi
TRADE_RETCODE_FROZEN = 10029            # Emir veya pozisyon donduruldu
TRADE_RETCODE_NO_CONNECTION = 10031     # İşlem sunucusuyla bağlantı yok

# Geriye dönük uyumluluk alias'ları
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# State Management kodları
TRADE_RETCODE_ORDER_CHANGED = 10023     # Request sırasında emir durumu değişti
TRADE_RETCODE_NO_CHANGES = 10025        # Request'te değişiklik yok
TRADE_RETCODE_POSITION_CLOSED = 10036   # Belirtilen ID'ye sahip pozisyon zaten kapalı
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Pozisyon için zaten bir kapatma emri mevcut
TRADE_RETCODE_REJECT_CANCEL = 10041     # Bekleyen emrin etkinleştirilmesi reddedildi ve emir iptal edildi
```


## Sonucu bilinmeyen işlem (transport hatası)

Bir işlem çağrısı — `order_send`, `order_modify`, `order_close` — **request terminale ulaşmış olsa bile** gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` veya `INTERNAL` gibi bir **transport** hatasıyla başarısız olabilir. Çağrıyı yeniden göndermek **mükerrer** bir işleme yol açabileceğinden SDK otomatik olarak yeniden denemez; bunun yerine `TradeOutcomeUnknownError` yükseltir. İşlem yapmayan (salt okunur) çağrılar ise otomatik olarak yeniden denenir.

`TradeOutcomeUnknownError`, hem `ApiError`'dır (`error_code` değeri `"TRADE_OUTCOME_UNKNOWN"`) hem de `details()` / `code()` alanlarında ilk transport durumunu taşıyan `grpc.aio.AioRpcError`'dır. Bu nedenle hem `except ApiError` hem de `except grpc.RpcError` ile yakalanabilir. `operation` attribute'u başarısız olan çağrının adını belirtir.

**Kontrol etmeden yeniden göndermeyin.** Emir gerçekleşmiş de olabilir, gerçekleşmemiş de. Önce gerçek durumu (`order_history`, `opened_orders`) kontrol edin; yalnızca işlemin gerçekleşmediğini doğrularsanız yeniden gönderin.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Request terminale ulaşmış olabileceği hâlde transport hatası oluştu - yeniden GÖNDERMEYİN.
    # Yeniden denemeden önce order_history / opened_orders ile durumu doğrulayın.
    print(f"Sonucu bilinmeyen işlem: {e.operation}: {e.code()} {e.details()}")
```
