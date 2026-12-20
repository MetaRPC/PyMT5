# sembolün integer türü özelliğini alma

> **İstek:** bir sembolün integer türündeki özellik değerini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoInteger` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Bir sembolün tek bir integer türü özellik değerini alır (DIGITS, SPREAD, TRADE_MODE vb.).
* **Neden gerekli?** Tüm symbol verilerini almadan belirli integer türü özellikleri almanızı sağlar.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `symbol_params_many()` kullanın. Tek bir özelliği sorgulamak için bu metodu tercih edin.

---

## 🎯 Amaç

Belirli integer türü sembol özelliklerini sorgulamak için kullanın:

* Symbolün ondalık basamak sayısını alın
* Güncel spread değerini puan cinsinden kontrol edin
* İşlem ve yürütme modlarını sorgulayın
* Başlangıç ve sona erme zamanlarının timestamp değerlerini alın
* Hacim parametrelerini kontrol edin
* Stop ve freeze seviyelerini alın
* Swap yenileme ayarlarını sorgulayın
* Emir ve doldurma modlarını izleyin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_integer - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**İstek mesajı:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Girdi

| Parametre   | Tür                              | Açıklama                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (zorunlu)                  | sembol adı                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Alınacak özellik (DIGITS, SPREAD vb.) |
| `deadline`    | `datetime` (isteğe bağlı)             | gRPC çağrısı için deadline (UTC tarih ve saati) |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event |

---

## ⬆️ Çıktı

| Alan   | Tür    | Python türü | Açıklama                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Özelliğin integer değeri  |

**Dönüş değeri:** Metot, istenen özelliği içeren `value` alanına sahip bir `SymbolInfoIntegerData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

 > **Not:** Python kodunda enum için market_info modülündeki tam yolu kullanın.

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto` dosyasında tanımlanmıştır.

### Sembol durumu ve görünümü

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | sembolün var olduğunu belirten işaret |
| `SYMBOL_SELECT` | 7 | Market Watch’ta seçili symbol |
| `SYMBOL_VISIBLE` | 8 | Market Watch’ta görünür symbol |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Abonelik gecikmesi |
| `SYMBOL_CUSTOM` | 3 | Özel symbol işareti |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Arka plan rengi |
| `SYMBOL_CHART_MODE` | 5 | Grafik modu |

### Sınıflandırma

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektör |
| `SYMBOL_INDUSTRY` | 2 | Endüstri |

### Zaman ve hassasiyet

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Son kotasyonun zamanı |
| `SYMBOL_TIME_MSC` | 16 | Son kotasyonun zamanı in milliseconds |
| `SYMBOL_DIGITS` | 17 | Ondalık basamak sayısı |
| `SYMBOL_START_TIME` | 23 | sembolün başlangıç zamanı |
| `SYMBOL_EXPIRATION_TIME` | 24 | sembolün sona erme zamanı |

### Spread ve hacim

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Point cinsinden spread değeri |
| `SYMBOL_SPREAD_FLOAT` | 18 | Değişken spread işareti |
| `SYMBOL_VOLUME` | 12 | Son işlemin hacmi |
| `SYMBOL_VOLUMEHIGH` | 13 | Günlük en yüksek hacim |
| `SYMBOL_VOLUMELOW` | 14 | Günlük en düşük hacim |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM’da gösterilen en yüksek istek sayısı |

### Seans verileri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Güncel seanstaki işlem sayısı |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Alış emri sayısı |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Satış emri sayısı |

### Alım satım özellikleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Sözleşme fiyatı hesaplama modu |
| `SYMBOL_TRADE_MODE` | 22 | Symbol için izin verilen işlem modu |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Stoplar için asgari mesafe |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | İşlemlerin dondurulacağı mesafe |
| `SYMBOL_TRADE_EXEMODE` | 27 | İşlem yürütme modu |

### Emir ve sona erme modları

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | İzin verilen sona erme modlarının flag’leri |
| `SYMBOL_FILLING_MODE` | 32 | İzin verilen doldurma modlarının flag’leri |
| `SYMBOL_ORDER_MODE` | 33 | İzin verilen emir türlerinin flag’leri |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Expiration / pending orders GTC modu |

### Swap ve teminat

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Swap hesaplama modeli |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Üç günlük swapın uygulanacağı haftanın günü |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Hedge teminatını büyük leg üzerinden hesaplama |

### Opsiyonlar

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Opsiyon türü |
| `SYMBOL_OPTION_RIGHT` | 36 | Opsiyon hakkı (Call/Put) |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Symbolün basamak sayısını alın
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Basamak sayısı: {digits_data.value}")

# Spread değerini kontrol edin
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} puan")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı otomatik yeniden bağlanma koruması `execute_with_reconnect` kullanılarak sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Değere erişim:** Döndürülen `SymbolInfoIntegerData` nesnesinin integer değeri içeren bir `.value` alanı vardır.
* **İşlem modus:** Mod özellikleri integer flag değerleri döndürür; flag anlamları için MT5 dokümantasyonuna bakın.
* **Zaman damgaları:** TIME ve TIME_MSC özellikleri Unix zaman damgası döndürür (saniye veya milisaniye).
* **Spread birimi:** SYMBOL_SPREAD, spread değerini pip değil puan cinsinden döndürür.
* **Boolean bayrakları:** SYMBOL_EXIST, SYMBOL_SELECT ve SYMBOL_VISIBLE gibi özellikler 0 veya 1 döndürür.

---

## 🔗 Kullanım örnekleri

### 1) Sembolün basamak sayısını ve spread değerini alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Basamak sayısını alın (ondalık basamaklar)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Basamak sayısı: {result.value}")  # Çıktı: Basamak sayısı: 5

# Spread değerini puan cinsinden alın
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} puan")  # Çıktı: Spread: 10 puan
```

