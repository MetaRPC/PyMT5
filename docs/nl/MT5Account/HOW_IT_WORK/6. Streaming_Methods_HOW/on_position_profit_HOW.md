## on_position_profit — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level streaming-methode `on_position_profit()` gebruikt om **in real-time te reageren op winstveranderingen van open posities** en automatische trading-acties uit te voeren wanneer aan een opgegeven conditie is voldaan.

In dit geval wordt een logische take-profit geïmplementeerd:

> als de winst van een positie een opgegeven waarde bereikt, wordt de positie automatisch gesloten.

Belangrijk: dit is **geen TP aan de serverkant**, maar gebruikerslogica die bovenop de updatestream is gebouwd.

---

## Methodesignatuur

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Belangrijkste punten:

* de methode is asynchroon en streaming (`async for`)
* werkt in de loop van de tijd, niet als een eenmalige aanroep
* geeft **updates** terug, geen complete momentopname van de status
* neemt geen trading-beslissingen

---

## 🧩 Codevoorbeeld — Automatische take-profit bij een winstdoel

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Automatische TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Positie #{pos.ticket} gesloten")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Beschrijving: {result.returned_code_description}")
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Abonneren op de winst-updatestream

```python
async for update in account.on_position_profit(...):
```

In dit stadium:

* wordt er een abonnement op winst-updates gemaakt
* verzendt de server periodiek gegevens
* loopt de lus totdat deze expliciet wordt gestopt

Dit is een **stream**, geen gewoon verzoek.

---

### 2️⃣ Het update-interval

```python
interval_ms=500
```

De parameter stelt het volgende in:

* de polling-frequentie van de server
* de balans tussen versheid en belasting

De methode werkt niet "op een marktgebeurtenis", maar met een opgegeven interval.

---

### 3️⃣ Lege updates filteren

```python
ignore_empty=True
```

Wanneer ingeschakeld:

* worden frames zonder wijzigingen overgeslagen
* ontvangt de gebruikerscode alleen betekenisvolle gebeurtenissen

Dit vereenvoudigt de verwerking en vermindert de ruis.

---

### 4️⃣ Alleen met gewijzigde posities werken

```python
for pos in update.updated_positions:
```

Belangrijk:

* niet alle posities komen bij elke update
* alleen die posities waarvan de winst is veranderd
* dit is een typisch event-driven patroon

---

### 5️⃣ De gebruikersconditie controleren

```python
if pos.profit >= target_profit:
```

Hier wordt de **bedrijfslogica van de gebruiker** uitgevoerd:

* de API weet niet wat het winstdoel is
* de API vergelijkt geen waarden
* de API rapporteert alleen feiten

---

### 6️⃣ Een trading-actie initiëren

```python
result = await account.order_close(close_req)
```

Wanneer aan de conditie is voldaan:

* wordt er een commando verzonden om de positie te sluiten
* kan de accountstatus veranderen
* wordt er een echte trading-operatie uitgevoerd

---

### 7️⃣ Het resultaat van de sluiting controleren

```python
if result.returned_code == 10009:
```

Zelfs een automatische sluiting:

* wordt niet standaard als succesvol beschouwd
* vereist verificatie van het resultaat (code 10009 = succesvolle uitvoering)
* kan door de server worden afgewezen

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`on_position_profit()`**:

* levert de winst-updatestream
* neemt geen beslissingen
* sluit geen posities

**`order_close()`**:

* voert de trading-actie uit
* probeert de positie te sluiten
* geeft het resultaat terug

**Gebruikerscode**:

* stelt het winstdoel in
* neemt de sluitingsbeslissing
* verbindt de gebeurtenis met de actie

---

## Architectuurpatroon

Dit voorbeeld illustreert een fundamenteel patroon:

> **stream → conditie → actie**

Of in termen van een trading-strategie:

> **observatie → trigger → uitvoering**

---

## Samenvatting

De methode `on_position_profit()` is ontworpen voor **reactieve sturing van de positiestatus**.

Ze maakt het mogelijk om eigen beheerstrategieën te bouwen:

* take-profit
* trailing-logica
* risicogebaseerde exits

terwijl ze strikt een low-level databron blijft, en geen besluitvormingsmechanisme.
