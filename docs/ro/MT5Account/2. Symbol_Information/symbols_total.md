# Numărarea instrumentelor disponibile

> Află câte instrumente sunt disponibile în platforma de tranzacționare.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbols_total(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolsTotal` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează numărul de instrumente din lista aleasă.
* **De ce e utilă.** Poți număra toate instrumentele sau doar pe cele din Market Watch.
* **Când o folosești.** Apeleaz-o pentru un total rapid. Pentru a parcurge instrumentele, poți citi mai multe rezultate odată cu `symbol_params_many()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* afla numărul total de instrumente din platformă;
* număra instrumentele din Market Watch;
* verifica dacă lista conține instrumente;
* afla dimensiunea listei înainte de a o parcurge;
* urmări modificările listei.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbols_total— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Semnătura metodei

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Mesajul cererii:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Mesajul răspunsului:**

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

**Corespondența parametrilor:**
- Parametrul Python `selected_only` corespunde câmpului Protobuf `mode`.

---

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (obligatoriu) | `True` pentru Market Watch, `False` pentru toate instrumentele |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

**Utilizare:**

```python
from datetime import datetime, timedelta

# Numără toate instrumentele
data = await account.symbols_total(selected_only=False)

# Numără doar instrumentele din Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Rezultat - `SymbolsTotalData`

| Câmp    | Tip     | Tip în Python | Descriere                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int` | Numărul de instrumente din lista aleasă |

**Valoare returnată:** Metoda returnează un obiect `SymbolsTotalData` cu câmpul `total`.

---

## 🧱 Enumerări din definițiile Protobuf

Metoda nu folosește enumerări.

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Alegerea listei:** `selected_only=True` numără instrumentele din Market Watch, iar `False` numără toate instrumentele disponibile.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Concurență:** Metoda poate fi apelată din mai multe sarcini `asyncio` simultan.
* **Costul apelului:** Răspunsul conține doar totalul și este util pentru verificări rapide.
* **Tipul rezultatului:** `SymbolsTotalData` este un obiect Protobuf. Câmpul `total` se citește ca `int` în Python.

---

## 🔗 Exemple de utilizare

### 1) Numără instrumentele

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
        # Numără toate instrumentele
        data_all = await account.symbols_total(selected_only=False)
        print(f"Număr total de instrumente disponibile: {data_all.total}")

        # Numără instrumentele din Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Instrumente în Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Compară lista Market Watch cu lista completă

```python
async def compare_symbol_counts(account: MT5Account):
    """Compară totalul din Market Watch cu totalul disponibil."""
    # Citește totalurile
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistici despre instrumente:")
    print(f"  Total disponibile: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  În afara listei Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Exemplu de utilizare:
stats = await compare_symbol_counts(account)
```

### 3) Verifică dacă sunt disponibile instrumente

```python
async def has_symbols(account: MT5Account) -> bool:
    """Verifică dacă există instrumente disponibile."""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] Sunt disponibile {data.total} instrumente")
        return True
    else:
        print("[ATENȚIE] Nu sunt disponibile instrumente")
        return False

# Exemplu de utilizare:
if await has_symbols(account):
    print("Poți continua configurarea pentru tranzacționare")
```

### 4) Urmărește variația numărului de instrumente

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Urmărește modificările numărului de instrumente."""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] S-a adăugat un instrument în Market Watch. Total: {count}")
                else:
                    print(f"[-] S-a eliminat un instrument din Market Watch. Total: {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} instrumente")

            previous_count = count

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Verifică lista înainte de a o parcurge

```python
async def iterate_symbols_safe(account: MT5Account):
    """Verifică lista și citește instrumentele pe rând."""
    # Citește mai întâi totalul
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[ATENȚIE] Lista Market Watch este goală")
        return []

    print(f"[OK] Am găsit {data.total} instrumente")

    # Parcurge lista
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Exemplu de utilizare:
symbols = await iterate_symbols_safe(account)
print(f"Instrumente: {symbols}")
```

### 6) Calculează ponderea instrumentelor din Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calculează proporția instrumentelor din Market Watch."""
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

    print(f"\nUtilizarea listei Market Watch:")
    print(f"  Sunt selectate {used} din {total} instrumente ({usage_pct:.1f}%)")

    return result

# Exemplu de utilizare:
usage = await calculate_mw_usage(account)
```

### 7) Așteaptă încărcarea instrumentelor

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Așteaptă până când sunt disponibile suficiente instrumente."""
    import time
    start_time = time.time()

    print(f"Aștept cel puțin {min_symbols} instrumente...")

    while True:
        # Verifică termenul-limită
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Instrumentele nu s-au încărcat în {timeout_seconds} s")

        # Citește numărul de instrumente
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] S-au încărcat {count} instrumente")
            return count

        print(f"[INFO] Încă aștept. Sunt disponibile {count} instrumente.")
        await asyncio.sleep(check_interval)

# Exemplu de utilizare:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[EROARE] {e}")
```

### 8) Înregistrează statisticile în jurnal

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Înregistrează statisticile despre instrumente."""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTICI DESPRE INSTRUMENTE")
    logging.info("=" * 60)
    logging.info(f"Număr total de instrumente disponibile: {all_data.total}")
    logging.info(f"Instrumente în Market Watch: {mw_data.total}")
    logging.info(f"Instrumente în afara listei: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Exemplu de utilizare:
await log_symbol_statistics(account)
```

---

## Situații frecvente

### Verificare rapidă a numărului de instrumente

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Numără instrumentele din Market Watch."""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Verificarea încărcării instrumentelor

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Verifică dacă s-au încărcat instrumentele."""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Vezi și

* [symbol_params_many](./symbol_params_many.md) — citește parametrii mai multor instrumente într-un singur apel.
* [symbol_name](./symbol_name.md) — citește numele instrumentului după index.
* [symbol_exist](./symbol_exist.md) — verifică dacă instrumentul există.
* [symbol_select](./symbol_select.md) — adaugă sau scoate instrumentul din Market Watch.
