# sembolün teminat oranlarını alma

> **İstek:** symbol ve emir türü için teminat oranlarını alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_margin_rate(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoMarginRate` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Belirli bir sembol ve emir türü için başlangıç ve sürdürme teminat oranlarını döndürür.
* **Neden gerekli?** Emir göndermeden önce teminat gereksinimlerini hesaplamak ve kaldıraç koşullarını anlamak için kullanın.
* **Ne zaman kullanılmalı?** Özellikle farklı emir türlerinde (BUY/SELL) teminat ihtiyacını tahmin etmek için işlem öncesinde kullanın.

---

## 🎯 Amaç

Teminat gereksinimlerini sorgulamak için kullanın:

* Pozisyon açmadan önce gereken teminatı hesaplayın
* BUY ve SELL emirleri arasındaki teminat farklarını anlayın
* Kaldıraç oranının teminat üzerindeki etkisini tahmin edin
* Alım satımdan önce kullanılabilir teminatı doğrulayın
* Sembollerin teminat gereksinimlerini karşılaştırın
* Pozisyon büyüklüğünü kullanılabilir teminata göre planlayın

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_margin_rate - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**İstek mesajı:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Girdi

| Parametre    | Tür                     | Açıklama                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (zorunlu)         | sembol adı                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Emir türü (BUY, SELL vb.)          |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati) |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event |

---

## ⬆️ Çıktı

| Alan                     | Tür     | Python türü | Açıklama                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Başlangıç teminatı rate             |
| `maintenance_margin_rate` | `double` | `float`     | Sürdürme teminatı rate         |

**Dönüş değeri:** Metot, teminat oranı alanlarını içeren bir `SymbolInfoMarginRateData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

 > **Not:** Python kodunda enum için market_info modülündeki tam yolu kullanın.

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Piyasa BUY emri |
| `ORDER_TYPE_SELL` | 1 | Piyasa SELL emri |
| `ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT bekleyen emri |
| `ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT bekleyen emri |
| `ORDER_TYPE_BUY_STOP` | 4 | BUY STOP bekleyen emri |
| `ORDER_TYPE_SELL_STOP` | 5 | SELL STOP bekleyen emri |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT bekleyen emri |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT bekleyen emri |
| `ORDER_TYPE_CLOSE_BY` | 8 | Karşıt emirle kapatma |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY emirleri için teminat oranlarını alın
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Başlangıç teminatı rate: {rates.initial_margin_rate}")
print(f"Sürdürme teminatı rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` kullanılarak otomatik yeniden bağlanma sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Teminat oranları meaning:**
  - **Başlangıç teminatı rate:** Pozisyon açılırken kullanılan ve sözleşme değeriyle çarpılan oran
  - **Sürdürme teminatı rate:** Açık pozisyonu sürdürmek için kullanılan oran
* **Oran farklılıkları:** Aynı semboldeki BUY ve SELL emirlerinin teminat oranları farklı olabilir.
* **Hedge hesapları:** Hedge hesaplarda BUY ve SELL emirlerinin teminat oranları genellikle aynıdır.
* **Netting hesapları:** Netting hesaplarında teminat hesaplaması pozisyon yönüne göre değişebilir.
* **Hesaplama:** Gerekli teminat = (Sözleşme büyüklüğü × İşlem hacmi × Price) × Margin Rate
* **UUID kullanımı:** UUID belirtilmezse sunucu terminal örneği için otomatik olarak UUID oluşturur. 
  Açıkça kontrol etmek için (ör. streaming senaryolarında) şu parametreyi iletin: `id_=uuid4()` to constructor.
  
---

## 🔗 Kullanım örnekleri

### 1) BUY emri için teminat oranlarını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY emri için teminat oranlarını alın
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY Emir teminat oranları:")
print(f"  Başlangıç: {rates.initial_margin_rate}")
print(f"  Sürdürme: {rates.maintenance_margin_rate}")
```

### 2) BUY ve SELL teminat oranlarını karşılaştırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY teminat oranlarını alın
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL teminat oranlarını alın
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Teminat oranları:")
print(f"  BUY  - Başlangıç: {buy_rates.initial_margin_rate}, Sürdürme: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Başlangıç: {sell_rates.initial_margin_rate}, Sürdürme: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Her iki yönde de aynı teminat oranları (hedge hesabı)")
else:
    print("  Farklı teminat oranları (hesap türünü kontrol edin)")
```

### 3) Alım satım öncesinde gereken teminatı hesaplama

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Pozisyon açmak için gereken teminatı hesaplar"""

    # Teminat oranlarını alın
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Sözleşme büyüklüğünü alın
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Güncel fiyatı alın (BUY için ASK, SELL için BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Teminatı hesaplayın
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Kullanım
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Gereken teminat - 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Yeterli teminat olup olmadığını kontrol etme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Hesapta pozisyon açmaya yetecek teminat olup olmadığını kontrol eder"""

    # Gereken teminatı hesaplayın (from previous example)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Serbest teminatı alın
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Yeterli olup olmadığını kontrol edin
    if free_margin >= required_margin:
        print(f"[OK] Yeterli teminat:")
        print(f"  Gereken: ${required_margin:.2f}")
        print(f"  Kullanılabilir: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Yetersiz teminat:")
        print(f"  Gereken: ${required_margin:.2f}")
        print(f"  Kullanılabilir: ${free_margin:.2f}")
        print(f"  Açık: ${required_margin - free_margin:.2f}")
        return False

# Kullanım
if await can_open_position(account, "EURUSD", 2.0):
    print("Bu tahmine göre hesapta 2.0 lotluk pozisyon açmaya yetecek serbest teminat var")
```

### 5) Timeout belirterek teminat oranlarını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline belirleyin
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Teminat oranları retrieved: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

### 6) Sembollerin teminat gereksinimlerini karşılaştırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Birden fazla sembolün teminat gereksinimlerini karşılaştırır"""

    print(f"{'Sembol':<10} {'Başlangıç oranı':<15} {'Sürdürme oranı':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} HATA: {e}")

# Kullanım
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Ayrıca bakınız

* [symbol_info_double](./symbol_info_double.md) - Symbolün double türü özelliklerini alma (sözleşme büyüklüğü, fiyatlar)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Belirli emir parametreleri için teminatı hesaplama
* [account_info_double](../1. Account_Information/account_info_double.md) - Hesap teminat bilgilerini alma
