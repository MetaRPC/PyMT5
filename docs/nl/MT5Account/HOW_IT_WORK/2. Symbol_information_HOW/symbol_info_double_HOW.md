## symbol_info_double — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je een **numerieke eigenschap van een trading-symbool** kunt ophalen met de asynchrone low-level methode `symbol_info_double()`.

De methode wordt gebruikt om symboolparameters te lezen die in MetaTrader als drijvendekommagetallen worden weergegeven: swaps, spreads, prijsstap, minimumafstanden en andere trading-kenmerken.

Elke aanroep van de methode vraagt **één specifieke numerieke eigenschap van één symbool** op.

---

## Methodesignatuur

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `symbol` — naam van het trading-symbool (bijv. `"GBPUSD"`)
* `property` geeft aan **welke numerieke eigenschap van het symbool** moet worden opgehaald
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* De methode geeft een object terug met de waarde van de numerieke eigenschap

---

## 🧩 Codevoorbeeld — Swap-tarieven voor een symbool ophalen

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Long swap ophalen
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short swap ophalen
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap voor {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

In dit voorbeeld wordt `symbol_info_double()` gebruikt om de swap-waarden voor long- en short-posities van één symbool op te halen.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Een numerieke symbooleigenschap opvragen

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

* De symboolnaam wordt aan de methode doorgegeven
* Het tweede argument geeft het type numerieke eigenschap aan
* Er wordt een verzoek aan de terminal uitgevoerd

Het resultaat is een antwoordobject dat de waarde van de eigenschap bevat.

---

### 2️⃣ Herhaalde aanroep voor een andere eigenschap

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

De methode wordt opnieuw aangeroepen, maar met een andere `property`-waarde.

Belangrijk:

* Elke aanroep vraagt **precies één eigenschap** op
* Waarden worden niet gecachet
* Elke parameter wordt met een afzonderlijk verzoek opgehaald

---

### 3️⃣ De numerieke waarde uitlezen

```python
long_swap_data.value
short_swap_data.value
```

Het teruggegeven object bevat een veld `value`.

* Dit veld bevat de waarde van de numerieke eigenschap
* Het type van de waarde is `float`

Na het uitlezen van `.value` kun je met het getal werken als een gewone Python-waarde.

---

### 4️⃣ De opgehaalde gegevens gebruiken

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

De opgehaalde waarden worden gecombineerd in een dictionary.

Dit gebeurt uitsluitend voor het gemak van de aanroepende code — de methode `symbol_info_double()`:

* Combineert geen eigenschappen
* Interpreteert geen waarden
* Weet niet hoe ze zullen worden gebruikt

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_double()` gebruikt als bron van numerieke parameters van een trading-symbool.

De methode wordt zo vaak aangeroepen als er eigenschappen moeten worden opgehaald, en alle logica voor verwerking en het combineren van gegevens wordt aan de gebruikerskant uitgevoerd.
