# sembolün güncel tick verisini alma

> **İstek:** bir sembolün güncel tick verilerini (bid, ask, last, volume, time) alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoTick` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Bir sembolün bid/ask fiyatlarını, hacmini ve zaman damgalarını içeren en güncel tick verisini alır.
* **Neden gerekli?** Kotasyonlar, spread hesabı ve işlem öncesi verinin güncelliğini kontrol etmek için gerçek zamanlı fiyat verisi sağlar.
* **Ne zaman kullanılmalı?** Kullanılacak metot tek seferlik tick sorguları için kullanın. Sürekli güncellemeler için streaming metodu `on_symbol_tick()`.

---

## 🎯 Amaç

Güncel piyasa verilerini almak için kullanın:

* Arayüzde canlı bid/ask fiyatlarını görüntüleyin
* Güncel spread değerini hesaplayın
* Kotasyonun güncelliğini kontrol edin (tick verisinin yaşı)
* Son işlem fiyatını ve hacimleri alın
* Emir göndermeden önce piyasa verilerini doğrulayın
* Gecikmeyi izlemek için tick timestamp değerlerini takip edin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_tick - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**İstek mesajı:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Girdi

| Parametre   | Tür                    | Açıklama          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (zorunlu)        | sembol adı          |
| `deadline`    | `datetime` (isteğe bağlı)             | gRPC çağrısı için deadline (UTC tarih ve saati) |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event |

---

## ⬆️ Çıktı

| Alan         | Tür     | Python türü | Açıklama                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Broker sunucusunun saat diliminde Unix timestamp olarak tick zamanı (saniye)           |
| `time_utc`    | `int64`  | `int`       | `time` expressed in UTC (same instant)    |
| `bid`         | `double` | `float`     | Güncel en iyi bid fiyatı                           |
| `ask`         | `double` | `float`     | Güncel en iyi ask fiyatı                           |
| `last`        | `double` | `float`     | Son işlem fiyatı (if applicable)                  |
| `volume`      | `uint64` | `int`       | Tick hacmi (tick sayısı)                    |
| `time_msc`    | `int64`  | `int`       | Broker sunucusunun saat diliminde tick zamanı (milisaniye)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` expressed in UTC (same instant)|
| `flags`       | `uint32` | `int`       | Tick flag bitmask’i (MT5 tick flag’leri)              |
| `volume_real` | `double` | `float`     | Gerçek hacim (broker sağladıysa)              |

**Dönüş değeri:** Metot, tüm tick verisi alanlarını içeren bir `MrpcMqlTick` nesnesi döndürür.

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` kullanılarak otomatik yeniden bağlanma sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Sembol senkronizasyonu:** Geçerli veri almak için sembol seçilmiş ve senkronize edilmiş olmalıdır. Bid/Ask değerleri sıfırsa önce `symbol_select()` ve `symbol_is_synchronized()` çağrılarını yapın.
* **Zaman alanları:** `time` (saniye) and `time_msc` (milisaniye) broker sunucusunun saat diliminde Unix timestamp değerleridir. Şunları kullanın: `time_utc` / `time_msc_utc` for the same instants in UTC.
* **Spread hesaplaması:** Spread = `ask - bid`. Orta fiyat = `(ask + bid) / 2`.
* **Hacim alanları:** `volume` tick sayısıdır (uint64), `volume_real` gerçekleşen işlem hacmidir (double).
* **Flags alanı:** Tick özelliklerindeki değişiklikleri belirten bitmask (bid, ask, last veya hacim değişimi).
* **Güncellik kontrolü:** Verinin güncel olup olmadığını belirlemek için `time` değerini geçerli timestamp ile karşılaştırın.
* **Sıfır değerler:** Tick verileri sıfırsa sembol eşitlenmemiş veya seçilmemiş olabilir.

---

## 🔗 Kullanım örnekleri

### 1) Güncel bid/ask ve spread değerlerini alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Güncel tick verisini alın
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Sembol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Orta fiyat: {(tick.bid + tick.ask) / 2}")
```

### 2) Tick verisinin güncelliğini kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick verisini alın ve ne kadar eski olduğunu kontrol edin
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick verisinin yaşı: {age_seconds} saniye")

    if age_seconds > 5:
        print("Uyarı: Tick verisi güncel olmayabilir!")
    else:
        print("Tick verisi güncel")
else:
    print("Tick zamanı mevcut değil")
```

### 3) Tick verisini almadan önce sembolü senkronize etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Symbolün senkronize olup olmadığını kontrol edin
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} senkronize değil, seçiliyor...")

    # Symbolü seçin
    await account.symbol_select(symbol, True)

    # Senkronizasyonu bekleyin
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronized: {sync_status.is_synchronized}")

# Şimdi tick verisini alın
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Hacim bilgilerini görüntüleme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hacim verileriyle birlikte tick değerini alın
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Hacim bilgileri:")
print(f"  Tick hacmi (adet): {tick.volume}")
print(f"  Gerçek hacim: {tick.volume_real}")
print(f"  Son işlem fiyatı: {tick.last}")
```

### 5) Timestamp değerlerini okunabilir biçime dönüştürme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick verisini alın
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Timestamp değerlerini dönüştürün
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick zamanı: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick zamanı (ms): {time_msc_dt.isoformat()}")
    print(f"Milisaniye hassasiyeti: {tick.time_msc_utc % 1000}ms")
```

### 6) Timeout ile tick verisini alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# İptal event’i oluşturun
cancel_event = asyncio.Event()

# Deadline belirleyin
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick alındı: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

### 7) Alım satım öncesinde tick verisini doğrulama

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Tick verilerinin güncel ve alım satım için valid olduğunu doğrular"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Bid/ask değerlerinin sıfır olmadığını kontrol edin
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Geçersiz fiyatlar: bid={tick.bid}, ask={tick.ask}")
            return False

        # Spread değerinin makul olup olmadığını kontrol edin (sıfır olmamalı ve çok yüksek olmamalı)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Geçersiz spread: {spread}")
            return False

        # Check tick freshness (less than 10 saniye old)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} saniye")
                return False

        print(f"Tick doğrulaması başarılı")
        return True

    except Exception as e:
        print(f"Doğrulama hatası: {e}")
        return False

# Kullanım
if await validate_tick(account, "EURUSD"):
    print("Emir vermeye hazır")
else:
    print("Tick validation başarısız, cannot trade")
```

---

## 📚 Ayrıca bakınız

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Check symbol senkronizasyonu status
* [symbol_select](./symbol_select.md) - Market Watch’ta sembolü seçin/seçimini kaldırın
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Gerçek zamanlı tick güncellemelerine abone olma
* [symbol_info_double](./symbol_info_double.md) - Symbolün double türü özelliklerini alma
