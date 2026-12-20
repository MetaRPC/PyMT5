# sembolün fiyat kotasyonu seans saatlerini alma

> **İstek:** sembolün kotasyon seansının başlangıç ve bitiş saatlerini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_session_quote(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoSessionQuote` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Belirli bir gündeki veya haftanın ilgili günündeki kotasyon seansının başlangıç ve bitiş saatlerini alır.
* **Neden gerekli?** Sembol için hangi saatlerde fiyat kotasyonu alabileceğinizi ve piyasanın ne zaman açık olduğunu öğrenin.
* **Ne zaman kullanılmalı?** Symbolün kotasyon uygunluğunu kontrol etmek, otomatik işlem takvimleri oluşturmak ve piyasa açılış saatlerini doğrulamak için kullanın.

---

## 🎯 Amaç

Kotasyon seansı takvimini sorgulamak için kullanın:

* Symbolün her güne ait kotasyon seansı saatlerini alın
* Fiyat güncellemelerinin hangi saatlerde yapıldığını kontrol edin
* Piyasanın açılış ve kapanış saatlerini doğrulayın
* Kotasyon izleme zamanlarını planlayın
* Seans aralarını göz önünde bulundurun
* İşlem seanslarıyla eşgüdüm sağlayın

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_session_quote - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**İstek mesajı:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Girdi

| Parametre       | Tür                      | Açıklama                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (zorunlu)          | sembol adı                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Haftanın günü (SUNDAY, MONDAY vb.) |
| `session_index` | `int` (zorunlu)          | Seans indeksi (ana seans için genellikle 0) |
| `deadline`    | `datetime` (isteğe bağlı)     | gRPC çağrısı için deadline (UTC tarih ve saati) |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event |

---

## ⬆️ Çıktı

| Alan   | Tür        | Python türü | Açıklama           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Seans başlangıç zamanı (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Seans bitiş zamanı (google.protobuf.Timestamp)   |

**Dönüş değeri:** Metot, `from` ve `to` Timestamp alanlarını içeren bir `SymbolInfoSessionQuoteData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

 > **Not:** Python kodunda sabitleri doğrudan `market_info` modülünden kullanın.

### `DayOfWeek`

`mt5-term-api-market-info.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SUNDAY` | 0 | Pazar |
| `MONDAY` | 1 | Pazartesi |
| `TUESDAY` | 2 | Salı |
| `WEDNESDAY` | 3 | Çarşamba |
| `THURSDAY` | 4 | Perşembe |
| `FRIDAY` | 5 | Cuma |
| `SATURDAY` | 6 | Cumartesi |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pazartesi kotasyon seansını alın
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Başlangıç: {getattr(session, 'from').seconds}s, Bitiş: {session.to.seconds}s")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı otomatik yeniden bağlanma koruması `execute_with_reconnect` kullanılarak sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Zaman damgası biçimi:** `from` ve `to` alanları, `seconds` ve `nanos` özelliklerine sahip `google.protobuf.Timestamp` nesneleridir.
* **Saat bilgisinin anlamı:** Saatler, belirtilen günün gece yarısından (00:00) itibaren geçen saniye sayısını gösterir.
* **Seans index:** Çoğu sembolün bir ana seansı vardır (indeks 0). Bazı sembollerde birden fazla seans bulunabilir (öğle araları vb.).
* **Birden fazla seans:** Symbolün bir günde birden fazla kotasyon seansı varsa farklı session_index değerleri (0, 1, 2...) kullanın.
* **Saat dilimi:** Saatler UTC değil, broker sunucusunun saat dilimindedir.
* **Seans yok:** Seans yoksa metot bir error döndürebilir veya zaman damgalarını sıfır olarak verebilir.

---

## 🔗 Kullanım örnekleri

### 1) Pazartesi gününün kotasyon seansını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pazartesi kotasyon seansını alın
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Pazartesi kotasyon seansı:")
print(f"  Başlangıç: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Bitiş: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Haftalık kotasyon seanslarının tümünü alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD kotasyon seansları:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Seans yok")
```

### 3) Timestamp değerini okunabilir saate dönüştürme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp değerini datetime.time türüne dönüştürür"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Seansı alın
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# time nesnelerine dönüştürün
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Kotasyon seansı: {from_time} - {to_time}")
# Çıktı: Kotasyon seansı: 00:00:00 - 23:59:59
```

### 4) Belirli bir günde sembolün kotasyon seansı olup olmadığını kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Belirtilen günde sembolün kotasyon seansı olup olmadığını kontrol eder"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Seans saatlerinin valid olup olmadığını (sıfır olmadığını) kontrol edin
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Kullanım
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD has quotes on Cumartesi")
else:
    print("EURUSD has NO quotes on Cumartesi")
```

### 5) Timeout ile seansı alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Seans başarıyla alındı")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

### 6) Birden fazla seans olup olmadığını kontrol etme (öğle araları)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Belirli bir günde sembolün tüm kotasyon seanslarını alır"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Seansın valid olup olmadığını kontrol edin
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Kullanım
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Bulunan: {len(sessions)} quote seans:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Seans {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Ayrıca bakınız

* [symbol_info_session_trade](./symbol_info_session_trade.md) - İşlem seansı saatlerini alma
* [symbol_info_integer](./symbol_info_integer.md) - Symbolün diğer integer türü özelliklerini alma
* [symbol_info_double](./symbol_info_double.md) - Symbolün double türü özelliklerini alma
