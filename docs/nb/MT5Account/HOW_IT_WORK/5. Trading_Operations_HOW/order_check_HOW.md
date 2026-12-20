## order_check — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_check()` til å **verifisere om en handelsforespørsel kan utføres** før den faktisk sendes til serveren.

Metoden brukes i fasen for *validering før handel* og svarer på et sentralt spørsmål:

> «Vil serveren godta en slik handel akkurat nå under gjeldende forhold?»

Viktig: `order_check()` **åpner ikke en handel** og **endrer ikke kontotilstanden**. Den brukes utelukkende til verifisering.

---

## Metodesignatur

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Viktige punkter:

* metoden er asynkron
* tar imot en nesten komplett handelsforespørsel
* utfører validering på serversiden
* oppretter ingen ordre og reserverer ikke midler

---

## 🧩 Kodeeksempel — Sjekk av flere volum

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Sjekker volum for EURUSD BUY:")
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
                f"[OK] {volume:>6.2f} lot - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Fri: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lot - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Gå gjennom mulige volum

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Her gjør brukerkoden følgende:

* definerer mulige posisjonsstørrelser
* vet ikke på forhånd hvilke som er akseptable
* bruker `order_check()` som et verifiseringsverktøy

---

### 2️⃣ Lage handelsforespørselen

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Viktig:

* forespørselsstrukturen samsvarer med en reell ordre
* alle kritisk viktige parametere er satt
* dette er en *planlagt*, ikke en faktisk handel

---

### 3️⃣ Ordrevalidering på serversiden

```python
result = await account.order_check(request)
```

På dette stadiet sjekker serveren:

* at parameterne er korrekte
* at det er nok midler
* brokerens handelsbegrensninger
* gjeldende markedsforhold
* om utførelse er mulig (filling, deviation)

Ingen endring i kontotilstanden skjer.

---

### 4️⃣ Analysere valideringsresultatet

```python
result.mql_trade_check_result.returned_code
```

Tolkning:

* `0` — ordren kan utføres
* verdi som ikke er null — ordren blir avvist

I tillegg returneres:

* beregnet margin
* fri margin etter handelen
* tekstkommentar som forklarer årsaken til avvisning

---

### 5️⃣ Finne akseptabelt volumområde

Ved å gå gjennom volumene gjør brukerkoden følgende:

* finner maksimalt akseptabelt volum
* ser hvor avvisningen begynner
* får den nøyaktige årsaken til begrensningen

Dette er siste stadium før faktisk handel.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_check()`**:

* validerer handelsforespørselen på serveren
* returnerer teknisk valideringsresultat
* tar ikke handelsbeslutninger

**Brukerkoden**:

* lager handelsparametere
* går gjennom volum
* tolker resultatet
* avgjør om ordren skal sendes

---

## Oppsummering

Dette eksempelet illustrerer det siste trygge steget før handel:

> **sjekk om utførelse er mulig → analyser resultatet → ta beslutning**

Metoden `order_check()` er laget for streng validering før handel og bør brukes **før `order_send()`**, særlig ved dynamisk valg av volum og i automatisert handel.
