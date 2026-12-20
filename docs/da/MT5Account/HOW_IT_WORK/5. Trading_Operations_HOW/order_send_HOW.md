## order_send — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_send()` til **faktisk at sende en handelsordre** til serveren med resultathåndtering og retry-logik.

Metoden `order_send()` er nøglepunktet i hele handelskæden:

* beregninger og tjek udføres før den
* kontoens state kan ændre sig efter den

Det er her, handelsbeslutningen bliver til handling.

---

## Metodesignatur

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Nøglepunkter:

* metoden er asynkron
* udfører en reel handelsoperation
* sender ordren til serveren
* returnerer udførelsesresultatet

---

## 🧩 Kodeeksempel — Ordre med retry-logik

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[FORSØG {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Ordre udført ved forsøg {attempt}")
        print(f"Handel: #{result.deal}, Pris: {result.price}")
        break
    else:
        print(f"[FAILED] Kode: {result.returned_code}")
        print(f"Årsag: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Dannelse af handelsanmodningen

```python
request = OrderSendRequest(...)
```

På dette trin:

* dannes en komplet handelsordre
* angives alle påkrævede parametre
* beskriver anmodningen den fremtidige handel fuldt ud

Dette er det samme objekt, som bruges i den faktiske handel.

---

### 2️⃣ Afsendelse af ordren til serveren

```python
result = await account.order_send(request)
```

Ved hvert kald:

* sendes anmodningen til handelsserveren
* forsøger serveren at udføre ordren
* returneres udførelsesresultatet

Vigtigt: fraværet af en exception **betyder ikke, at det lykkedes**.

---

### 3️⃣ Tjek af udførelsesresultatet

```python
result.returned_code
```

Returkoden bestemmer operationens udfald:

* `10009` — ordren blev udført korrekt
* enhver anden værdi — afvisning

Derudover returnerer serveren:

* handelsnummer (`deal`)
* udførelsespris (`price`)
* tekstbeskrivelse af årsagen til afvisningen

---

### 4️⃣ Retry-logik

```python
for attempt in range(...)
```

Retry-logikken er implementeret **helt i brugerkoden**:

* API'et forsøger ikke automatisk igen
* brugeren beslutter, hvor mange gange der skal forsøges
* der holdes en pause mellem forsøgene

Dette gør det muligt at tilpasse sig skiftende markedsbetingelser.

---

### 5️⃣ Afslutning af løkken

Løkken afsluttes:

* ved vellykket udførelse af ordren
* eller efter at alle forsøg er udtømt

I begge tilfælde ved brugerkoden nøjagtigt, hvad operationens udfald blev.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_send()`**:

* sender handelsordren
* forsøger at udføre den på serveren
* returnerer det tekniske resultat
* garanterer ikke succes
* gentager ikke forsøg

**Brugerkode**:

* danner handelsbeslutningen
* definerer retry-strategien
* analyserer resultatet
* styrer risikoen ved gentagne afsendelser

---

## Opsummering

Metoden `order_send()` er det sidste trin i handelskæden:

> **beregning → validering → afsendelse → resultat**

Korrekt brug indebærer altid:

* at tjekke `returned_code`
* at håndtere afvisninger
* bevidst styring af retry-forsøg

Denne tilgang gør handelssystemer robuste og forudsigelige under reelle markedsbetingelser.
