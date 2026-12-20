## positions_history — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `positions_history()` gebruikt om **de historie van gesloten posities voor een opgegeven periode** op te halen en deze te gebruiken voor **het exporteren van gegevens naar een extern formaat (CSV)**.

In dit scenario dient de methode als bron van historische gegevens, terwijl alle logica voor opmaak, berekening en het opslaan van het resultaat aan de kant van de gebruikerscode wordt geïmplementeerd.

---

## Methodesignatuur

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon en wordt met `await` aangeroepen
* `open_from` / `open_to` definiëren het tijdbereik voor het openen van posities
* `size=0` betekent dat alle records in één antwoord worden teruggegeven
* de methode geeft alleen historische gegevens terug, zonder enige aggregatie

---

## 🧩 Codevoorbeeld — Positiehistorie exporteren naar CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Gesloten posities naar CSV exporteren"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} posities geëxporteerd naar {filename}")
```

Dit voorbeeld demonstreert een compleet data-exportscenario op gebruikersniveau, opgebouwd bovenop een low-level methode.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De methode positions_history aanroepen

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Bij deze stap:

* wordt één asynchroon verzoek aan de server gedaan
* filtert de server de historische posities op openingstijd
* worden de gegevens teruggegeven als een `history_positions`-lijst

De methode voert geen berekeningen uit en wijzigt de gegevens niet.

---

### 2️⃣ Het CSV-bestand voorbereiden

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Dit is volledig gebruikerslogica:

* de keuze van het formaat (CSV)
* de encoding
* de manier waarop de gegevens worden geschreven

De API neemt niet deel aan dit proces.

---

### 3️⃣ De koptekst schrijven

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

De kolomkoppen:

* worden door de gebruiker bepaald
* weerspiegelen de geselecteerde set velden

---

### 4️⃣ Door de historische posities itereren

```python
for pos in data.history_positions:
```

Elk `pos`-element vertegenwoordigt één gesloten positie en bevat:

* identifiers
* openings- en sluitingskoersen
* financiële metrieken

---

### 5️⃣ Tijdconversie

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

De tijdwaarden:

* komen binnen in protobuf-formaat
* worden omgezet naar `datetime` voor een handige opmaak

---

### 6️⃣ Gebruikersberekeningen

```python
total = pos.profit - pos.commission + pos.swap
```

Het berekenen van het uiteindelijke resultaat van de positie:

* wordt aan de clientkant uitgevoerd
* de API berekent geen geaggregeerde waarden

---

### 7️⃣ Een rij naar CSV schrijven

```python
writer.writerow([...])
```

Bij deze stap:

* worden de benodigde positievelden geselecteerd
* worden de gegevens naar stringformaat geconverteerd
* wordt één rij van het CSV-bestand gevormd

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`positions_history()`**:

* geeft de positiehistorie terug op basis van de opgegeven filters
* voert sortering en tijdfiltering uit
* analyseert of formatteert de gegevens niet

**Gebruikerscode**:

* definieert het exportformaat
* voert de berekeningen uit
* beheert de uitvoer van de gegevens

---

## Samenvatting

Dit voorbeeld illustreert het standaardpatroon voor het werken met historische gegevens:

> **historie ophalen → gegevens transformeren → opslaan in extern formaat**

De methode `positions_history()` levert toegang tot historische posities, terwijl alle export- en gegevensverwerkingslogica volledig aan de gebruikerskant wordt geïmplementeerd.
