# Citirea cotației complete (`get_price_info`)

> **Metodă MT5Sugar:** returnează Bid, Ask, spread și ora cotației într-un singur apel.

**Informații despre API**

* **Method:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Rezultat:** obiect `PriceInfo` cu câmpurile `bid`, `ask`, `spread`, `time` și `symbol`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Numele simbolului. Dacă lipsește, se folosește simbolul implicit. |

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

- Citește ultimul tick disponibil de la terminalul MT5.
- Calculează spreadul din cotațiile aceluiași tick.
- Reunește câmpurile într-un obiect `PriceInfo`.
- Folosește simbolul implicit dacă nu primește unul explicit.

**Caracteristici:**

- Ridică `ValueError` dacă nu există nici simbol explicit, nici simbol implicit.
- Rezultatul descrie cotația disponibilă la momentul citirii.
- Spreadul este calculat ca diferență de preț, în unități de preț.

---

## ⚡ Implementare

```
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

1. MT5Sugar stabilește simbolul sau ridică `ValueError` dacă acesta lipsește.
2. MT5Service citește tickul prin MT5Account.
3. MT5Account trimite cererea gRPC către terminal.
4. MT5Sugar construiește obiectul `PriceInfo` și calculează spreadul.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:529`
- MT5Service: `src/pymt5/mt5_service.py:560`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1165`

---

## Când se folosește

**Folosește `get_price_info()` când:**

- Ai nevoie de Bid, Ask, spread și ora aceluiași tick.
- Construiești un sistem de monitorizare a prețurilor.
- Vrei să jurnalizezi cotația împreună cu ora tickului.
- Vrei toate câmpurile printr-un singur apel.

**Metode pentru alte tipuri de citire:**

- Pentru un singur preț, folosește `get_bid()` sau `get_ask()`.
- Pentru diferența dintre prețuri, folosește `get_spread()`.
- Pentru un flux de tickuri, folosește `MT5Service.stream_ticks()`.

---

## 🔗 Exemple

### Exemplul 1. Citirea cotației

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația simbolului implicit
    price = await sugar.get_price_info()

    print(f"Simbol: {price.symbol}")
    print(f"Preț Bid: {price.bid}")
    print(f"Preț Ask: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Ora tickului: {price.time}")

    await sugar.disconnect()

# Exemplu de rezultat:
# Simbol: EURUSD
# Preț Bid: 1.08432
# Preț Ask: 1.08445
# Spread: 0.00013
# Ora tickului: 2026-02-03 14:23:15
```

### Exemplul 2. Citirea cotațiilor pentru mai multe simboluri

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Citește câte o cotație pentru fiecare simbol
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"Spread EURUSD: {eurusd.spread:.5f}")
    print(f"Spread GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Exemplul 3. Jurnalizarea cotațiilor

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Înregistrează câte o cotație la fiecare cinci secunde
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Greșeli frecvente

**1. Omiterea simbolului implicit**
```python
# MT5Sugar este creată fără simbol implicit
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Ridică ValueError
```

Transmite simbolul la apel sau configurează o valoare implicită.
```python
# Opțiunea 1. Configurează simbolul implicit
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opțiunea 2. Transmite simbolul la apel
price = await sugar.get_price_info("EURUSD")
```

**2. Refolosirea unei cotații vechi**
```python
# Obiectul păstrează cotația citită la momentul apelului
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Afișează valoarea reținută înainte de pauză
```

Citește din nou cotația când ai nevoie de o valoare actualizată.
```python
# Cere ultima cotație disponibilă
price = await sugar.get_price_info()
print(price.bid)  # Bid din noua citire
```

---

## Recomandări de utilizare

**Calculează valori derivate din același tick**

```python
price = await sugar.get_price_info()

# Calculează prețul median, spreadul relativ și vechimea cotației
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100 if price.bid > 0 else None
age = datetime.now() - price.time
```

**Compară spreadul cu un prag ales**

```python
price = await sugar.get_price_info()

# Verifică dacă spreadul depășește pragul
if price.spread > 0.0005:  # Cinci pips pentru EURUSD
    print(f"ATENȚIE: Spread peste prag ({price.spread})")
```

**Formatează cotația după precizia simbolului**

```python
# Citește cotația și proprietățile simbolului
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar.get_symbol_info("EURUSD")

# Formatează Bid cu numărul de zecimale al simbolului
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Vezi și

- [get_bid](get_bid.md) — citește prețul Bid.
- [get_ask](get_ask.md) — citește prețul Ask.
- [get_spread](get_spread.md) — citește diferența dintre Ask și Bid.
- [wait_for_price](wait_for_price.md) — citește cotația cu termen de așteptare configurabil.
