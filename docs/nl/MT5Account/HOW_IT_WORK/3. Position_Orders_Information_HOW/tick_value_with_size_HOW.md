## tick_value_with_size — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `tick_value_with_size()` gebruikt om **de tick value en tick size van een instrument** op te halen en deze gegevens te gebruiken om **de acceptabele Stop Loss-afstand te berekenen** voor een gegeven maximaal verlies.

De methode wordt gebruikt als bron van de marktparameters van een instrument, terwijl alle risicoberekeningen aan de kant van de gebruikerscode worden uitgevoerd.

---

## Methodesignatuur

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon en wordt met `await` aangeroepen
* accepteert een lijst van symbolen (ook als er maar één nodig is)
* geeft de parameters tick value en tick size terug
* voert geen risico- of SL-berekeningen uit

---

## 🧩 Codevoorbeeld — De Stop Loss-afstand berekenen

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """De maximale SL-afstand berekenen voor een gegeven maximaal verlies"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # Toegestane pips berekenen
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-berekening voor {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max. verlies: ${max_loss:.2f}")
    print(f"  Winst per pip: ${profit_per_pip:.2f}")
    print(f"  Max. SL-afstand: {max_pips:.1f} pips")

    return max_pips
```

Dit voorbeeld demonstreert een complete berekening van Stop Loss-parameters op gebruikersniveau, gebaseerd op marktgegevens.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De tick-parameters van het instrument ophalen

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Bij deze stap:

* wordt één asynchroon verzoek uitgevoerd
* geeft de server de parameters van het instrument terug
* komen de gegevens binnen als een `symbol_tick_size_infos`-lijst

De methode weet niet hoe deze waarden zullen worden gebruikt.

---

### 2️⃣ De beschikbaarheid van de symboolgegevens controleren

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbool {symbol} niet gevonden")
```

Dit is bescherming op gebruikersniveau:

* controleert of de server gegevens heeft teruggegeven
* stopt de berekening als de gegevens ontbreken

---

### 3️⃣ De symboolgegevens uitlezen

```python
info = data.symbol_tick_size_infos[0]
```

Elk element bevat:

* `TradeTickValue` — de waarde van één tick
* tick size en contractparameters

De gebruiker kiest welke velden worden gebruikt.

---

### 4️⃣ De pip-waarde berekenen

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Hier begint de bedrijfslogica:

* de tick value wordt geschaald
* het positievolume in lots wordt meegenomen
* er wordt een aanname over de pip-grootte gebruikt

De API voert deze berekening niet uit.

---

### 5️⃣ De acceptabele Stop Loss-afstand berekenen

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Bij deze stap:

* wordt het maximaal acceptabele verlies omgezet naar pips
* wordt er bescherming tegen deling door nul toegevoegd

Dit is volledig een beslissing op gebruikersniveau.

---

### 6️⃣ Uitvoer en teruggave van het resultaat

```python
return max_pips
```

De functie geeft een reeds geïnterpreteerde waarde terug, klaar voor gebruik in trading-beslissingen.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`tick_value_with_size()`**:

* geeft de parameters tick value en size terug
* kent het positievolume niet
* kent het acceptabele risico niet
* berekent geen Stop Loss

**Gebruikerscode**:

* stelt het volume en het risico in
* voert alle berekeningen uit
* neemt de trading-beslissingen

---

## Samenvatting

Dit voorbeeld illustreert een basaal risicopatroon:

> **marktparameters ophalen → risico berekenen → trading-niveaus bepalen**

De methode `tick_value_with_size()` levert de brongegevens, terwijl alle logica voor risicobeheer aan de gebruikerskant wordt geïmplementeerd.
