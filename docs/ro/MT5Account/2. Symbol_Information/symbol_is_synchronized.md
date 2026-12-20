# Verificarea sincronizării unui instrument

> Verifică dacă datele instrumentului sunt sincronizate cu serverul.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_is_synchronized(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolIsSynchronized` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Verifică dacă datele de piață ale instrumentului sunt sincronizate cu serverul brokerului.
* **De ce e utilă.** Poți verifica starea datelor înainte de a citi prețurile sau de a trimite ordine.
* **Când o folosești.** După selectarea instrumentului, înainte de citirea cotațiilor sau la verificarea disponibilității.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* verifica sincronizarea instrumentului înainte de tranzacționare;
* verifica datele după apelarea `symbol_select()`;
* confirma că terminalul poate furniza cotații actualizate;
* investiga lipsa datelor sau cotațiile vechi;
* repeta verificarea după selectarea instrumentului;
* verifica disponibilitatea datelor înaintea unei operațiuni.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_is_synchronized— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Mesajul cererii:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Mesajul răspunsului:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului de verificat |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)               |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

---

## ⬆️ Rezultat

| Câmp           | Tip    | Tip în Python | Descriere                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool` | `True` dacă datele instrumentului sunt sincronizate |

**Valoare returnată:** Metoda returnează un obiect `SymbolIsSynchronizedData`, cu valoarea logică în câmpul `synchronized`.

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Acces la rezultat:** Citește atributul `.synchronized` al obiectului returnat.
* **Selectarea instrumentului:** Dacă `synchronized` este `False`, adaugă instrumentul în Market Watch cu `symbol_select(symbol, True)`.
* **Întârziere:** După selectare, sincronizarea poate dura una sau două secunde.
* **Verificări repetate:** Așteaptă puțin între verificări.
* **Cotații:** Până la sincronizare, `symbol_info_tick()` poate returna valori zero sau date vechi.
* **Stare normală:** `False` arată că datele încă nu sunt sincronizate.

---

## 🔗 Exemple de utilizare

### 1) Verifică dacă instrumentul este sincronizat

```python

# Verifică starea sincronizării
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Instrumentul este sincronizat")
else:
    print("Instrumentul nu este sincronizat")
```

### 2) Verifică sincronizarea înainte de citirea cotației

```python

async def get_synchronized_tick(account, symbol: str):
    """Citește cotația după ce instrumentul s-a sincronizat."""

    # Verifică sincronizarea
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Instrumentul {symbol} nu este sincronizat. Îl selectez...")

        # Selectează instrumentul
        await account.symbol_select(symbol, True)

        # Lasă timp pentru sincronizare
        import asyncio
        await asyncio.sleep(1)

        # Verifică din nou
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Instrumentul {symbol} nu s-a sincronizat")

    # Citește cotația după sincronizare
    tick = await account.symbol_info_tick(symbol)
    return tick

# Exemplu de utilizare
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Preț de vânzare (Bid): {tick.bid}, preț de cumpărare (Ask): {tick.ask}")
```

### 3) Așteaptă sincronizarea cu termen-limită

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Așteaptă sincronizarea până la termenul stabilit."""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Verifică starea curentă
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"Instrumentul {symbol} este sincronizat")
            return True

        # Verifică termenul-limită
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timpul de așteptare pentru sincronizarea instrumentului {symbol} a expirat")
            return False

        # Așteaptă înainte să verifici din nou
        await asyncio.sleep(check_interval)

# Exemplu de utilizare
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Instrumentul este pregătit pentru tranzacționare")
else:
    print("Instrumentul nu este disponibil")
```

### 4) Verifică mai multe instrumente

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Verifică sincronizarea mai multor instrumente."""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Eroare la verificarea instrumentului {symbol}: {e}")
            results[symbol] = False

    # Afișează rezultatele
    print(f"{'Simbol':<10} {'Stare':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Sincronizat" if is_synced else "Nesincronizat"
        print(f"{symbol:<10} {status:<15}")

    return results

# Exemplu de utilizare
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Selectează instrumentul și așteaptă sincronizarea

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Selectează instrumentul și așteaptă ca datele să se sincronizeze."""

    # Verifică dacă instrumentul este deja sincronizat
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"Instrumentul {symbol} este deja sincronizat")
        return True

    # Selectează instrumentul
    print(f"Selectez instrumentul {symbol}...")
    await account.symbol_select(symbol, True)

    # Repetă verificarea, crescând pauza cu 0,5 secunde la fiecare încercare
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0,5 s, 1 s, 1,5 s, 2 s, 2,5 s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"Instrumentul {symbol} s-a sincronizat la încercarea {attempt + 1}")
            return True

        print(f"Încercarea {attempt + 1}/{max_retries}: sincronizarea este încă în curs...")

    print(f"Instrumentul {symbol} nu s-a sincronizat după {max_retries} încercări")
    return False

# Exemplu de utilizare
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Cotație Bid/Ask: {tick.bid}/{tick.ask}")
```

### 6) Verifică sincronizarea cu termen-limită

```python
from datetime import datetime, timedelta, timezone

# Stabilește termenul-limită pentru apel
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Instrumentul este sincronizat")
    else:
        print("Instrumentul trebuie sincronizat")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 7) Verifică instrumentul înainte de tranzacționare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Verifică instrumentul înainte de a plasa un ordin.
    Returnează True doar dacă instrumentul există, este selectat și este sincronizat.
    """

    # Pasul 1: verifică dacă instrumentul există
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Instrumentul {symbol} nu există")
        return False
    print(f"Instrumentul există")

    # Pasul 2: verifică dacă instrumentul este selectat
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Instrumentul nu este selectat. Îl adaug în Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Pasul 3: verifică sincronizarea
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Aștept sincronizarea...")

        # Așteaptă cel mult 5 secunde
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Instrumentul {symbol} nu s-a sincronizat")
            return False

    print(f"Instrumentul {symbol} este pregătit pentru tranzacționare")
    return True

# Exemplu de utilizare
if await validate_symbol_ready(account, "EURUSD"):
    # Poți trece la plasarea ordinelor
    print("Continui cu tranzacția...")
else:
    print("Instrumentul nu este pregătit pentru tranzacționare")
```

---

## 📚 Vezi și

* [symbol_select](./symbol_select.md) — adaugă sau scoate instrumentul din Market Watch.
* [symbol_exist](./symbol_exist.md) — verifică dacă instrumentul există.
* [symbol_info_tick](./symbol_info_tick.md) — citește ultima cotație a unui instrument sincronizat.
* [symbol_info_integer](./symbol_info_integer.md) — citește proprietățile întregi ale instrumentului.
