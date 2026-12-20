# Kontrola, zda je symbol synchronizovaný

> **Požadavek:** kontrola, zda jsou data symbolu synchronizovaná se serverem.

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_is_synchronized(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolIsSynchronized` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Kontrola, zda jsou tržní data symbolu aktuálně synchronizovaná se serverem brokera.
* **Proč to potřebujete.** Zajistíte, že symbol má platná a aktuální data, než se dotážete na ceny nebo zadáte pokyny.
* **Kdy použít.** Po výběru symbolu, před čtením dat ticku nebo při ověřování dostupnosti symbolu.

---

## 🎯 Účel

Použijte ji pro ověření dostupnosti dat symbolu:

* Kontrola stavu synchronizace symbolu před obchodováním
* Validace dat symbolu po zavolání `symbol_select()`
* Zajištění, že data ticku jsou aktuální a platná
* Diagnostika chybějících nebo zastaralých tržních dat
* Implementace logiky opakování pro výběr symbolu
* Ověření konektivity symbolu před operacemi

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_is_synchronized - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Signatura metody

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Zpráva požadavku:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (povinné)         | Název symbolu ke kontrole                               |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                      |

---

## ⬆️ Výstup

| Pole           | Typ    | Typ v Pythonu | Popis                                      |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, pokud jsou data symbolu synchronizovaná |

**Návratová hodnota:** Metoda vrací objekt `SymbolIsSynchronizedData` s booleovským polem `synchronized`.

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do vypršení časového limitu serveru).
* **Přístup k hodnotě:** Vrácený objekt má pole `.synchronized` (nikoli `.is_synchronized`).
* **Výběr symbolu:** Pokud je `synchronized` `False`, zavolejte `symbol_select(symbol, True)` pro přidání symbolu do Market Watch.
* **Zpoždění synchronizace:** Po výběru symbolu může synchronizace trvat 1–2 sekundy.
* **Logika opakování:** Při čekání na synchronizaci implementujte polling se zpožděními.
* **Závislost dat ticku:** Pokud není symbol synchronizovaný, `symbol_info_tick()` může vracet nulové nebo zastaralé hodnoty.
* **Není to chyba:** Vrácení `False` je normální stav, nikoli chybová podmínka.

---

## 🔗 Příklady použití

### 1) Kontrola, zda je symbol synchronizovaný

```python

# Kontrola stavu synchronizace
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol je synchronizovaný")
else:
    print("Symbol NENÍ synchronizovaný")
```

### 2) Zajištění synchronizace symbolu před získáním ticku

```python

async def get_synchronized_tick(account, symbol: str):
    """Získá data ticku pouze tehdy, je-li symbol synchronizovaný"""

    # Kontrola synchronizace
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} není synchronizovaný, vybírám...")

        # Výběr symbolu
        await account.symbol_select(symbol, True)

        # Chvilkové čekání na synchronizaci
        import asyncio
        await asyncio.sleep(1)

        # Opětovná kontrola
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Nepodařilo se synchronizovat {symbol}")

    # Nyní je bezpečné získat tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Použití
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Čekání na synchronizaci s timeoutem

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Čeká na synchronizaci symbolu s timeoutem"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Kontrola aktuálního stavu
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronizován")
            return True

        # Kontrola timeoutu
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout při čekání na synchronizaci {symbol}")
            return False

        # Čekání před další kontrolou
        await asyncio.sleep(check_interval)

# Použití
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Připraveno k obchodování")
else:
    print("Symbol není k dispozici")
```

### 4) Hromadná kontrola více symbolů

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Kontrola stavu synchronizace pro více symbolů"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Chyba při kontrole {symbol}: {e}")
            results[symbol] = False

    # Zobrazení výsledků
    print(f"{'Symbol':<10} {'Stav':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronizováno" if is_synced else "Nesynchronizováno"
        print(f"{symbol:<10} {status:<15}")

    return results

# Použití
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Výběr a čekání na synchronizaci

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Vybere symbol a počká na synchronizaci"""

    # Nejprve kontrola, zda už není synchronizovaný
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} je již synchronizován")
        return True

    # Výběr symbolu
    print(f"Vybírám {symbol}...")
    await account.symbol_select(symbol, True)

    # Opakování s exponenciálním backoffem
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronizován po {attempt + 1}. pokusu")
            return True

        print(f"Pokus {attempt + 1}/{max_retries}: stále čekám...")

    print(f"Nepodařilo se synchronizovat {symbol} po {max_retries} pokusech")
    return False

# Použití
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Kontrola synchronizace s parametrem timeoutu

```python
from datetime import datetime, timedelta, timezone

# Nastavení deadline pro volání
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol je synchronizovaný")
    else:
        print("Symbol vyžaduje synchronizaci")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

### 7) Validace před obchodní operací

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Kompletní kontrola, že je symbol připraven k obchodování.
    Vrací True pouze tehdy, pokud symbol existuje, je vybraný a synchronizovaný.
    """

    # Krok 1: Kontrola, zda symbol existuje
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} neexistuje")
        return False
    print(f"Symbol existuje")

    # Krok 2: Kontrola, zda je vybraný
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol není vybraný, přidávám do Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Krok 3: Kontrola synchronizace
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Čekám na synchronizaci...")

        # Čekání až 5 sekund
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} se nepodařilo synchronizovat")
            return False

    print(f"Symbol {symbol} je připraven k obchodování")
    return True

# Použití
if await validate_symbol_ready(account, "EURUSD"):
    # Bezpečné zadávat pokyny
    print("Pokračuji s obchodem...")
else:
    print("Nelze obchodovat - symbol není připraven")
```

---

## 📚 Související

* [symbol_select](./symbol_select.md) - Výběr/zrušení výběru symbolu v Market Watch
* [symbol_exist](./symbol_exist.md) - Kontrola, zda symbol existuje
* [symbol_info_tick](./symbol_info_tick.md) - Získání aktuálních dat ticku (vyžaduje synchronizovaný symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Získání vlastností symbolu typu integer
