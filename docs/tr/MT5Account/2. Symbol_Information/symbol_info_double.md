# sembolün double türü özelliğini alma

> **İstek:** bir sembolün double türündeki özellik değerini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoDouble` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Bir sembolün tek bir double türü özellik değerini alır (BID, ASK, VOLUME vb.).
* **Neden gerekli?** Tüm symbol verilerini almadan belirli sayısal özellikleri almanızı sağlar.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `symbol_params_many()` kullanın. Tek bir özelliği sorgulamak için bu metodu tercih edin.

---

## 🎯 Amaç

Belirli double türü sembol özelliklerini sorgulamak için kullanın:

* Güncel BID/ASK fiyatlarını alın
* İşlem hacimlerini kontrol edin
* Teminat gereksinimlerini alın
* Swap oranlarını alın
* Tick değerlerini ve sözleşme büyüklüklerini sorgulayın
* Seans fiyatlarını ve limitlerini izleyin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_double - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**İstek mesajı:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Girdi

| Parametre   | Tür                            | Açıklama                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (zorunlu)                | sembol adı                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Alınacak özellik (BID, ASK vb.) |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

---

## ⬆️ Çıktı - `SymbolInfoDoubleData`

| Alan   | Tür     | Python türü | Açıklama                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | İstenen özelliğin değeri  |

**Dönüş değeri:** Metot bir `SymbolInfoDoubleData` nesnesi döndürür. Sayısal değere `.value` özelliği üzerinden erişin.

## 🧱 İlgili enum değerleri (proto tanımından)

 > **Not:** Python kodunda enum için market_info modülündeki tam yolu kullanın.

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto` dosyasında tanımlanmıştır.

### Fiyat özellikleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Güncel Bid fiyatı |
| `SYMBOL_BIDHIGH` | 1 | Gün içindeki en yüksek Bid fiyatı |
| `SYMBOL_BIDLOW` | 2 | Gün içindeki en düşük Bid fiyatı |
| `SYMBOL_ASK` | 3 | Güncel Ask fiyatı |
| `SYMBOL_ASKHIGH` | 4 | Gün içindeki en yüksek Ask fiyatı |
| `SYMBOL_ASKLOW` | 5 | Gün içindeki en düşük Ask fiyatı |
| `SYMBOL_LAST` | 6 | Son işlem fiyatı |
| `SYMBOL_LASTHIGH` | 7 | Gün içindeki en yüksek son fiyat |
| `SYMBOL_LASTLOW` | 8 | Gün içindeki en düşük son fiyat |

### Hacim özellikleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Gün içindeki gerçek hacim |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Gün içindeki en yüksek gerçek hacim |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Gün içindeki en düşük gerçek hacim |
| `SYMBOL_VOLUME_MIN` | 22 | İşlem için en düşük hacim |
| `SYMBOL_VOLUME_MAX` | 23 | İşlem için en yüksek hacim |
| `SYMBOL_VOLUME_STEP` | 24 | Asgari hacim artış adımı |
| `SYMBOL_VOLUME_LIMIT` | 25 | İzin verilen toplam hacim üst sınırı |

### Alım satım özellikleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | symbol puan değeri |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Pozisyon için hesaplanan tick değeri |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Kâr için hesaplanan tick değeri |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Zarar için hesaplanan tick değeri |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Asgari fiyat değişimi |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | İşlem sözleşmesi büyüklüğü |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Tahakkuk etmiş faiz |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nominal değer |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likidite oranı |

### Swap oranları

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Long swap değeri |
| `SYMBOL_SWAP_SHORT` | 27 | Short swap değeri |
| `SYMBOL_SWAP_SUNDAY` | 28 | Pazar günü swap değeri |
| `SYMBOL_SWAP_MONDAY` | 29 | Pazartesi swap değeri |
| `SYMBOL_SWAP_TUESDAY` | 30 | Salı günü swap değeri |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Çarşamba günü swap değeri |
| `SYMBOL_SWAP_THURSDAY` | 32 | Perşembe günü swap değeri |
| `SYMBOL_SWAP_FRIDAY` | 33 | Cuma günü swap değeri |
| `SYMBOL_SWAP_SATURDAY` | 34 | Cumartesi günü swap değeri |

### Teminat gereksinimleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Başlangıç teminatı |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Sürdürme teminatı |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedge pozisyonu teminatı |

### Seans özellikleri

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Güncel seansın toplam hacmi |
| `SYMBOL_SESSION_TURNOVER` | 38 | Güncel seansın toplam işlem hacmi |
| `SYMBOL_SESSION_INTEREST` | 39 | Toplam açık pozisyon miktarı |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Alış emirlerinin güncel hacmi |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Satış emirlerinin güncel hacmi |
| `SYMBOL_SESSION_OPEN` | 42 | Güncel seansın açılış fiyatı |
| `SYMBOL_SESSION_CLOSE` | 43 | Güncel seansın kapanış fiyatı |
| `SYMBOL_SESSION_AW` | 44 | Ağırlıklı ortalama fiyat |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Güncel seansın uzlaşma fiyatı |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Güncel seansın en düşük fiyatı |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Güncel seansın en yüksek fiyatı |

