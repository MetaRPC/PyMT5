## symbol_info_integer — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **heltalsegenskaper för en trading-symbol** med den asynkrona lågnivåmetoden `symbol_info_integer()`.

Metoden används för att läsa symbolparametrar som i MetaTrader representeras som heltal: antal decimaler, spread, trading-lägen och andra numeriska egenskaper.

Varje metodanrop begär **en specifik heltalsegenskap för en symbol**.

---

## Metodsignatur

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `symbol` — trading-symbolens namn (t.ex. `"EURUSD"`)
* `property` anger **vilken heltalsegenskap för symbolen** som ska hämtas
* `deadline` och `cancellation_event` styr exekveringstiden
* Metoden returnerar ett objekt med heltalsegenskapens värde

---

## 🧩 Kodexempel — Hämta digits och spread

```python
# Hämta digits (antal decimaler)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Hämta spread i points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

I detta exempel används `symbol_info_integer()` för att hämta parametrar som direkt påverkar prisberäkningar och symbolens trading-villkor.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Begära antal decimaler

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

I detta steg utförs ett asynkront anrop.

* Symbolnamnet skickas till metoden
* Det andra argumentet anger typen av heltalsegenskap (`SYMBOL_DIGITS`)
* Terminalen returnerar ett svarsobjekt med resultatet

Själva det numeriska värdet finns i fältet `result.value`.

---

### 2️⃣ Använda det hämtade värdet

```python
print(f"Digits: {result.value}")
```

* `result.value` — antal decimaler
* Värdets typ — `int`
* Värdet kan användas direkt i prisberäkningar

Inga ytterligare API-anrop sker i detta skede.

---

### 3️⃣ Begära spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metoden anropas igen för samma symbol, men med en annan egenskap.

Viktigt:

* Varje anrop hämtar **exakt en egenskap**
* Värden cachas inte automatiskt
* Varje egenskap begärs med ett separat anrop

---

### 4️⃣ Att arbeta med spread-värdet

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread i points
* Värdet är ett heltal
* Används direkt, utan konverteringar

---

## Sammanfattning

I detta exempel används `symbol_info_integer()` som en källa för heltalsparametrar för en trading-symbol.

Metoden anropas separat för varje egenskap som behövs, och all logik för att använda de hämtade värdena ligger kvar på den anropande kodens sida.
