## symbol_name — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je **namen van trading-symbolen op index** kunt ophalen met de asynchrone low-level methode `symbol_name()` en hoe je daarop gebaseerd op een veilige manier een lijst van symbolen kunt opbouwen met error-afhandeling.

De methode `symbol_name()` zelf is heel eenvoudig — ze geeft de symboolnaam terug op basis van een opgegeven index. In de praktijk wordt ze echter bijna altijd gebruikt **in combinatie met `symbols_total()`** en binnen een lus.

---

## Methodesignatuur

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `index` — index van het symbool (de nummering begint bij `0`)
* `selected` bepaalt waaruit de symboollijst wordt genomen:

  * `True` — alleen symbolen uit Market Watch
  * `False` — alle beschikbare symbolen
* De methode geeft een object terug met de symboolnaam

---

## 🧩 Codevoorbeeld — Veilig ophalen van de symboollijst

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
                print(f"Fout bij ophalen van symbool op index {i}: {e}")
                continue

        print(f"{len(symbols)} van {total} symbolen succesvol opgehaald")

    except Exception as e:
        print(f"Fout bij ophalen van het aantal symbolen: {e}")

    return symbols
```

Dit voorbeeld demonstreert een error-bestendige manier om door de symboollijst te itereren.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het aantal symbolen ophalen

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Bij deze stap:

* wordt een afzonderlijke low-level aanroep uitgevoerd
* geeft de server het totale aantal symbolen terug
* wordt deze waarde gebruikt als grens van de lus

Zonder deze stap is het onmogelijk om `symbol_name()` correct te gebruiken.

---

### 2️⃣ Door de indexen itereren

```python
for i in range(total):
```

De code itereert door alle mogelijke indexen:

* elke index komt overeen met één symbool
* de volgorde wordt door de server bepaald

Indexen zijn geen stabiele identifiers voor symbolen.

---

### 3️⃣ De symboolnaam op index ophalen

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* geeft de server de symboolnaam voor de opgegeven index terug
* is de naam beschikbaar in het veld `symbol_data.name`

De methode geeft geen aanvullende informatie over het symbool terug.

---

### 4️⃣ Lokale error-afhandeling

```python
except Exception as e:
    print(f"Fout bij ophalen van symbool op index {i}: {e}")
    continue
```

Hier wordt belangrijke beschermende logica geïmplementeerd:

* een fout bij het ophalen van één symbool onderbreekt het hele proces niet
* de problematische index wordt simpelweg overgeslagen
* de lus gaat verder

Dit is vooral belangrijk bij het werken met grote symboollijsten.

---

### 5️⃣ De fout bij het aantal symbolen afhandelen

```python
except Exception as e:
    print(f"Fout bij ophalen van het aantal symbolen: {e}")
```

Als het totale aantal symbolen niet kon worden opgehaald:

* is verdere iteratie onmogelijk
* geeft de functie een lege lijst terug

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbol_name()`**:

* geeft de symboolnaam op index terug
* kent het totale aantal symbolen niet
* beheert de iteratie van de lijst niet
* handelt iteratiefouten niet af

**`get_symbols_safe()`**:

* haalt het aantal symbolen op
* beheert de lus
* handelt fouten af
* stelt de uiteindelijke lijst samen

---

## Samenvatting

Dit voorbeeld illustreert het standaardpatroon van het werken met op index gebaseerde low-level methoden:

> **grootte ophalen → itereren → fouten afhandelen → resultaat verzamelen**

De methode `symbol_name()` levert minimale toegang tot gegevens, terwijl alle logica voor iteratie en robuustheid aan de kant van de gebruikerscode wordt geïmplementeerd.
