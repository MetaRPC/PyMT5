## order_close — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_close()` gebruikt voor **het daadwerkelijk sluiten van een reeds open trading-positie**.

In tegenstelling tot de bereken- en validatiemethoden initieert `order_close()` een **daadwerkelijke trading-operatie** die:

* de accountstatus wijzigt
* de positie sluit
* het financiële resultaat vastlegt

De methode wordt gebruikt wanneer een positie al bestaat en het `ticket` ervan bekend is.

---

## Methodesignatuur

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Belangrijkste punten:

* de methode is asynchroon
* voert een trading-operatie uit
* werkt met een specifiek ticket
* geeft het resultaat van de uitvoering terug

---

## 🧩 Codevoorbeeld — Een volledige positie sluiten

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = positie volledig sluiten
    slippage=20      # maximaal acceptabele slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Positie gesloten")
else:
    print(f"[FAILED] Code: {result.returned_code}")
    print(f"Beschrijving: {result.returned_code_description}")
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het ticket van de positie opgeven

```python
ticket=123456
```

Het ticket identificeert de positie op unieke wijze:

* de methode zoekt de positie niet automatisch op
* controleert het bestaan ervan niet van tevoren
* de verantwoordelijkheid voor de juistheid van het ticket ligt bij de gebruiker

Als het ticket onjuist is, geeft de server een error terug.

---

### 2️⃣ Volledige sluiting van de positie via `volume = 0`

```python
volume=0
```

Kenmerk van de parameter:

* `0` betekent **de positie volledig sluiten**
* de server bepaalt zelf het huidige positievolume
* het is niet nodig om de daadwerkelijke grootte te kennen

Als je `volume > 0` opgeeft, wordt er een **gedeeltelijke sluiting** uitgevoerd.

---

### 3️⃣ Slippage-controle

```python
slippage=20
```

Deze parameter stelt het volgende in:

* de maximaal acceptabele koersafwijking
* bescherming tegen ongunstige uitvoering
* een trading-beperking, geen API-logica

Als de koers buiten het acceptabele bereik is bewogen, kan de sluiting worden afgewezen.

---

### 4️⃣ De trading-operatie uitvoeren

```python
result = await account.order_close(request)
```

In dit stadium:

* wordt er een trading-commando naar de server verzonden
* vindt er een poging plaats om de positie tegen de markt te sluiten
* kan de accountstatus veranderen

Dit is een **onveilige operatie** in de zin dat ze het trading-resultaat beïnvloedt.

---

### 5️⃣ Het resultaat van de uitvoering controleren

```python
result.returned_code
```

De returncode bepaalt de uitkomst van de operatie:

* `10009` — succesvolle uitvoering
* elke andere waarde — afwijzing

Daarnaast wordt er een tekstbeschrijving van de reden van de afwijzing teruggegeven.

Het controleren van het resultaat is een verplicht onderdeel van het correcte gebruik van de methode.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_close()`**:

* verzendt het commando om de positie te sluiten
* probeert het op de server uit te voeren
* geeft het technische resultaat terug

**Gebruikerscode**:

* selecteert de te sluiten positie
* bepaalt het sluitingsvolume
* stelt de acceptabele slippage in
* analyseert het resultaat
* neemt verdere beslissingen

---

## Samenvatting

De methode `order_close()` wordt gebruikt voor het **expliciet en gecontroleerd sluiten van een positie**.

Correct gebruikspatroon:

> **verzoek vormen → verzenden → resultaat controleren → verder handelen**

Dit is een basisbouwsteen voor geautomatiseerde trading-systemen, risicobeheer en strategieën om de markt te verlaten.
