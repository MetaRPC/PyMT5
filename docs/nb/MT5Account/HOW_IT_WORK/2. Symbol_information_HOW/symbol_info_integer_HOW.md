## symbol_info_integer — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **heltallsegenskaper for et handelssymbol** med den asynkrone lavnivåmetoden `symbol_info_integer()`.

Metoden brukes til å lese symbolparametere som i MetaTrader er representert som heltall: antall desimalplasser, spread, handelsmoduser og andre numeriske kjennetegn.

Hvert metodekall ber om **én bestemt heltallsegenskap for ett symbol**.

---

## Metodesignatur

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `symbol` — navn på handelssymbolet (f.eks. `"EURUSD"`)
* `property` angir **hvilken heltallsegenskap for symbolet** som skal hentes
* `deadline` og `cancellation_event` styrer kjøretiden
* Metoden returnerer et objekt med verdien til heltallsegenskapen

---

## 🧩 Kodeeksempel — Hente digits og spread

```python
# Hent digits (desimalplasser)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Hent spread i punkter
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} punkter")
```

I dette eksempelet brukes `symbol_info_integer()` til å hente parametere som direkte påvirker prisberegninger og handelsvilkår for symbolet.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Be om antall desimalplasser

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

I dette steget utføres ett asynkront kall.

* Symbolnavnet sendes til metoden
* Det andre argumentet angir typen heltallsegenskap (`SYMBOL_DIGITS`)
* Terminalen returnerer et svarobjekt med resultatet

Selve tallverdien ligger i feltet `result.value`.

---

### 2️⃣ Bruke den hentede verdien

```python
print(f"Digits: {result.value}")
```

* `result.value` — antall desimalplasser
* Verditypen — `int`
* Verdien kan brukes direkte i prisberegninger

Det skjer ingen ekstra API-kall på dette stadiet.

---

### 3️⃣ Be om spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metoden kalles på nytt for samme symbol, men med en annen egenskap.

Viktig:

* Hvert kall henter **nøyaktig én egenskap**
* Verdier mellomlagres ikke automatisk
* Hver egenskap forespørres med et eget kall

---

### 4️⃣ Arbeide med spread-verdien

```python
print(f"Spread: {spread_result.value} punkter")
```

* `spread_result.value` — spread i punkter
* Verdien er et heltall
* Brukes direkte, uten konvertering

---

## Oppsummering

I dette eksempelet brukes `symbol_info_integer()` som kilde til heltallsparametere for handelssymbolet.

Metoden kalles separat for hver egenskap som trengs, og all logikk for å bruke de hentede verdiene blir på siden til den kallende koden.
