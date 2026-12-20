## symbol_info_string — Hoe het werkt (SYMBOL_PATH)

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbol_info_string()` gebruikt om een string-eigenschap van een symbool op te halen en deze op het niveau van de applicatiecode te parsen.

Het voorbeeld gebruikt de eigenschap `SYMBOL_PATH`, die de locatie van het symbool in de Market Watch-hiërarchie van de MetaTrader-terminal beschrijft.

---

## Methodesignatuur

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `symbol` — naam van het trading-symbool
* `property` geeft aan welke string-eigenschap van het symbool moet worden opgehaald
* De methode geeft een object terug dat de waarde van de string-eigenschap bevat

---

## 🧩 Codevoorbeeld — Het symboolpad ophalen en parsen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symboolpad: {path}")
print(f"Hiërarchie: {' > '.join(folders)}")
```

In dit voorbeeld wordt de methode `symbol_info_string()` gebruikt om het symboolpad op te halen, waarna de string in afzonderlijke niveaus wordt geparset.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Een string-eigenschap van het symbool opvragen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* worden de symboolnaam en het type string-eigenschap aan de terminal doorgegeven
* wordt een antwoordobject teruggegeven

De methode zelf interpreteert de waarde niet — ze geeft alleen de string terug die bij het symbool hoort.

---

### 2️⃣ De waarde uitlezen

```python
path = result.value
```

Hier:

* `result.value` — een gewone Python-string
* voorbeeldwaarde:

```
Forex\\Majors\\EURUSD
```

Na deze regel is het werk met de API voltooid, en wordt alleen de lokale waarde nog gebruikt.

---

### 3️⃣ De string in niveaus parsen

```python
folders = path.split("\\")
```

Het scheidingsteken tussen niveaus is het teken `\\`.

Het resultaat is een lijst van strings:

```python
["Forex", "Majors", "EURUSD"]
```

Het parsen van de string wordt volledig aan de kant van de gebruikerscode uitgevoerd.

---

### 4️⃣ Leesbare weergave

```python
print(f"Hiërarchie: {' > '.join(folders)}")
```

Deze stap houdt geen verband met de API.

Ze is alleen nodig voor:

* visuele weergave van de hiërarchie
* debugging
* uitvoer naar de interface

---

## Wat SYMBOL_PATH betekent

`SYMBOL_PATH` is een stringbeschrijving van **waar het symbool zich in de Market Watch-boom bevindt** van de MetaTrader-terminal.

Het laatste element van het pad komt altijd overeen met het symbool zelf, terwijl alle voorgaande elementen de groepen zijn waarin het wordt weergegeven.

Bijvoorbeeld:

```
Forex\\Majors\\EURUSD
```

betekent:

> het symbool `EURUSD` bevindt zich in de groep `Majors`, die zich in de groep `Forex` bevindt

---

## Belangrijke opmerking

De structuur van `SYMBOL_PATH`:

* is niet gestandaardiseerd
* kan per broker verschillen
* kan een verschillende diepte hebben

Daarom moet het pad worden beschouwd als **beschrijvende metadata**, niet als een strikt formaat.

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_string()` gebruikt om een string-eigenschap van een symbool op te halen en deze in de applicatiecode te parsen.

De methode geeft de string zonder interpretatie terug, terwijl alle logica voor het analyseren en gebruiken van de waarde volledig aan de gebruikerskant ligt.
