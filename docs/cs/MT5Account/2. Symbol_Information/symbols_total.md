# Získání celkového počtu symbolů

> **Požadavek:** celkový počet dostupných symbolů na obchodní platformě.

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbols_total(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolsTotal` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Získání celkového počtu symbolů dostupných na platformě.
* **Proč to potřebujete.** Zjistíte, kolik symbolů je k dispozici – buď všechny symboly, nebo pouze symboly Market Watch.
* **Kdy použít.** Použijte pro rychlé zjištění počtu symbolů. Pro procházení symbolů preferujte `symbol_params_many()` (jediné volání) před více voláními `symbol_name()`.

---

## 🎯 Účel

Použijte ji pro získání počtu symbolů:

* Kontrola celkového počtu symbolů na platformě
* Spočítání symbolů v Market Watch
* Validace dostupnosti symbolů
* Rychlá kontrola před procházením symbolů
* Monitorování změn seznamu symbolů

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbols_total - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Signatura metody

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Zpráva požadavku:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Zpráva odpovědi:**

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

**Mapování parametru:**
- Parametr `selected_only` v Pythonu se mapuje na protobuf pole `mode`

---

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (povinné)      | True = počítat pouze symboly Market Watch, False = počítat všechny |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                    |

**Použití:**

```python
from datetime import datetime, timedelta

# Spočítat všechny symboly
data = await account.symbols_total(selected_only=False)

# Spočítat pouze symboly Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Výstup - `SymbolsTotalData`

| Pole    | Typ     | Typ v Pythonu | Popis                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Celkový počet symbolů                            |

**Návratová hodnota:** Metoda vrací objekt `SymbolsTotalData` s polem `total`.

---

## 🧱 Související enumy (z proto)

Tato metoda nepoužívá žádné enumy.

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC.
* **Market Watch vs. všechny:** `selected_only=True` počítá pouze symboly viditelné v Market Watch; `False` počítá všechny dostupné symboly.
* **Vyžaduje připojení:** Nejprve zavolejte `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Vláknová bezpečnost:** Lze bezpečně volat souběžně z více asyncio úloh.
* **Výkon:** Jedná se o odlehčené volání – používejte jej volně pro validaci před operacemi.
* **Návratový typ:** Metoda vrací protobuf objekt `SymbolsTotalData` (typ v Pythonu odpovídá typům polí).

---

## 🔗 Příklady použití

### 1) Získání celkového počtu symbolů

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
        # Spočítat všechny symboly
        data_all = await account.symbols_total(selected_only=False)
        print(f"Celkem dostupných symbolů: {data_all.total}")

        # Spočítat symboly Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Symboly Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Porovnání Market Watch se všemi symboly

```python
async def compare_symbol_counts(account: MT5Account):
    """Porovná Market Watch se všemi dostupnými symboly"""
    # Získání počtů
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistika symbolů:")
    print(f"  Všechny dostupné: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Mimo Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Použití:
stats = await compare_symbol_counts(account)
```

### 3) Kontrola dostupnosti symbolů

```python
async def has_symbols(account: MT5Account) -> bool:
    """Zkontroluje, zda jsou k dispozici nějaké symboly"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbolů k dispozici")
        return True
    else:
        print("[VAROVÁNÍ] Žádné symboly nejsou k dispozici")
        return False

# Použití:
if await has_symbols(account):
    print("Připraveno k obchodování")
```

### 4) Monitorování změn počtu symbolů

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitoruje změny v počtu symbolů"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol přidán do Market Watch: celkem {count}")
                else:
                    print(f"[-] Symbol odebrán z Market Watch: celkem {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbolů")

            previous_count = count

        except Exception as e:
            print(f"[CHYBA] {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validace před procházením

```python
async def iterate_symbols_safe(account: MT5Account):
    """Bezpečně projde symboly s validací"""
    # Nejprve kontrola počtu
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[VAROVÁNÍ] Žádné symboly v Market Watch")
        return []

    print(f"[OK] Nalezeno {data.total} symbolů")

    # Nyní je bezpečné procházet
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Použití:
symbols = await iterate_symbols_safe(account)
print(f"Symboly: {symbols}")
```

### 6) Výpočet využití Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Vypočítá statistiku využití Market Watch"""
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

    print(f"\nVyužití Market Watch:")
    print(f"  Využito {used} z {total} symbolů ({usage_pct:.1f}%)")

    return result

# Použití:
usage = await calculate_mw_usage(account)
```

### 7) Čekání na načtení symbolů

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Čeká, dokud není k dispozici minimální počet symbolů"""
    import time
    start_time = time.time()

    print(f"Čekám alespoň na {min_symbols} symbol(ů)...")

    while True:
        # Kontrola timeoutu
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symboly se nenačetly po {timeout_seconds}s")

        # Kontrola počtu symbolů
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbolů načteno")
            return count

        print(f"[INFO] Čekám... ({count} symbolů)")
        await asyncio.sleep(check_interval)

# Použití:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[CHYBA] {e}")
```

### 8) Logování statistiky symbolů

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Zaloguje kompletní statistiku symbolů"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTIKA SYMBOLŮ")
    logging.info("=" * 60)
    logging.info(f"Celkem dostupných symbolů: {all_data.total}")
    logging.info(f"Symboly Market Watch: {mw_data.total}")
    logging.info(f"Skryté symboly: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Použití:
await log_symbol_statistics(account)
```

---

## Běžné vzory

### Rychlá kontrola počtu

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Získá počet symbolů Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Ověření načtení symbolů

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Zkontroluje, zda jsou symboly načteny"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Související

* [symbol_params_many](./symbol_params_many.md) - Získání kompletních parametrů všech symbolů (DOPORUČENO pro procházení)
* [symbol_name](./symbol_name.md) - Získání názvu symbolu podle indexu
* [symbol_exist](./symbol_exist.md) - Kontrola, zda konkrétní symbol existuje
* [symbol_select](./symbol_select.md) - Přidání/odebrání symbolu z Market Watch
