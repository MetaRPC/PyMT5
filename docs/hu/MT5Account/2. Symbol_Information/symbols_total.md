# Szimbólumok összesített száma

> **Kérés:** a kereskedési platformon elérhető szimbólumok teljes száma.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbols_total(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolsTotal` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Elérhető szimbólumok számának lekérése a platformon.
* **Miért kell.** Gyors ellenőrzés: összes szimbólum vagy csak a Piacfigyelő (Market Watch) elemei.
* **Mikor használd.** Gyors darabszámhoz. Iterációhoz inkább `symbol_params_many()` (egy hívás), ne sok `symbol_name()` hívás.

---

## 🎯 Cél

Szimbólumok számának lekérése:

* Összes platformszimbólum száma
* Piacfigyelőben lévő szimbólumok száma
* Elérhetőség validálása
* Gyors ellenőrzés iteráció előtt
* Szimbólumlista változásainak követése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbols_total – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)**

---

## Metódus szignatúra

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Kérés üzenet:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Válasz üzenet:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Paraméter-leképezés:**
- A Python `selected_only` paraméter a protobuf `mode` mezőjére képeződik

---

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (kötelező)     | True = csak Piacfigyelő, False = minden elérhető szimbólum |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Használat:**

```python
from datetime import datetime, timedelta

# Összes szimbólum
data = await account.symbols_total(selected_only=False)

# Csak Piacfigyelő
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Kimenet – `SymbolsTotalData`

| Mező   | Típus    | Python típus | Leírás                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Szimbólumok száma összesen                          |

**Visszatérési érték:** `SymbolsTotalData` objektum a `total` mezővel.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

Ez a metódus nem használ enumot.

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Piacfigyelő vs. összes:** `selected_only=True` csak a Piacfigyelőben láthatókat számolja; `False` minden elérhetőt.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Szálbiztonság:** Több asyncio feladatból párhuzamosan hívható.
* **Teljesítmény:** Könnyű hívás – validálás előtt szabadon használható.
* **Visszatérési típus:** `SymbolsTotalData` protobuf objektum.

---

## 🔗 Használati példák

### 1) Összes szimbólum száma

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Összes szimbólum
        data_all = await account.symbols_total(selected_only=False)
        print(f"Total symbols available: {data_all.total}")

        # Piacfigyelő
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch symbols: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Piacfigyelő vs. összes szimbólum

```python
async def compare_symbol_counts(account: MT5Account):
    """Piacfigyelő és összes elérhető szimbólum összehasonlítása"""
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbol Statistics:")
    print(f"  All available: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Not in Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Használat:
stats = await compare_symbol_counts(account)
```

### 3) Van-e elérhető szimbólum

```python
async def has_symbols(account: MT5Account) -> bool:
    """Van-e legalább egy elérhető szimbólum"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbols available")
        return True
    else:
        print("[WARNING] No symbols available")
        return False

# Használat:
if await has_symbols(account):
    print("Ready to trade")
```

### 4) Szimbólumszám változásainak monitorozása

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Változások a szimbólumszámban"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol added to Market Watch: {count} total")
                else:
                    print(f"[-] Symbol removed from Market Watch: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbols")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validálás iteráció előtt

```python
async def iterate_symbols_safe(account: MT5Account):
    """Biztonságos iteráció validálással"""
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] No symbols in Market Watch")
        return []

    print(f"[OK] Found {data.total} symbols")

    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Használat:
symbols = await iterate_symbols_safe(account)
print(f"Symbols: {symbols}")
```

### 6) Piacfigyelő kihasználtság

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Piacfigyelő statisztikák"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch Usage:")
    print(f"  Using {used} of {total} symbols ({usage_pct:.1f}%)")

    return result

# Használat:
usage = await calculate_mw_usage(account)
```

### 7) Várakozás a szimbólumok betöltésére

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Várakozás, amíg elég szimbólum elérhető"""
    import time
    start_time = time.time()

    print(f"Waiting for at least {min_symbols} symbol(s)...")

    while True:
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbols loaded")
            return count

        print(f"[INFO] Waiting... ({count} symbols)")
        await asyncio.sleep(check_interval)

# Használat:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Szimbólumstatisztika naplózása

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Részletes szimbólumstatisztika naplózása"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Használat:
await log_symbol_statistics(account)
```

---

## 🔧 Gyakori minták

### Gyors darabszám

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Piacfigyelő szimbólumok száma"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Betöltött szimbólumok

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Betöltöttek-e a szimbólumok"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Lásd még

* [symbol_params_many](./symbol_params_many.md) – teljes paraméterek minden szimbólumhoz (AJÁNLOTT iterációhoz)
* [symbol_name](./symbol_name.md) – szimbólumnév index alapján
* [symbol_exist](./symbol_exist.md) – létezik-e a szimbólum
* [symbol_select](./symbol_select.md) – szimbólum a Piacfigyelőhöz adása/eltávolítása