## symbol_is_synchronized — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbol_is_synchronized()` gebruikt om te bepalen **of een symbool klaar is voor gebruik**, en hoe je daarop gebaseerd het wachten op de synchronisatie van het symbool met de server kunt implementeren.

Synchronisatie van een symbool betekent dat:

* de terminal de gegevens voor het instrument heeft geladen
* het symbool beschikbaar is voor het ophalen van koersen, sessies en ticks

Voordat de synchronisatie is voltooid, kunnen veel marktmethoden lege of onjuiste gegevens teruggeven.

---

## Methodesignatuur

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `symbol` — naam van het trading-symbool
* De methode geeft een object terug met een synchronisatievlag
* De methode start de synchronisatie niet, ze rapporteert alleen de huidige status

---

## 🧩 Codevoorbeeld — Wachten op de synchronisatie van een symbool

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} al gesynchroniseerd")
        return True

    print(f"{symbol} selecteren...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} gesynchroniseerd na {attempt + 1} poging(en)")
            return True

        print(f"Poging {attempt + 1}/{max_retries}: nog aan het wachten...")

    print(f"Synchroniseren van {symbol} mislukt na {max_retries} pogingen")
    return False
```

Dit voorbeeld demonstreert een typisch patroon: **controleren → initiëren → wachten → opnieuw controleren**.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De huidige synchronisatiestatus controleren

```python
result = await account.symbol_is_synchronized(symbol)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* rapporteert de server of het symbool gesynchroniseerd is
* is het resultaat beschikbaar in het veld `result.synchronized`

Als de waarde `True` is, is er geen aanvullend werk nodig.

---

### 2️⃣ Het symbool in de terminal selecteren

```python
await account.symbol_select(symbol, True)
```

Als het symbool nog niet gesynchroniseerd is:

* wordt het geforceerd geselecteerd (toegevoegd) aan Market Watch
* dit start het proces van het laden van de gegevens voor het symbool

Belangrijk: de synchronisatie gebeurt niet onmiddellijk.

---

### 3️⃣ Herhaalde controles met wachten

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Er wordt gewacht met een oplopende vertraging:

* eerste poging — na 0,5 seconde
* daarna neemt de vertraging geleidelijk toe

Dit geeft de server de tijd om het laden van de gegevens te voltooien.

---

### 4️⃣ Het resultaat na het wachten controleren

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Na elke pauze:

* wordt er opnieuw gecontroleerd
* als de synchronisatie is voltooid, geeft de functie `True` terug

---

### 5️⃣ Een mislukte synchronisatie afhandelen

```python
print(f"Synchroniseren van {symbol} mislukt na {max_retries} pogingen")
return False
```

Als het symbool na alle pogingen niet gesynchroniseerd is:

* wordt het als niet-beschikbaar beschouwd
* wordt er niet verder mee gewerkt

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbol_is_synchronized()`**:

* rapporteert de huidige synchronisatiestatus van het symbool
* start het laden van de gegevens niet
* wacht niet tot de synchronisatie is voltooid

**`ensure_symbol_synchronized()`**:

* beslist wat te doen wanneer er geen synchronisatie is
* initieert de selectie van het symbool
* implementeert het wachten en de nieuwe pogingen
* neemt de uiteindelijke beslissing

---

## Samenvatting

Dit voorbeeld illustreert een typisch patroon van het werken met statussen in de low-level API:

> **status controleren → actie initiëren → opnieuw controleren → beslissing**

De methode `symbol_is_synchronized()` levert alleen informatie over de huidige status, terwijl alle logica voor het wachten en het beheren van het synchronisatieproces aan de kant van de gebruikerscode wordt geïmplementeerd.
