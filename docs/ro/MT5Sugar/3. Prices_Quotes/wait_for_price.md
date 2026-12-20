# Citirea unei cotații cu termen de așteptare (`wait_for_price`)

> **Metodă MT5Sugar:** încearcă să citească o cotație disponibilă în limita timpului configurat.

**Informații despre API**

* **Method:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Rezultat:** un obiect `PriceInfo` dacă citirea reușește.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Numele simbolului. Dacă lipsește, se folosește simbolul implicit. |
| `timeout` | `float` | Nu | `5.0` | Timpul maxim de așteptare, în secunde. |

---

## Valoare returnată

| Câmp | Tip | Descriere |
|-------|------|-------------|
| `symbol` | `str` | Numele simbolului. |
| `bid` | `float` | Cotația Bid, de referință la vânzare. |
| `ask` | `float` | Cotația Ask, de referință la cumpărare. |
| `spread` | `float` | Diferența `ask - bid`, în unități de preț. |
| `time` | `datetime` | Ora tickului. |

---

## 🏛️ Comportament

**Ce face metoda:**

- Cere ultima cotație disponibilă printr-un singur apel la `get_price_info()`.
- Limitează durata apelului prin `asyncio.timeout()`.
- Ridică `TimeoutError` dacă citirea nu se încheie în timpul alocat.
- Returnează un obiect `PriceInfo` la succes.

**Caracteristici:**

- Ridică `ValueError` dacă nu există nici simbol explicit, nici simbol implicit.
- Poate returna ultima cotație cunoscută, inclusiv una mai veche.
- Timpul implicit de așteptare este de cinci secunde.
- Pentru a evalua vechimea cotației, consultă `price.time`.

---

## ⚡ Implementare

```
MT5Sugar.wait_for_price()
    ↓ limitează durata apelului
MT5Sugar.get_price_info()
    ↓ apelează
MT5Service.get_symbol_tick()
    ↓ apelează
MT5Account.symbol_info_tick()
    ↓ trimite cererea gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar apelează `get_price_info()` în contextul `asyncio.timeout()`.
2. Dacă apelul reușește în timpul alocat, returnează obiectul `PriceInfo`.
3. La expirarea termenului, ridică `TimeoutError` cu simbolul și timpul alocat.
4. Alte erori ale citirii sunt transmise apelantului.

**Fișier relevant**

- MT5Sugar: `src/pymt5/mt5_sugar.py:544`
- Metoda apelată, `get_price_info()`: `src/pymt5/mt5_sugar.py:529`

---

## Când se folosește

**Folosește `wait_for_price()` când:**

- La pornire, vrei să verifici dacă o cerere de cotație reușește.
- Vrei să vezi dacă terminalul poate furniza o cotație pentru simbol.
- Ai nevoie de un timp maxim de așteptare pentru apel.
- Construiești o secvență de inițializare cu tratarea erorilor.

**Metode și verificări conexe:**

- Pentru citirea obișnuită a ultimei cotații, folosește `get_price_info()`.
- Pentru actualizări continue, folosește `MT5Service.stream_ticks()`.
- Pentru prospețimea datelor, verifică ora tickului din răspuns.

---

## 🔗 Exemple

### Exemplul 1. Verificarea citirii după conectare

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Alocă cel mult zece secunde citirii
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Cotație primită. Preț Bid: {price.bid}")

    except TimeoutError as e:
        print(f"Citirea cotației a expirat: {e}")
        await sugar.disconnect()
        return

    # Continuă procesarea după citirea cotației
    await sugar.disconnect()
```

### Exemplul 2. Verificarea cotațiilor pentru mai multe simboluri

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: cotație primită (Bid: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: citirea a expirat")

    await sugar.disconnect()
```

### Exemplul 3. Reîncercări cu termene de așteptare progresive

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Cotație primită la încercarea {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Încercarea {attempt + 1} a expirat")
            timeout *= 2  # Dublează timpul alocat următoarei citiri

            if attempt == max_attempts - 1:
                print("Toate încercările au expirat")

    await sugar.disconnect()
```

---

## Greșeli frecvente

**1. Alegerea unui termen prea scurt**
```python
# Un termen scurt poate expira pe o conexiune mai lentă
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Citirea poate expira chiar dacă legătura funcționează
    pass
```

Alege termenul în funcție de latența rețelei și de timpul de răspuns al terminalului.
```python
# Lasă suficient timp pentru cererea către terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**2. Folosirea termenului de așteptare pentru a deduce programul pieței**
```python
# O citire poate reuși cu ultima cotație disponibilă și în afara sesiunii
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Expirarea indică doar că citirea nu s-a încheiat la timp
    pass
```

Consultă separat programul de tranzacționare al simbolului.
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Cotația nu a fost primită în timpul alocat")
```

**3. Omiterea tratării excepției `TimeoutError`**
```python
# Apel fără tratarea expirării
price = await sugar.wait_for_price(timeout=3.0)  # Poate ridica TimeoutError
```

Tratează expirarea în funcție de logica aplicației.
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Înregistrează expirarea în jurnalul aplicației
    logger.error(f"Citirea cotației a expirat: {e}")
```

---

## Recomandări de utilizare

**Verifică citirea cotațiilor după conectare**
```python
await sugar.quick_connect("YourBroker-Demo")

# Verifică dacă terminalul răspunde la cererea de cotație
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Cotație primită de la terminal")
except TimeoutError:
    print("Conexiunea a fost stabilită, dar citirea cotației a expirat")
```

**Urmărește disponibilitatea răspunsului la citire**
```python
# Verifică dacă cererea se încheie înainte de termen
try:
    await sugar.wait_for_price(timeout=2.0)
    quote_received = True
except TimeoutError:
    quote_received = False

print("Cotație primită" if quote_received else "Citirea cotației a expirat")
```

**Selectează simbolul înainte de citire**
```python
# Adaugă simbolul în Market Watch prin interfața MT5Service
symbol = "EURUSD"
if not await service.symbol_select(symbol, True):
    raise RuntimeError(f"Selectarea simbolului {symbol} a eșuat")

# Citește cotația după ce selectarea a reușit
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol}: cotație primită")
except TimeoutError:
    print(f"{symbol}: citirea cotației a expirat")
```

---

## 📚 Vezi și

- [get_price_info](get_price_info.md) — citește ultima cotație disponibilă.
- [get_bid](get_bid.md) — citește prețul Bid.
- [get_ask](get_ask.md) — citește prețul Ask.
- [get_spread](get_spread.md) — citește diferența dintre Ask și Bid.
