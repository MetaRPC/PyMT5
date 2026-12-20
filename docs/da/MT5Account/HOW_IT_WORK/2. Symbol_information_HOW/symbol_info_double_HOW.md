## symbol_info_double — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter en **numerisk egenskab for et handelssymbol** ved hjælp af den lav-niveau asynkrone metode `symbol_info_double()`.

Metoden bruges til at læse symbolparametre, der i MetaTrader er repræsenteret som kommatal: swaps, spreads, prisstep, minimumsafstande og andre handelskarakteristika.

Hvert metodekald anmoder om **én bestemt numerisk egenskab for ét symbol**.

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

Nøglepunkter:

* Metoden er asynkron og skal kaldes med `await`
* `symbol` — navnet på handelssymbolet (f.eks. `"GBPUSD"`)
* `property` angiver, **hvilken numerisk egenskab af symbolet** der skal hentes
* `deadline` og `cancellation_event` styrer udførelsestiden
* Metoden returnerer et objekt med værdien af den numeriske egenskab

---

## 🧩 Kodeeksempel — hentning af swap-satser for et symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Hent long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hent short swap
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

I dette eksempel bruges `symbol_info_double()` til at hente swap-værdier for long- og short-positioner for ét symbol.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Anmodning om en numerisk symbolegenskab

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

På dette trin udføres ét asynkront kald.

* Symbolnavnet sendes til metoden
* Det andet argument angiver typen af den numeriske egenskab
* En anmodning til terminalen udføres

Resultatet er et svar-objekt, der indeholder egenskabens værdi.

---

### 2️⃣ Gentaget kald for en anden egenskab

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metoden kaldes igen, men med en anden `property`-værdi.

Vigtigt:

* Hvert kald anmoder om **præcis én egenskab**
* Værdier caches ikke
* Hver parameter hentes med en separat anmodning

---

### 3️⃣ Udtrækning af den numeriske værdi

```python
long_swap_data.value
short_swap_data.value
```

Det returnerede objekt indeholder feltet `value`.

* Dette felt rummer egenskabens numeriske værdi
* Værditypen er `float`

Efter udtrækning af `.value` kan du arbejde med tallet som en almindelig Python-værdi.

---

### 4️⃣ Brug af de hentede data

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

De hentede værdier kombineres i en dictionary.

Dette gøres udelukkende af hensyn til den kaldende kodes bekvemmelighed — metoden `symbol_info_double()`:

* Kombinerer ikke egenskaber
* Fortolker ikke værdier
* Ved ikke, hvordan de vil blive brugt

---

## Opsummering

I dette eksempel bruges `symbol_info_double()` som en kilde til numeriske parametre for et handelssymbol.

Metoden kaldes lige så mange gange, som der er egenskaber at hente, og al logik til behandling og kombination af data udføres på brugerens side.
