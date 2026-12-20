## symbol_info_double — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar en **numerisk egenskap för en trading-symbol** med den asynkrona lågnivåmetoden `symbol_info_double()`.

Metoden används för att läsa symbolparametrar som i MetaTrader representeras som flyttal: swaps, spreads, prissteg, minsta avstånd och andra trading-egenskaper.

Varje metodanrop begär **en specifik numerisk egenskap för en symbol**.

---

## Metodsignatur

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `symbol` — trading-symbolens namn (t.ex. `"GBPUSD"`)
* `property` anger **vilken numerisk egenskap för symbolen** som ska hämtas
* `deadline` och `cancellation_event` styr exekveringstiden
* Metoden returnerar ett objekt med den numeriska egenskapens värde

---

## 🧩 Kodexempel — Hämta swap-räntor för en symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Hämta long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hämta short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap för {symbol}:")
    print(f"  Lång: {long_swap_data.value:.2f}")
    print(f"  Kort: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

I detta exempel används `symbol_info_double()` för att hämta swap-värden för långa och korta positioner för en symbol.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Begära en numerisk symbolegenskap

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

I detta steg utförs ett asynkront anrop.

* Symbolnamnet skickas till metoden
* Det andra argumentet anger typen av numerisk egenskap
* En begäran till terminalen utförs

Resultatet är ett svarsobjekt som innehåller egenskapens värde.

---

### 2️⃣ Upprepat anrop för en annan egenskap

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metoden anropas igen, men med ett annat värde för `property`.

Viktigt:

* Varje anrop begär **exakt en egenskap**
* Värden cachas inte
* Varje parameter hämtas med en separat begäran

---

### 3️⃣ Extrahera det numeriska värdet

```python
long_swap_data.value
short_swap_data.value
```

Det returnerade objektet innehåller ett `value`-fält.

* Detta fält innehåller egenskapens numeriska värde
* Värdets typ är `float`

Efter att du extraherat `.value` kan du arbeta med talet som ett vanligt Python-värde.

---

### 4️⃣ Använda den hämtade datan

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

De hämtade värdena kombineras till ett dictionary.

Detta görs enbart för den anropande kodens bekvämlighet — metoden `symbol_info_double()`:

* Kombinerar inte egenskaper
* Tolkar inte värden
* Vet inte hur de kommer att användas

---

## Sammanfattning

I detta exempel används `symbol_info_double()` som en källa för numeriska parametrar för en trading-symbol.

Metoden anropas lika många gånger som antalet egenskaper som behöver hämtas, och all logik för behandling och kombination av data utförs på användarsidan.
