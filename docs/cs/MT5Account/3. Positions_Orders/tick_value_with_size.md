# Získání hodnoty ticku a velikosti kontraktu pro symboly

> **Požadavek:** informace o hodnotě ticku a velikosti kontraktu pro více symbolů.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.tick_value_with_size(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.AccountHelper`
* **Definice proto:** `TickValueWithSize` (definováno v `mt5-term-api-account-helper.proto`)
* **Enumy v této metodě:** 0 enumů (jednoduchá datová struktura)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání hodnot ticku a velikostí kontraktu pro více symbolů v jednom volání.
* **Proč to potřebujete.** Výpočet hodnoty pozice, maržových požadavků a zisku/ztráty v měně účtu.
* **Kdy to použít.** Použijte před obchodováním k pochopení hodnoty ticku a velikosti kontraktu pro výpočet rizika.

---

## 🎯 Účel

Použijte to pro získání klíčových obchodních parametrů:

* Získání hodnoty ticku (hodnota pohybu o jeden tick)
* Získání velikosti ticku (minimální změna ceny)
* Získání velikosti kontraktu (velikost lotu)
* Výpočet zisku/ztráty na tick
* Pochopení maržových požadavků
* Efektivní dávkový dotaz na více symbolů

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [tick_value_with_size - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Signatura metody

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Zpráva požadavku:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (povinný)   | Seznam názvů symbolů k dotázání                         |
| `deadline`    | `datetime` (volitelný)  | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelný) | Událost pro zrušení operace                    |

**Použití:**

```python
from datetime import datetime, timedelta, timezone

# Dotaz na více symbolů
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Výstup - `TickValueWithSizeData`

| Pole                     | Typ                       | Python typ             | Popis                                    |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Seznam informací o hodnotě/velikosti ticku pro každý symbol |

**Každý TickSizeSymbol obsahuje:**

| Pole                   | Typ      | Python typ  | Popis                                                |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index v sadě výsledků                                |
| `Name`                 | `string` | `str`       | Název symbolu                                        |
| `TradeTickValue`       | `double` | `float`     | Hodnota ticku (pro zisk i ztrátu)                    |
| `TradeTickValueProfit` | `double` | `float`     | Hodnota ticku pro výpočet zisku                      |
| `TradeTickValueLoss`   | `double` | `float`     | Hodnota ticku pro výpočet ztráty                     |
| `TradeTickSize`        | `double` | `float`     | Minimální změna ceny (velikost ticku)                |
| `TradeContractSize`    | `double` | `float`     | Velikost kontraktu (velikost lotu, např. 100000 pro EURUSD) |

---

## 🧩 Poznámky a tipy

* **Dávkový dotaz:** Dotazujte se na více symbolů v jednom volání kvůli efektivitě.
* **Hodnota ticku:** Hodnota pohybu o jeden tick v měně účtu.
* **Velikost kontraktu:** Velikost jednoho standardního lotu (např. 100000 jednotek pro EURUSD).
* **Výpočet zisku/ztráty:** Použijte hodnotu ticku a velikost ticku k výpočtu P/L na pip/tick.
* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC.
* **Vyžadováno připojení:** Nejprve zavolejte `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Bezpečnost pro vlákna:** Lze bezpečně volat souběžně z více asyncio úloh.

---

## 🔗 Příklady použití

### 1) Získání hodnot ticku pro více symbolů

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
            print(f"  Hodnota ticku: ${info.TradeTickValue:.2f}")
            print(f"  Velikost ticku: {info.TradeTickSize}")
            print(f"  Velikost kontraktu: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Výpočet zisku na pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Výpočet zisku na pip pro daný symbol a objem"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} nenalezen")

    info = data.symbol_tick_size_infos[0]

    # Výpočet zisku na pip (předpoklad 10 ticků na pip pro většinu párů)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Objem: {lots} lots")
    print(f"  Zisk na pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Použití:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Výpočet maržového požadavku

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Výpočet maržového požadavku pro pozici"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} nenalezen")

    info = data.symbol_tick_size_infos[0]

    # Marže = (Velikost kontraktu * Loty * Cena) / Páka
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Výpočet marže pro {symbol}:")
    print(f"  Objem: {lots} lots")
    print(f"  Cena: {price}")
    print(f"  Páka: 1:{leverage}")
    print(f"  Velikost kontraktu: {info.TradeContractSize:.0f}")
    print(f"  Požadovaná marže: ${margin:.2f}")

    return margin

# Použití:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Získání informací o ticku pro všechny hlavní páry

```python
async def get_major_pairs_info(account: MT5Account):
    """Získání informací o hodnotě ticku pro hlavní měnové páry"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformace o ticku hlavních párů:")
    print(f"{'Symbol':<10} {'Hodnota ticku':<12} {'Velikost ticku':<12} {'Velikost kontraktu':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Použití:
await get_major_pairs_info(account)
```

### 5) Výpočet hodnoty pozice

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Výpočet celkové hodnoty pozice"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} nenalezen")

    info = data.symbol_tick_size_infos[0]

    # Hodnota pozice = Velikost kontraktu * Loty * Cena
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

    print(f"\nVýpočet hodnoty pozice:")
    print(f"  Symbol: {symbol}")
    print(f"  Objem: {lots} lots")
    print(f"  Cena: {price}")
    print(f"  Velikost kontraktu: {info.TradeContractSize:.0f}")
    print(f"  Hodnota pozice: ${position_value:,.2f}")

    return result

# Použití:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Porovnání hodnot ticku napříč symboly

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Porovnání hodnot ticku napříč více symboly"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Řazení podle hodnoty ticku
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymboly seřazené podle hodnoty ticku:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} na tick")

    return sorted_infos

# Použití:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Výpočet vzdálenosti stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Výpočet maximální vzdálenosti SL pro danou maximální ztrátu"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} nenalezen")

    info = data.symbol_tick_size_infos[0]

    # Výpočet povolených pipů
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nVýpočet Stop Loss pro {symbol}:")
    print(f"  Objem: {lots} lots")
    print(f"  Max. ztráta: ${max_loss:.2f}")
    print(f"  Zisk na pip: ${profit_per_pip:.2f}")
    print(f"  Max. vzdálenost SL: {max_pips:.1f} pips")

    return max_pips

# Použití:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Validace existence symbolů

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Kontrola, které symboly jsou platné a dostupné"""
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

    print(f"\nValidace symbolů:")
    print(f"  Platné symboly: {valid}")
    if invalid:
        print(f"  Neplatné symboly: {invalid}")

    return result

# Použití:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Běžné vzory

### Získání hodnoty ticku pro jeden symbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Získání hodnoty ticku pro jeden symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Výpočet rizika na pozici

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Výpočet částky rizika pro pozici se SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Viz také

* [opened_orders](./opened_orders.md) - Získání aktuálně otevřených pozic
* [positions_total](./positions_total.md) - Získání počtu otevřených pozic
