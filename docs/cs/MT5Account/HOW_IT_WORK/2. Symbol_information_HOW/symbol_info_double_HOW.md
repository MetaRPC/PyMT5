## symbol_info_double — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **číselnou vlastnost obchodního symbolu** pomocí nízkoúrovňové asynchronní metody `symbol_info_double()`.

Metoda se používá ke čtení parametrů symbolu, které jsou v MetaTraderu reprezentovány jako čísla s plovoucí desetinnou čárkou: swapy, spready, cenový krok, minimální vzdálenosti a další obchodní charakteristiky.

Každé volání metody vyžádá **jednu konkrétní číselnou vlastnost jednoho symbolu**.

---

## Signatura metody

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `symbol` — název obchodního symbolu (např. `"GBPUSD"`)
* `property` určuje, **kterou číselnou vlastnost symbolu** získat
* `deadline` a `cancellation_event` řídí dobu provádění
* Metoda vrací objekt s hodnotou číselné vlastnosti

---

## 🧩 Příklad kódu — Získání swap sazeb pro symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Získat long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Získat short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pro {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

V tomto příkladu se `symbol_info_double()` používá k získání hodnot swapu pro long a short pozice jednoho symbolu.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Požadavek na číselnou vlastnost symbolu

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

V tomto kroku se provede jedno asynchronní volání.

* Název symbolu je předán metodě
* Druhý argument určuje typ číselné vlastnosti
* Provede se požadavek na terminál

Výsledkem je objekt odpovědi obsahující hodnotu vlastnosti.

---

### 2️⃣ Opakované volání pro jinou vlastnost

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metoda je volána znovu, ale s jinou hodnotou `property`.

Důležité:

* Každé volání vyžádá **přesně jednu vlastnost**
* Hodnoty se neukládají do mezipaměti
* Každý parametr se získá samostatným požadavkem

---

### 3️⃣ Získání číselné hodnoty

```python
long_swap_data.value
short_swap_data.value
```

Vrácený objekt obsahuje pole `value`.

* Toto pole uchovává hodnotu číselné vlastnosti
* Typ hodnoty je `float`

Po získání `.value` můžete s číslem pracovat jako s běžnou hodnotou v Pythonu.

---

### 4️⃣ Použití získaných dat

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Získané hodnoty se spojí do slovníku.

To se dělá výhradně pro pohodlí volajícího kódu — metoda `symbol_info_double()`:

* Vlastnosti nespojuje
* Hodnoty neinterpretuje
* Neví, jak budou použity

---

## Shrnutí

V tomto příkladu se `symbol_info_double()` používá jako zdroj číselných parametrů obchodního symbolu.

Metoda se volá tolikrát, kolik vlastností je třeba získat, a veškerá logika zpracování a spojování dat se provádí na straně uživatele.
