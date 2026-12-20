## symbol_select — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbol_select()` gebruikt om **de inhoud van Market Watch te beheren** — symbolen toevoegen en verwijderen.

Het voorbeeld implementeert een praktische taak: het opschonen van Market Watch van alle symbolen behalve een vooraf gedefinieerde lijst.

---

## Methodesignatuur

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `symbol` — naam van het trading-symbool
* `select=True` voegt het symbool toe aan Market Watch
* `select=False` verwijdert het symbool uit Market Watch
* De methode geeft het resultaat van de operatie terug

---

## 🧩 Codevoorbeeld — Market Watch opschonen

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Verwijderd: {symbol}")

    print(f"{len(removed)} symbolen verwijderd uit Market Watch")
    return removed
```

Dit voorbeeld demonstreert het praktische gebruik van `symbol_select()` voor het beheren van de weergegeven symboollijst.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het aantal geselecteerde symbolen ophalen

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Bij deze stap:

* wordt het aantal symbolen in Market Watch opgevraagd
* wordt deze waarde gebruikt als grens van de iteratie

---

### 2️⃣ Door de symbolen op index itereren

```python
for i in range(total):
```

De code itereert achtereenvolgens door alle symbolen die momenteel aan Market Watch zijn toegevoegd.

---

### 3️⃣ De symboolnaam ophalen

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Bij deze stap:

* wordt de symboolnaam op index verkregen
* wordt de naam gebruikt om over verwijdering te beslissen

---

### 4️⃣ Het symbool uit Market Watch verwijderen

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Als het symbool niet in de lijst `keep_symbols` staat:

* wordt `symbol_select()` aangeroepen met `select=False`
* wordt er een commando naar de terminal verzonden om het symbool uit Market Watch te verwijderen

---

### 5️⃣ Het resultaat van de operatie controleren

```python
if data.success:
```

De methode geeft een object terug met een `success`-vlag:

* `True` — de operatie is succesvol voltooid
* `False` — de operatie is niet voltooid

De gebruikerscode beslist hoe het resultaat wordt geïnterpreteerd.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbol_select()`**:

* voegt een symbool toe aan of verwijdert het uit Market Watch
* voert één specifieke operatie uit
* geeft het resultaat van de operatie terug

**`cleanup_market_watch()`**:

* bepaalt welke symbolen behouden moeten blijven
* beheert de iteratie van de lijst
* beslist over verwijdering
* aggregeert het resultaat

---

## Samenvatting

Dit voorbeeld illustreert het patroon van statusbeheer via de low-level API:

> **huidige status ophalen → beslissing nemen → status wijzigen → resultaat controleren**

De methode `symbol_select()` voert een atomaire operatie uit voor het toevoegen of verwijderen van een symbool, terwijl alle logica voor het beheren van Market Watch aan de kant van de gebruikerscode wordt geïmplementeerd.
