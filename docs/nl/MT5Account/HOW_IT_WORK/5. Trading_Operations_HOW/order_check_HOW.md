## order_check — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_check()` gebruikt om **de uitvoerbaarheid van een trade-verzoek te verifiëren** voordat het daadwerkelijk naar de server wordt verzonden.

De methode wordt gebruikt in de fase van *pre-trade validatie* en beantwoordt een belangrijke vraag:

> "Zal de server een dergelijke trade op dit moment onder de huidige condities accepteren?"

Belangrijk: `order_check()` **opent geen trade** en **wijzigt de accountstatus niet**. Ze wordt uitsluitend gebruikt voor verificatie.

---

## Methodesignatuur

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Belangrijkste punten:

* de methode is asynchroon
* accepteert een vrijwel compleet trade-verzoek
* voert validatie aan de serverkant uit
* maakt geen order aan en reserveert geen gelden

---

## 🧩 Codevoorbeeld — Meerdere volumes controleren

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Volumes controleren voor EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Marge: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Vrij: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Door de mogelijke volumes itereren

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Hier doet de gebruikerscode het volgende:

* mogelijke positiegroottes definiëren
* niet van tevoren weten welke acceptabel zijn
* `order_check()` gebruiken als verificatie-instrument

---

### 2️⃣ Het trade-verzoek vormen

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Belangrijk:

* de structuur van het verzoek komt overeen met een echte order
* alle kritisch belangrijke parameters zijn ingesteld
* dit is een *geplande*, geen daadwerkelijke trade

---

### 3️⃣ Ordervalidatie aan de serverkant

```python
result = await account.order_check(request)
```

In dit stadium controleert de server:

* de juistheid van de parameters
* of er voldoende gelden zijn
* de trading-beperkingen van de broker
* de huidige marktomstandigheden
* de uitvoeringsmogelijkheid (filling, deviation)

Er vinden geen wijzigingen in de accountstatus plaats.

---

### 4️⃣ Het validatieresultaat analyseren

```python
result.mql_trade_check_result.returned_code
```

Interpretatie:

* `0` — de order kan worden uitgevoerd
* een waarde ongelijk aan nul — de order wordt afgewezen

Daarnaast wordt teruggegeven:

* de berekende marge
* de vrije marge na de trade
* een tekstcommentaar dat de reden van de afwijzing uitlegt

---

### 5️⃣ Het acceptabele volumebereik identificeren

Door door de volumes te itereren, doet de gebruikerscode het volgende:

* het maximaal acceptabele volume vinden
* zien waar de afwijzing begint
* de exacte reden van de beperking verkrijgen

Dit is de laatste fase vóór het daadwerkelijke traden.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_check()`**:

* valideert het trade-verzoek op de server
* geeft het technische validatieresultaat terug
* neemt geen trading-beslissingen

**Gebruikerscode**:

* vormt de trade-parameters
* itereert door de volumes
* interpreteert het resultaat
* beslist of de order wordt verzonden

---

## Samenvatting

Dit voorbeeld illustreert de laatste veilige stap vóór het traden:

> **uitvoerbaarheid controleren → resultaat analyseren → beslissing nemen**

De methode `order_check()` is ontworpen voor strikte pre-trade validatie en moet worden gebruikt **vóór `order_send()`**, vooral bij het dynamisch selecteren van het volume en bij geautomatiseerd traden.
