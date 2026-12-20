## symbol_info_double — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter en **numerisk egenskap for et handelssymbol** med den asynkrone lavnivåmetoden `symbol_info_double()`.

Metoden brukes til å lese symbolparametere som i MetaTrader er representert som flyttall: swap, spread, prissteg, minste avstander og andre handelskjennetegn.

Hvert metodekall ber om **én bestemt numerisk egenskap for ett symbol**.

---

## Metodesignatur

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `symbol` — navn på handelssymbolet (f.eks. `"GBPUSD"`)
* `property` angir **hvilken numerisk egenskap for symbolet** som skal hentes
* `deadline` og `cancellation_event` styrer kjøretiden
* Metoden returnerer et objekt med verdien til den numeriske egenskapen

---

## 🧩 Kodeeksempel — Hente swap-satser for et symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Hent long-swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hent short-swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

I dette eksempelet brukes `symbol_info_double()` til å hente swap-verdier for long- og short-posisjoner for ett symbol.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Be om numerisk symbolegenskap

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

I dette steget utføres ett asynkront kall.

* Symbolnavnet sendes til metoden
* Det andre argumentet angir typen numerisk egenskap
* En forespørsel til terminalen utføres

Resultatet er et svarobjekt som inneholder egenskapsverdien.

---

### 2️⃣ Nytt kall for en annen egenskap

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metoden kalles på nytt, men med en annen verdi for `property`.

Viktig:

* Hvert kall ber om **nøyaktig én egenskap**
* Verdier mellomlagres ikke
* Hver parameter hentes med en egen forespørsel

---

### 3️⃣ Hente ut tallverdien

```python
long_swap_data.value
short_swap_data.value
```

Det returnerte objektet inneholder feltet `value`.

* Dette feltet holder verdien til den numeriske egenskapen
* Verditypen er `float`

Etter at `.value` er hentet ut, kan du arbeide med tallet som en vanlig Python-verdi.

---

### 4️⃣ Bruke de hentede dataene

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

De hentede verdiene samles i en ordbok.

Dette gjøres bare for at den kallende koden skal ha det enklere — metoden `symbol_info_double()`:

* kombinerer ikke egenskaper
* tolker ikke verdier
* vet ikke hvordan de skal brukes

---

## Oppsummering

I dette eksempelet brukes `symbol_info_double()` som kilde til numeriske parametere for handelssymbolet.

Metoden kalles like mange ganger som det trengs å hente egenskaper, og all logikk for behandling og sammenslåing av data utføres på brukersiden.
