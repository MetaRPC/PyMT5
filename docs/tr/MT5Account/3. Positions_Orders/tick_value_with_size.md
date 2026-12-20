# Sembollerin tick değerini ve sözleşme büyüklüğünü alma

> **İstek:** birden fazla sembolün tick değeri ve sözleşme büyüklüğü bilgileri.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.tick_value_with_size(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `TickValueWithSize` (şu dosyada tanımlıdır: `mt5-term-api-account-helper.proto`)
* **Bu metottaki enum değerleri:** 0 enums (basit veri yapısı)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Birden fazla sembolün tick değerlerini ve sözleşme büyüklüklerini tek çağrıda alır.
* **Neden gerekli?** Pozisyon değerini, teminat gereksinimlerini ve hesap para birimindeki kâr/zararı hesaplayın.
* **Ne zaman kullanılmalı?** Risk hesabı yaparken tick değerini ve sözleşme büyüklüğünü kullanmak için işlem öncesinde bu metodu çağırın.

---

## 🎯 Amaç

Önemli işlem parametrelerini almak için kullanın:

* Tick değerini alın (bir tick hareketinin değeri)
* Tick boyutunu alın (en küçük fiyat değişimi)
* Sözleşme büyüklüğünü alın (lot büyüklüğü)
* Tick başına kâr/zararı hesaplayın
* Teminat gereksinimlerini anlamak
* Batch query multiple semboller efficiently

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [tick_value_with_size - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Metot imzası

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**İstek mesajı:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Reply mesajı:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (zorunlu)  | Sorgulanacak sembol adlarının listesi                           |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için event                    |

**Kullanım:**

```python
from datetime import datetime, timedelta, timezone

# Query multiple semboller
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Çıktı - `TickValueWithSizeData`

| Alan                    | Tür                      | Python Tür            | Açıklama                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Her sembol için tick değeri ve boyutu bilgilerinin listesi |

**Her TickSizeSymbol şunları içerir:**

| Alan                  | Tür     | Python Tür | Açıklama                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Sonuç kümesindeki indeks                              |
| `Name`                 | `string` | `str`       | Sembol adı                                          |
| `TradeTickValue`       | `double` | `float`     | Kâr ve zarar hesaplamalarında kullanılan tick değeri                |
| `TradeTickValueProfit` | `double` | `float`     | Kâr hesabında kullanılan tick değeri                    |
| `TradeTickValueLoss`   | `double` | `float`     | Zarar hesabında kullanılan tick değeri                      |
| `TradeTickSize`        | `double` | `float`     | En küçük fiyat değişimi (tick boyutu)                     |
| `TradeContractSize`    | `double` | `float`     | Sözleşme büyüklüğü (lot büyüklüğü; ör. EURUSD için 100000)    |

---

## 🧩 Notlar ve İpuçları

* **Toplu sorgu:** Daha verimli olması için birden fazla sembolü tek çağrıda sorgulayın.
* **Tick değeri:** Bir tick hareketinin hesap para birimindeki değeri.
* **Sözleşme büyüklüğü:** Standart bir lotun büyüklüğü (ör. EURUSD için 100000 birim).
* **Kâr/zarar hesabı:** Pip/tick başına kâr/zararı hesaplamak için tick değerini ve tick boyutunu kullanın.
* **Otomatik yeniden bağlanma:** Built-in protection against transient gRPC errors.
* **Bağlantı gereklidir:** Önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Eşzamanlı kullanım:** Birden fazla asyncio task’i tarafından eşzamanlı olarak güvenle çağrılabilir.

---

## 🔗 Kullanım Örnekleri

### 1) Birden fazla sembolün tick değerlerini alın

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick değeri: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  Contract Size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pip başına kârı hesaplama

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Belirtilen sembol ve işlem hacmi için pip başına kârı hesaplayın"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} bulunamadı")

    info = data.symbol_tick_size_infos[0]

    # Pip başına kârı hesapla (çoğu paritede 1 pip’in 10 tick olduğunu varsayarak)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  İşlem hacmi: {lots} lot")
    print(f"  Pip başına kâr: ${profit_per_pip:.2f}")

    return profit_per_pip

# Kullanım:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Teminat gereksinimini hesaplama

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Pozisyon için gerekli teminatı hesaplayın"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} bulunamadı")

    info = data.symbol_tick_size_infos[0]

    # Teminat = (Sözleşme büyüklüğü * lot sayısı * fiyat) / kaldıraç
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} için teminat hesabı:")
    print(f"  İşlem hacmi: {lots} lot")
    print(f"  Fiyat: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Required Teminat: ${margin:.2f}")

    return margin

# Kullanım:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Başlıca paritelerin tick bilgilerini alma

```python
async def get_major_pairs_info(account: MT5Account):
    """Başlıca döviz çiftlerinin tick değerlerini alın"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nMajor Pairs Tick Information:")
    print(f"{'Sembol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Kullanım:
await get_major_pairs_info(account)
```

### 5) Pozisyon değerini hesaplama

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Toplam pozisyon değerini hesaplayın"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} bulunamadı")

    info = data.symbol_tick_size_infos[0]

    # Pozisyon değeri = Sözleşme büyüklüğü * Lot * Fiyat
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nPozisyon değeri hesaplaması:")
    print(f"  Sembol: {symbol}")
    print(f"  İşlem hacmi: {lots} lot")
    print(f"  Fiyat: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Pozisyon değeri: ${position_value:,.2f}")

    return result

# Kullanım:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Compare tick values across semboller

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Birden fazla sembolün tick değerlerini karşılaştırın"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Tick değerine göre sırala
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSembols sorted by tick değer:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Kullanım:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Stop loss mesafesini hesaplama

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Belirtilen azami zarara göre en yüksek SL mesafesini hesaplayın"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} bulunamadı")

    info = data.symbol_tick_size_infos[0]

    # İzin verilen pip miktarını hesapla
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nŞu symbol için Stop Loss hesaplaması: {symbol}:")
    print(f"  İşlem hacmi: {lots} lot")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Pip başına kâr: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# Kullanım:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Validate semboller exist

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Check which symbols are valid ve available"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nSembol Validation:")
    print(f"  Valid semboller: {valid}")
    if invalid:
        print(f"  Invalid semboller: {invalid}")

    return result

# Kullanım:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Yaygın Kullanım Kalıpları

### Tek bir sembolün tick değerini alma

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Tek bir sembolün tick değerini alın"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Pozisyon başına riski hesaplama

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL içeren pozisyon için risk tutarını hesaplayın"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Ayrıca Bakınız

* [opened_orders](./opened_orders.md) - Şu anda açık olan pozisyonları alın
* [positions_total](./positions_total.md) - Açık pozisyon sayısını al
