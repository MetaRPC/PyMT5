## order_check — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_check()` til at **verificere, om en handelsanmodning kan udføres**, før den faktisk sendes til serveren.

Metoden bruges i fasen for *validering før handel* og besvarer et nøglespørgsmål:

> "Vil serveren acceptere en sådan handel lige nu under de nuværende betingelser?"

Vigtigt: `order_check()` **åbner ikke en handel** og **ændrer ikke kontoens state**. Den bruges udelukkende til verifikation.

---

## Metodesignatur

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Nøglepunkter:

* metoden er asynkron
* accepterer en næsten komplet handelsanmodning
* udfører validering på serversiden
* opretter ingen ordre og reserverer ingen midler

---

## 🧩 Kodeeksempel — Tjek af flere volumener

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Tjekker volumener for EURUSD BUY:")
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
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Fri: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Iteration gennem mulige volumener

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Her gør brugerkoden følgende:

* definerer mulige positionsstørrelser
* ved ikke på forhånd, hvilke der er acceptable
* bruger `order_check()` som et verifikationsværktøj

---

### 2️⃣ Dannelse af handelsanmodningen

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Vigtigt:

* anmodningsstrukturen svarer til en reel ordre
* alle kritisk vigtige parametre er sat
* dette er en *planlagt*, ikke en faktisk handel

---

### 3️⃣ Ordrevalidering på serversiden

```python
result = await account.order_check(request)
```

På dette trin tjekker serveren:

* parametrenes korrekthed
* om der er tilstrækkelige midler
* brokerens handelsrestriktioner
* de aktuelle markedsbetingelser
* mulighed for udførelse (filling, deviation)

Ingen ændringer af kontoens state finder sted.

---

### 4️⃣ Analyse af valideringsresultatet

```python
result.mql_trade_check_result.returned_code
```

Fortolkning:

* `0` — ordren kan udføres
* værdi forskellig fra nul — ordren vil blive afvist

Derudover returneres:

* beregnet margin
* fri margin efter handlen
* en tekstkommentar, der forklarer årsagen til afvisningen

---

### 5️⃣ Identifikation af det acceptable volumenområde

Ved at iterere gennem volumener gør brugerkoden følgende:

* finder det maksimale acceptable volumen
* ser, hvor afvisningen begynder
* får den præcise årsag til begrænsningen

Dette er det sidste trin før den faktiske handel.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_check()`**:

* validerer handelsanmodningen på serveren
* returnerer et teknisk valideringsresultat
* træffer ingen handelsbeslutninger

**Brugerkode**:

* danner handelsparametrene
* itererer gennem volumener
* fortolker resultatet
* beslutter, om ordren skal sendes

---

## Opsummering

Dette eksempel illustrerer det sidste sikre trin før handel:

> **tjek om det kan udføres → analyser resultat → træf beslutning**

Metoden `order_check()` er designet til streng validering før handel og bør bruges **før `order_send()`**, især når volumen vælges dynamisk og ved automatiseret handel.
