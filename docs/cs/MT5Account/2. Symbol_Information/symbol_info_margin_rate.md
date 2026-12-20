# Získání sazeb marže symbolu

> **Požadavek:** získejte sazby marže pro symbol a typ pokynu.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.symbol_info_margin_rate(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoMarginRate` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Nízkoúrovňový klient (vygenerovaný):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání počáteční a udržovací sazby marže pro konkrétní symbol a typ pokynu.
* **Proč to potřebujete.** Výpočet požadavků na marži před zadáním pokynů, pochopení podmínek páky.
* **Kdy to použít.** Použijte před obchodováním k odhadu potřeb marže, zejména pro různé typy pokynů (BUY/SELL).

---

## 🎯 Účel

Použijte to k dotazování na požadavky na marži:

* Výpočet požadované marže před otevřením pozic
* Pochopení rozdílů marže mezi pokyny BUY a SELL
* Odhad vlivu páky na marži
* Ověření dostupné marže před obchodováním
* Porovnání požadavků na marži mezi symboly
* Plánování velikosti pozice podle dostupnosti marže

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Signatura metody

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Zpráva požadavku:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr     | Typ                      | Popis                                 |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (povinné)          | Název symbolu                         |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Typ pokynu (BUY, SELL atd.)           |
| `deadline`    | `datetime` (volitelné)   | Deadline pro volání gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace |

---

## ⬆️ Výstup

| Pole                      | Typ      | Python Type | Popis                           |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Počáteční sazba marže           |
| `maintenance_margin_rate` | `double` | `float`     | Udržovací sazba marže           |

**Návratová hodnota:** Metoda vrací objekt `SymbolInfoMarginRateData` s poli sazeb marže.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu použijte úplnou cestu enumu z modulu market_info.

### `ENUM_ORDER_TYPE`

Definováno v `mt5-term-api-market-info.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy market pokyn |
| `ORDER_TYPE_SELL` | 1 | Sell market pokyn |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Čekající pokyn Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Čekající pokyn Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Čekající pokyn Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Čekající pokyn Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Čekající pokyn Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Čekající pokyn Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Uzavření opačným pokynem |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání sazeb marže pro pokyny BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Počáteční sazba marže: {rates.initial_margin_rate}")
print(f"Udržovací sazba marže: {rates.maintenance_margin_rate}")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, bude metoda čekat neomezeně dlouho (nebo do vypršení timeout serveru).
* **Význam sazeb marže:**
  - **Počáteční sazba marže:** Sazba použitá při otevírání pozice (násobená hodnotou kontraktu)
  - **Udržovací sazba marže:** Sazba použitá pro udržení otevřené pozice
* **Rozdíly sazeb:** Pokyny BUY a SELL mohou mít pro stejný symbol různé sazby marže.
* **Hedge účty:** Na hedge účtech jsou sazby marže obvykle stejné pro BUY i SELL.
* **Netting účty:** Na netting účtech se výpočty marže mohou lišit podle směru pozice.
* **Výpočet:** Požadovaná marže = (Contract Size × Volume × Price) × Margin Rate
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno.
  Pro explicitní kontrolu (např. při streamování) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání sazeb marže pro pokyn BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání sazeb marže pro pokyn BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Sazby marže pokynu BUY:")
print(f"  Počáteční: {rates.initial_margin_rate}")
print(f"  Udržovací: {rates.maintenance_margin_rate}")
```

### 2) Porovnání sazeb marže BUY vs SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání sazeb marže BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Získání sazeb marže SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Sazby marže XAUUSD:")
print(f"  BUY  - Počáteční: {buy_rates.initial_margin_rate}, Udržovací: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Počáteční: {sell_rates.initial_margin_rate}, Udržovací: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Stejné sazby marže pro oba směry (hedge účet)")
else:
    print("  Různé sazby marže (zkontrolujte typ účtu)")
```

### 3) Výpočet požadované marže před obchodováním

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Vypočítá požadovanou marži pro otevření pozice"""

    # Získání sazeb marže
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Získání velikosti kontraktu
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Získání aktuální ceny (ASK pro BUY, BID pro SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Výpočet marže
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Použití
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Požadovaná marže pro 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Kontrola, zda je dostupná dostatečná marže

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Zkontroluje, zda má účet dostatečnou marži pro otevření pozice"""

    # Výpočet požadované marže (z předchozího příkladu)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Získání volné marže
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Kontrola, zda je dostatečná
    if free_margin >= required_margin:
        print(f"[OK] Dostatečná marže:")
        print(f"  Požadováno: ${required_margin:.2f}")
        print(f"  Dostupné: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Nedostatečná marže:")
        print(f"  Požadováno: ${required_margin:.2f}")
        print(f"  Dostupné: ${free_margin:.2f}")
        print(f"  Deficit: ${required_margin - free_margin:.2f}")
        return False

# Použití
if await can_open_position(account, "EURUSD", 2.0):
    print("Účet má dostatek volné marže k otevření pozice 2.0 lot (podle tohoto odhadu)")
```

### 5) Získání sazeb marže s timeoutem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Nastavení deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Sazby marže získány: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

### 6) Porovnání požadavků na marži mezi symboly

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Porovná požadavky na marži pro více symbolů"""

    print(f"{'Symbol':<10} {'Počáteční sazba':<15} {'Udržovací sazba':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Použití
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Viz také

* [symbol_info_double](./symbol_info_double.md) - Získání vlastností symbolu typu double (velikost kontraktu, ceny)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Výpočet marže pro konkrétní parametry pokynu
* [account_info_double](../1. Account_Information/account_info_double.md) - Získání informací o marži účtu