### 2) Symbolün Market Watch’ta seçili olup olmadığını kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol Market Watch’ta")
else:
    print("Symbol Market Watch’ta DEĞİL")
```

### 3) İşlem modunu alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# İşlem modu adlarıyla eşleştirin
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"İşlem modu: {mode_name} (değer: {result.value})")
```

### 4) Son kotasyonun timestamp değerini alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Timestamp değerini saniye olarak alın
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime türüne dönüştürün
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Son kotasyon zamanı: {quote_time}")

# Ya da timestamp değerini milisaniye olarak alın
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Son kotasyon zamanı (ms hassasiyetinde): {quote_time_msc}")
```

### 5) Emir göndermeden önce stop seviyesini kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Asgari stop seviyesi: {stops_level} puan")
print(f"SL/TP en az {stops_level} puan uzakta olmalıdır")
```

### 6) Freeze seviyesini alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze seviyesi: {freeze_level} puan")
    print(f"Fiyat şu mesafe içindeyken emirler değiştirilemez: {freeze_level} puan")
else:
    print("Freeze seviyesi ayarlanmamış")
```

### 7) İzin verilen emir türlerini kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE bir bit alanıdır
order_flags = result.value

# Belirli emir türlerini kontrol edin (örnek flag değerleri)
if order_flags & 1:
    print("MARKET emirlerine izin veriliyor")
if order_flags & 2:
    print("LIMIT emirlerine izin veriliyor")
if order_flags & 4:
    print("STOP emirlerine izin veriliyor")
if order_flags & 8:
    print("Stop LIMIT emirlerine izin veriliyor")
```

---

## 📚 Ayrıca bakınız

* [symbol_info_double](./symbol_info_double.md) - Double türü özellikleri alma
* [symbol_info_string](./symbol_info_string.md) - String türü özellikleri alma
* [symbol_params_many](./symbol_params_many.md) - Tüm sembol parametresilerini tek seferde alma
