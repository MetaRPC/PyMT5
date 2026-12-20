## symbol_exist — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je kunt controleren **of een trading-symbool in de terminal bestaat** met de asynchrone low-level methode `symbol_exist()`.

De methode wordt gebruikt voor een basisvalidatie van invoergegevens: vóór het abonneren, vóór het traden of vóór het laden van symboolparameters.

Ze beantwoordt slechts één vraag:

> *Is een symbool met deze naam bekend bij de terminal?*

---

## Methodesignatuur

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `symbol` — symboolnaam als string (bijv. `"EURUSD"`)
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* De methode geeft een object terug met informatie over het bestaan van het symbool

---

## 🧩 Codevoorbeeld — Meerdere symbolen controleren

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'bestaat' if exists else 'niet gevonden'}")

    return results
```

In dit voorbeeld wordt `symbol_exist()` gebruikt om een lijst van symbolen achtereenvolgens te controleren.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Door de symboollijst itereren

```python
for symbol in symbols:
```

De functie itereert door een lijst van strings, waarbij elke string de naam van een trading-symbool is.

De controles worden **achtereenvolgens** uitgevoerd, voor elk symbool afzonderlijk.

---

### 2️⃣ Het bestaan van een symbool controleren

```python
data = await account.symbol_exist(symbol=symbol)
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

* De symboolnaam wordt aan de methode doorgegeven
* De terminal controleert of een dergelijk symbool bekend is
* Het resultaat wordt teruggegeven als antwoordobject

De methode geeft geen error als het symbool niet wordt gevonden — deze informatie wordt teruggegeven in de antwoordgegevens.

---

### 3️⃣ Het controleresultaat uitlezen

```python
results[symbol] = data.exists
```

Het antwoordobject bevat het veld `exists`.

* `True` — het symbool bestaat
* `False` — het symbool is niet gevonden

Alleen dit feit wordt in de dictionary opgeslagen, zonder aanvullende symboolinformatie.

---

### 4️⃣ De resultaten verwerken

```python
for symbol, exists in results.items():
```

Nadat alle controles zijn voltooid, worden de resultaten afzonderlijk verwerkt.

Dit maakt het mogelijk om:

* Eerst gegevens te verzamelen
* Daarna beslissingen te nemen of informatie weer te geven

---

### 5️⃣ Informatie weergeven

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'bestaat' if exists else 'niet gevonden'}")
```

Hier wordt gewone applicatielogica gebruikt:

* Er wordt een leesbare status gevormd
* De symboolnaam en het controleresultaat worden weergegeven

Deze code heeft geen invloed op de controle zelf — ze dient alleen voor het gemak.

---

## Samenvatting

In dit voorbeeld wordt `symbol_exist()` gebruikt als een eenvoudige manier om de juistheid van symboolnamen te verifiëren.

De methode wordt voor elk symbool afzonderlijk aangeroepen, geeft informatie terug over het bestaan ervan, en alle logica voor het verwerken van de resultaten blijft aan de kant van de aanroepende code.
