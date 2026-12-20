## symbol_name — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **trading-symbolers namn efter index** med den asynkrona lågnivåmetoden `symbol_name()` och hur du utifrån den säkert bygger en lista med symboler med felhantering.

Metoden `symbol_name()` i sig är mycket enkel — den returnerar symbolnamnet för ett givet index. I praktiken används den dock nästan alltid **tillsammans med `symbols_total()`** och inuti en loop.

---

## Metodsignatur

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `index` — symbolens index (numreringen börjar på `0`)
* `selected` bestämmer varifrån symbollistan hämtas:

  * `True` — endast symboler från Market Watch
  * `False` — alla tillgängliga symboler
* Metoden returnerar ett objekt med symbolnamnet

---

## 🧩 Kodexempel — Säker hämtning av symbollista

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Fel vid hämtning av symbol med index {i}: {e}")
                continue

        print(f"Hämtade {len(symbols)} av {total} symboler")

    except Exception as e:
        print(f"Fel vid hämtning av antal symboler: {e}")

    return symbols
```

Detta exempel visar ett felresistent sätt att iterera genom symbollistan.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta antal symboler

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

I detta steg:

* utförs ett separat lågnivåanrop
* servern returnerar det totala antalet symboler
* detta värde används som loopens gräns

Utan detta steg är det omöjligt att använda `symbol_name()` korrekt.

---

### 2️⃣ Iterera genom index

```python
for i in range(total):
```

Koden itererar genom alla möjliga index:

* varje index motsvarar en symbol
* ordningen bestäms av servern

Index är inte stabila identifierare för symboler.

---

### 3️⃣ Hämta symbolnamn efter index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

I detta steg:

* utförs ett asynkront anrop
* servern returnerar symbolnamnet för det givna indexet
* namnet är tillgängligt i fältet `symbol_data.name`

Metoden returnerar ingen ytterligare information om symbolen.

---

### 4️⃣ Lokal felhantering

```python
except Exception as e:
    print(f"Fel vid hämtning av symbol med index {i}: {e}")
    continue
```

Här implementeras viktig skyddslogik:

* ett error vid hämtning av en symbol avbryter inte hela processen
* det problematiska indexet hoppas helt enkelt över
* loopen fortsätter

Detta är särskilt viktigt när man arbetar med stora symbollistor.

---

### 5️⃣ Hantera fel vid hämtning av antal symboler

```python
except Exception as e:
    print(f"Fel vid hämtning av antal symboler: {e}")
```

Om det totala antalet symboler inte kunde hämtas:

* är fortsatt iteration omöjlig
* funktionen returnerar en tom lista

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbol_name()`**:

* returnerar symbolnamnet efter index
* känner inte till det totala antalet symboler
* hanterar inte iterering av listan
* hanterar inte iterationsfel

**`get_symbols_safe()`**:

* hämtar antalet symboler
* hanterar loopen
* hanterar fel
* bygger den slutliga listan

---

## Sammanfattning

Detta exempel illustrerar standardmönstret för att arbeta med indexbaserade lågnivåmetoder:

> **hämta storlek → iterera → hantera fel → samla resultat**

Metoden `symbol_name()` tillhandahåller minimal dataåtkomst, medan all logik för iteration och robusthet implementeras på användarkodens sida.
