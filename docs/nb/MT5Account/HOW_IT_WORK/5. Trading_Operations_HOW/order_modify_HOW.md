## order_modify — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_modify()` til å **endre parametere på en ordre som allerede finnes**, nærmere bestemt — **å endre inngangsprisen på en ventende ordre**.

Viktig å forstå:

* ordren **finnes allerede**
* den har et `ticket`
* metoden **oppretter ikke en ny ordre**
* metoden **åpner ikke en posisjon**

Den brukes når du må tilpasse en tidligere lagt inn ordre til den aktuelle markedssituasjonen.

---

## Metodesignatur

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Viktige punkter:

* metoden er asynkron
* utfører en reell handelshandling
* arbeider med en eksisterende ordre via `ticket`
* endrer **bare eksplisitt angitte parametere**

---

## 🧩 Kodeeksempel — Endre pris på ventende ordre

```python
# Hent gjeldende instrumentpris
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Beregn ny pris (15 pip under markedet)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Lag forespørsel om ordreendring
request = OrderModifyRequest(
    ticket=789012,      # ticket for eksisterende ventende ordre
    stop_loss=0,        # SL endres ikke
    take_profit=0,      # TP endres ikke
    price=new_price     # ny inngangspris
)

result = await account.order_modify(request)
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente gjeldende markedspris

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

I dette steget:

* forespørres siste tick for symbolet
* gjeldende bid-pris brukes
* API-et returnerer bare markedsdata, uten handelslogikk

Prisen brukes som grunnlag for å beregne den nye ordreprisen.

---

### 2️⃣ Beregne ny pris for ventende ordre

```python
new_price = current_bid - (15 * pip_size)
```

Dette er brukerens handelslogikk:

* ordren flyttes under gjeldende pris
* typisk scenario for BUY LIMIT
* størrelsen på flyttingen (15 pip) settes av strategien

API-et deltar ikke i dette steget.

---

### 3️⃣ Lage OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Viktige punkter:

* `ticket` — identifikator for ordren som endres
* **bare parameteren `price` endres**
* SL- og TP-parametere er eksplisitt angitt som uendrede

Metoden `order_modify()` gjør ingen antakelser og endrer ikke parametere som ikke ble sendt med.

---

### 4️⃣ Sende endringskommandoen

```python
result = await account.order_modify(request)
```

På dette stadiet:

* sendes en handelskommando til serveren
* serveren sjekker at den nye prisen er gyldig
* brokerbegrensninger og handelsregler tas med i vurderingen

Ordren blir enten endret, eller operasjonen blir avvist.

---

### 5️⃣ Resultat av operasjonen

Svaret inneholder:

* kode for utførelse av operasjonen
* beskrivelse av resultatet
* oppdatert informasjon om ordren

Resultatet **må sjekkes** av brukerkoden.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_modify()`**:

* tar imot forespørsel om ordreendring
* forsøker å anvende endringene på serveren
* returnerer det tekniske resultatet
* beregner ikke handelslogikk

**Brukerkoden**:

* avgjør når og hvorfor ordren skal endres
* beregner den nye prisen
* velger parametere som skal endres
* analyserer resultatet av operasjonen

---

## Oppsummering

Metoden `order_modify()` brukes til **presis endring av parametere på eksisterende ordre**.

Korrekt bruksmønster:

> **hent markedsdata → beregn nye parametere → send endring → sjekk resultat**

Den er et nøkkelverktøy for dynamisk styring av ventende ordre i automatiserte handelsstrategier.
