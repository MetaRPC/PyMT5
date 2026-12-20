## order_check — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_check()` för att **kontrollera om en handelsbegäran kan utföras** innan den faktiskt skickas till servern.

Metoden används i stadiet för *validering före handel* och besvarar en central fråga:

> "Kommer servern att acceptera en sådan affär just nu under de aktuella villkoren?"

Viktigt: `order_check()` **öppnar ingen affär** och **ändrar inte kontots tillstånd**. Den används uteslutande för kontroll.

---

## Metodsignatur

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Viktiga punkter:

* metoden är asynkron
* tar emot en nästan komplett handelsbegäran
* utför validering på serversidan
* skapar ingen order och reserverar inga medel

---

## 🧩 Kodexempel — Kontrollera flera volymer

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Kontrollerar volymer för EURUSD BUY:")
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
                f"Marginal: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Fri: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Iterera genom möjliga volymer

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Här gör användarkoden följande:

* definierar möjliga positionsstorlekar
* vet inte i förväg vilka som är acceptabla
* använder `order_check()` som ett kontrollverktyg

---

### 2️⃣ Skapa handelsbegäran

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Viktigt:

* begärans struktur motsvarar en verklig order
* alla kritiskt viktiga parametrar är satta
* detta är en *planerad*, inte en verklig affär

---

### 3️⃣ Validering av ordern på serversidan

```python
result = await account.order_check(request)
```

I detta stadium kontrollerar servern:

* att parametrarna är korrekta
* att medlen räcker
* broker-restriktioner för handel
* de aktuella marknadsvillkoren
* möjligheten att utföra ordern (filling, deviation)

Inga ändringar av kontotillståndet sker.

---

### 4️⃣ Analysera valideringsresultatet

```python
result.mql_trade_check_result.returned_code
```

Tolkning:

* `0` — ordern kan utföras
* värde skilt från noll — ordern kommer att avvisas

Dessutom returneras:

* den beräknade marginalen
* fri marginal efter affären
* en textkommentar som förklarar orsaken till avvisandet

---

### 5️⃣ Identifiera intervallet av acceptabla volymer

Genom att iterera genom volymerna gör användarkoden följande:

* hittar den högsta acceptabla volymen
* ser var avvisandet börjar
* får den exakta orsaken till begränsningen

Detta är det sista stadiet före verklig handel.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_check()`**:

* validerar handelsbegäran på servern
* returnerar ett tekniskt valideringsresultat
* fattar inga handelsbeslut

**Användarkoden**:

* skapar handelsparametrarna
* itererar genom volymerna
* tolkar resultatet
* avgör om ordern ska skickas

---

## Sammanfattning

Detta exempel illustrerar det sista säkra steget före handel:

> **kontrollera utförbarhet → analysera resultatet → fatta beslut**

Metoden `order_check()` är avsedd för strikt validering före handel och bör användas **innan `order_send()`**, särskilt vid dynamiskt val av volym och i automatiserad handel.
