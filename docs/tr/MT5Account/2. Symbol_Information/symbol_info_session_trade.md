# sembolün işlem seans saatlerini alma

> **İstek:** sembolün işlem seansının başlangıç ve bitiş saatlerini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_session_trade(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoSessionTrade` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Belirli bir gündeki veya haftanın ilgili günündeki işlem seansının başlangıç ve bitiş saatlerini alır.
* **Neden gerekli?** Sembolde hangi saatlerde işlem yapabileceğinizi ve işlem saatleriyle kotasyon saatleri arasındaki farkı gösterir.
* **Ne zaman kullanılmalı?** İşleme izin verilen saatleri kontrol etmek, emir gönderme zamanını doğrulamak ve otomatik işlem takvimi oluşturmak için kullanın.

---

## 🎯 Amaç

İşlem seansı takvimini sorgulamak için kullanın:

* Symbolün her güne ait işlem seansı saatlerini alın
* Emir gönderilmesine izin verilen saatleri kontrol edin
* İşlem saatleriyle kotasyon saatlerini karşılaştırıp doğrulayın
* Otomatik alım satım zamanlarını planlayın
* Seans aralarını göz önünde bulundurun
* Piyasa saatleriyle eşgüdüm sağlayın

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_session_trade - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**İstek mesajı:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**Dönüş değeri:** Metot, `from` ve `to` Timestamp alanlarını içeren bir `SymbolInfoSessionTradeData` nesnesi döndürür.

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

# Pazartesi gününün işlem seansını alın
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"İşlem saatleri: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Zaman damgası biçimi:** `from` ve `to` alanları, `seconds` ve `nanos` özelliklerine sahip `google.protobuf.Timestamp` nesneleridir.
* **Saat bilgisinin anlamı:** Saatler, belirtilen günün gece yarısından (00:00) itibaren geçen saniye sayısını gösterir.
* **Seans index:** Çoğu sembolün bir ana seansı vardır (indeks 0). Bazı sembollerde birden fazla seans bulunabilir (öğle araları vb.).
* **Birden fazla seans:** Symbolün bir günde birden fazla işlem seansı varsa farklı session_index değerleri (0, 1, 2...) kullanın.
* **Saat dilimi:** Saatler UTC değil, broker sunucusunun saat dilimindedir.
* **Seans yok:** Seans yoksa metot bir error döndürebilir veya zaman damgalarını sıfır olarak verebilir.
* **İşlem ve kotasyon seansları:** Emir verilebilen işlem seansları, fiyatların güncellendiği kotasyon seanslarından farklı olabilir. Piyasa takvimini bütünüyle anlamak için her iki metodu da kullanın.

---

## 🔗 Kullanım örnekleri

### 1) Pazartesi gününün işlem seansını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pazartesi gününün işlem seansını alın
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Pazartesi işlem seansı:")
print(f"  Başlangıç: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Bitiş: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Haftalık işlem seanslarının tümünü alma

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

print("EURUSD işlem seansları:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) İşlem ve kotasyon seanslarını karşılaştırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# İşlem seansını alın
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Kotasyon seansını alın
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD Pazartesi Sessions:")
print(f"  İşlem: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Kotasyon: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  İşlem ve kotasyon seansları farklı!")
```

### 4) Şu anda işlem yapmaya izin olup olmadığını kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Şu anda alım satıma izin verilip verilmediğini kontrol eder"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 in datetime, Monday=1 in enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Gece yarısından itibaren geçen saniye cinsinden güncel zaman
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # İşlem seansı içinde olup olmadığını kontrol edin
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Kullanım
if await is_trading_allowed(account, "EURUSD"):
    print("Alım satıma İZİN VERİLİYOR")
else:
    print("Alım satım KAPALI")
```

### 5) Bir günün tüm seanslarını alma (birden fazla seans)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Belirli bir günde sembolün tüm işlem seanslarını alır"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Bulunan işlem seansı sayısı: {len(sessions)}")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Seans {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Timeout ile seansı alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Seans başarıyla alındı")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

---

## 📚 Ayrıca bakınız

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Kotasyon seansı saatlerini alma
* [symbol_info_integer](./symbol_info_integer.md) - Symbolün diğer integer türü özelliklerini alma
* [symbol_info_double](./symbol_info_double.md) - Symbolün double türü özelliklerini alma
