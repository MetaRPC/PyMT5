## order_send — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_send()` til å **faktisk sende en handelsordre** til serveren, med resultathåndtering og logikk for nye forsøk.

Metoden `order_send()` er nøkkelpunktet i hele handelskjeden:

* beregninger og sjekker utføres før den
* kontotilstanden kan endre seg etter den

Her blir handelsbeslutningen til handling.

---

## Metodesignatur

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Viktige punkter:

* metoden er asynkron
* utfører en reell handelsoperasjon
* sender ordre til serveren
* returnerer resultatet av utførelsen

---

## 🧩 Kodeeksempel — Ordre med logikk for nye forsøk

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
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Ordre utført på forsøk {attempt}")
        print(f"Handel: #{result.deal}, Pris: {result.price}")
        break
    else:
        print(f"[FAILED] Kode: {result.returned_code}")
        print(f"Årsak: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Lage handelsforespørselen

```python
request = OrderSendRequest(...)
```

På dette stadiet:

* dannes en komplett handelsordre
* alle påkrevde parametere er angitt
* forespørselen beskriver den kommende handelen fullt ut

Dette er det samme objektet som brukes i faktisk handel.

---

### 2️⃣ Sende ordre til serveren

```python
result = await account.order_send(request)
```

Ved hvert kall:

* sendes forespørselen til handelsserveren
* serveren forsøker å utføre ordren
* resultatet av utførelsen returneres

Viktig: fravær av unntak **betyr ikke suksess**.

---

### 3️⃣ Sjekke resultatet av utførelsen

```python
result.returned_code
```

Returkoden avgjør utfallet av operasjonen:

* `10009` — ordren ble utført
* enhver annen verdi — avvisning

I tillegg returnerer serveren:

* nummer på handelen (`deal`)
* utførelsespris (`price`)
* tekstbeskrivelse av årsaken til avvisning

---

### 4️⃣ Logikk for nye forsøk

```python
for attempt in range(...)
```

Logikken for nye forsøk er implementert **fullt ut i brukerkoden**:

* API-et prøver ikke på nytt automatisk
* brukeren avgjør hvor mange ganger det skal forsøkes
* det holdes en pause mellom forsøkene

Dette gjør det mulig å tilpasse seg skiftende markedsforhold.

---

### 5️⃣ Avslutning av løkken

Løkken avsluttes:

* når ordren er utført
* eller når alle forsøk er brukt opp

I begge tilfeller vet brukerkoden nøyaktig hva utfallet av operasjonen ble.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_send()`**:

* sender handelsordren
* forsøker å utføre den på serveren
* returnerer det tekniske resultatet
* garanterer ikke suksess
* prøver ikke på nytt

**Brukerkoden**:

* danner handelsbeslutningen
* definerer strategi for nye forsøk
* analyserer resultatet
* styrer risikoen ved gjentatte innsendinger

---

## Oppsummering

Metoden `order_send()` er det siste steget i handelskjeden:

> **beregning → validering → sending → resultat**

Korrekt bruk innebærer alltid:

* sjekk av `returned_code`
* håndtering av avvisninger
* bevisst styring av nye forsøk

Denne tilnærmingen gjør handelssystemer robuste og forutsigbare under reelle markedsforhold.