### Fiyat analizi ve opsiyonlar

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Opsiyon kullanım fiyatı |
| `SYMBOL_PRICE_CHANGE` | 49 | Fiyat değişimi (%) |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Fiyat volatilitesi (%) |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teorik opsiyon fiyatı |
| `SYMBOL_PRICE_DELTA` | 52 | Opsiyon/varant delta değeri |
| `SYMBOL_PRICE_THETA` | 53 | Opsiyon/varant theta değeri |
| `SYMBOL_PRICE_GAMMA` | 54 | Opsiyon/varant gamma değeri |
| `SYMBOL_PRICE_VEGA` | 55 | Opsiyon/varant vega değeri |
| `SYMBOL_PRICE_RHO` | 56 | Opsiyon/varant rho değeri |
| `SYMBOL_PRICE_OMEGA` | 57 | Opsiyon/varant omega değeri |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Opsiyon/varant hassasiyeti |
| `SYMBOL_COUNT` | 59 | Özelliklerin toplam sayısı |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Fiyat sabitlerine erişin
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Metot çağrısında kullanın
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` kullanılarak otomatik yeniden bağlanma sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Özelliklerin kullanılabilirliği:** Her özellik tüm sembollerde bulunmayabilir. Sembole özgü özellikler için broker dokümantasyonunu kontrol edin.
* **Tick değerleri:** Kâr/zarar hesaplamalarında doğru sonuç için `SYMBOL_TRADE_TICK_VALUE` özelliklerini kullanın.
* **İşlem hacmi limits:** Her zaman `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, and `SYMBOL_VOLUME_STEP` before placing orders.

---

## 🔗 Kullanım örnekleri

### 1) BID ve ASK fiyatlarını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID fiyatını alın (kısa biçim - önerilen)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK fiyatını alın
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Spread değerini hesaplayın
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Alım satım hacim limitlerini alma

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Symbolün hacim kısıtlarını alır"""

    # Asgari hacmi alın
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Azami hacmi alın
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Hacim adımını alın
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Hacim limitleri: {symbol}:")
    print(f"  Asgari: {min_vol_data.value:.2f} lot")
    print(f"  Azami: {max_vol_data.value:.2f} lot")
    print(f"  Adım: {step_data.value:.2f} lot")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Kullanım:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Swap oranlarını alma

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Long ve short swap oranlarını alır"""

    # Long swap değerini alın
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short swap değerini alın
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap değerleri - {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Kullanım:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Tick boyutunu ve sözleşme büyüklüğünü alma

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Hassas hesaplamalar için tick boyutunu ve sözleşme büyüklüğünü alır"""

    # Tick verisini ve boyutunu alın (en küçük fiyat değişimi)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Sözleşme büyüklüğünü alın
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Point değerini alın
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"İşlem özellikleri: {symbol}:")
    print(f"  Tick boyutu: {tick_size_data.value}")
    print(f"  Sözleşme büyüklüğü: {contract_size_data.value}")
    print(f"  Point değeri: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Kullanım:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Fiyatın seans limitleri içinde olup olmadığını kontrol etme

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Fiyatın mevcut seans sınırları içinde olup olmadığını kontrol et"""

    # Seans fiyat sınırlarını alın
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Price {price} sınırlar içinde [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Fiyat {price}, izin verilen sınırların dışında [{min_price}, {max_price}]")
        return False

# Kullanım:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Yaygın kullanım kalıpları

### Emir öncesinde hacmi doğrulama

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """İşlem hacminin sembol gereksinimlerini karşılayıp karşılamadığını doğrulayın"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Aralığı kontrol et
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Hacim {volume}, izin verilen aralığın dışında [{min_vol}, {max_vol}]")
        return False

    # Adımı kontrol et
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Hacim {volume}, {step} adımına uymuyor")
        return False

    return True
```

### Güncel piyasa fiyatını alma

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """BUY veya SELL işlemi için güncel piyasa fiyatını alın"""

    if side.upper() == "BUY":
        # Buy emirleri için ASK fiyatını kullanın
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Sell emirleri için BID fiyatını kullanın
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Ayrıca bakınız

* [symbol_info_integer](./symbol_info_integer.md) - Integer türü özellikleri alma
* [symbol_info_string](./symbol_info_string.md) - String türü özellikleri alma
* [symbol_params_many](./symbol_params_many.md) - Tüm sembol parametresilerini tek seferde alma
