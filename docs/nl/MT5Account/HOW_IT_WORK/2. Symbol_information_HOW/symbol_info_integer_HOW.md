## symbol_info_integer — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je **integer-eigenschappen van een trading-symbool** kunt ophalen met de asynchrone low-level methode `symbol_info_integer()`.

De methode wordt gebruikt om symboolparameters te lezen die in MetaTrader als gehele getallen worden weergegeven: het aantal decimalen, spread, trading-modi en andere numerieke kenmerken.

Elke aanroep van de methode vraagt **één specifieke integer-eigenschap van één symbool** op.

---

## Methodesignatuur

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `symbol` — naam van het trading-symbool (bijv. `"EURUSD"`)
* `property` geeft aan **welke integer-eigenschap van het symbool** moet worden opgehaald
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* De methode geeft een object terug met de waarde van de integer-eigenschap

---

## 🧩 Codevoorbeeld — Digits en spread ophalen

```python
# Digits (aantal decimalen) ophalen
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Spread in points ophalen
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

In dit voorbeeld wordt `symbol_info_integer()` gebruikt om parameters op te halen die rechtstreeks van invloed zijn op prijsberekeningen en op de trading-condities van het symbool.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het aantal decimalen opvragen

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

* De symboolnaam wordt aan de methode doorgegeven
* Het tweede argument geeft het type integer-eigenschap aan (`SYMBOL_DIGITS`)
* De terminal geeft een antwoordobject met het resultaat terug

De numerieke waarde zelf bevindt zich in het veld `result.value`.

---

### 2️⃣ De opgehaalde waarde gebruiken

```python
print(f"Digits: {result.value}")
```

* `result.value` — het aantal decimalen
* Type van de waarde — `int`
* De waarde kan direct worden gebruikt in prijsberekeningen

In dit stadium vinden er geen aanvullende API-aanroepen plaats.

---

### 3️⃣ De spread opvragen

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

De methode wordt opnieuw aangeroepen voor hetzelfde symbool, maar met een andere eigenschap.

Belangrijk:

* Elke aanroep haalt **precies één eigenschap** op
* Waarden worden niet automatisch gecachet
* Elke eigenschap wordt met een afzonderlijke aanroep opgevraagd

---

### 4️⃣ Werken met de spread-waarde

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — de spread in points
* De waarde is een geheel getal
* Wordt direct gebruikt, zonder conversies

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_integer()` gebruikt als bron van integer-parameters van een trading-symbool.

De methode wordt afzonderlijk aangeroepen voor elke benodigde eigenschap, en alle logica voor het gebruik van de opgehaalde waarden blijft aan de kant van de aanroepende code.
