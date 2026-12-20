## symbol_params_many — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbol_params_many()` gebruikt om **parameters voor alle symbolen** op te halen met paginering.

De methode `symbol_params_many()` is ontworpen voor het in batch ophalen van informatie voor meerdere symbolen tegelijk. Omdat het aantal symbolen groot kan zijn, gebruikt de API **paginering**.

---

## Methodesignatuur

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* De parameters van het verzoek worden doorgegeven via een `SymbolParamsManyRequest`-object
* De paginering-instellingen worden in het verzoek opgegeven
* De methode geeft per aanroep één pagina met gegevens terug

---

## 🧩 Codevoorbeeld — Door alle pagina's itereren

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Pagina {page_number}: {len(data.symbol_infos)} symbolen opgehaald")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totaal aantal opgehaalde symbolen: {len(all_symbols)}")
    return all_symbols
```

In dit voorbeeld wordt de methode `symbol_params_many()` binnen een lus gebruikt om achtereenvolgens alle pagina's op te halen.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De paginering-parameters initialiseren

```python
page_number = 0
items_per_page = 100
```

* `page_number` geeft het paginanummer aan (de nummering begint bij `0`)
* `items_per_page` bepaalt het maximale aantal symbolen per pagina

De paginagrootte wordt door de gebruiker gekozen op basis van de balans tussen snelheid en datavolume.

---

### 2️⃣ Het verzoek vormen

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Bij elke stap van de lus:

* wordt een nieuw verzoekobject gemaakt
* worden daarin de parameters van de huidige pagina gezet

De methode bewaart de paginering-status niet — al het paginabeheer ligt aan de kant van de gebruikerscode.

---

### 3️⃣ Eén pagina met gegevens ophalen

```python
data = await account.symbol_params_many(request)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* geeft de server één pagina met symbolen terug
* bevat het antwoord:

  * de lijst met symboolparameters voor de huidige pagina
  * het totale aantal symbolen (`symbols_total`)

---

### 4️⃣ Resultaten verzamelen

```python
all_symbols.extend(data.symbol_infos)
```

De opgehaalde gegevens worden aan de algemene lijst toegevoegd.

De API aggregeert de pagina's niet automatisch — dit gebeurt handmatig in de gebruikerscode.

---

### 5️⃣ Voorwaarden om de lus te verlaten

```python
if len(all_symbols) >= data.symbols_total:
    break
```

De lus stopt wanneer:

* het aantal verzamelde symbolen het totale aantal bereikt

---

```python
if len(data.symbol_infos) == 0:
    break
```

Aanvullende veiligheidscontrole:

* als de server een lege pagina heeft teruggegeven
* hebben verdere verzoeken geen zin

---

### 6️⃣ Naar de volgende pagina gaan

```python
page_number += 1
```

Na het verwerken van de huidige pagina wordt het nummer verhoogd en gaat de lus verder.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbol_params_many()`**:

* geeft één pagina met symboolparameters terug
* rapporteert het totale aantal symbolen
* beheert de paginering niet
* aggregeert de gegevens niet

**`get_all_symbols()`**:

* beheert de paginanummers
* verzamelt de resultaten
* bepaalt de stopvoorwaarden
* stelt de uiteindelijke lijst samen

---

## Samenvatting

Dit voorbeeld demonstreert het standaardpatroon van het werken met gepagineerde low-level methoden:

> **pagina opvragen → gegevens verwerken → voorwaarden controleren → volgende pagina opvragen**

De methode `symbol_params_many()` levert toegang tot gegevens per pagina, terwijl alle logica voor iteratie en aggregatie aan de kant van de gebruikerscode wordt geïmplementeerd.
