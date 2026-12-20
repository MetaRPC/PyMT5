## on_position_profit — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivå stream-metoden `on_position_profit()` til å **reagere på endringer i gevinst for åpne posisjoner i sanntid** og utføre automatiske handelshandlinger når en angitt betingelse er oppfylt.

I dette tilfellet implementeres en logisk take-profit:

> hvis posisjonsgevinsten når en angitt verdi — lukkes posisjonen automatisk.

Viktig: dette er **ikke en TP på serversiden**, men brukerlogikk bygget oppå oppdateringsstreamen.

---

## Metodesignatur

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Viktige punkter:

* metoden er asynkron og streamende (`async for`)
* virker over tid, ikke som et engangskall
* returnerer **oppdateringer**, ikke et fullstendig tilstandsøyeblikksbilde
* tar ikke handelsbeslutninger

---

## 🧩 Kodeeksempel — Automatisk take-profit ved gevinstmål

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
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Posisjon #{pos.ticket} lukket")
            else:
                print(f"[FAILED] Kode: {result.returned_code}")
                print(f"Beskrivelse: {result.returned_code_description}")
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Abonnere på streamen med gevinstoppdateringer

```python
async for update in account.on_position_profit(...):
```

På dette stadiet:

* opprettes et abonnement på gevinstoppdateringer
* serveren sender data periodisk
* løkken kjører til den stoppes eksplisitt

Dette er en **stream**, ikke en vanlig forespørsel.

---

### 2️⃣ Oppdateringsintervall

```python
interval_ms=500
```

Parameteren setter:

* hvor ofte serveren spørres
* balansen mellom ferskhet og belastning

Metoden virker ikke «ved markedshendelse», men med et angitt intervall.

---

### 3️⃣ Filtrere tomme oppdateringer

```python
ignore_empty=True
```

Når dette er slått på:

* hoppes rammer uten endringer over
* brukerkoden mottar bare meningsfulle hendelser

Dette forenkler behandlingen og reduserer støy.

---

### 4️⃣ Arbeide bare med endrede posisjoner

```python
for pos in update.updated_positions:
```

Viktig:

* ikke alle posisjoner kommer med i hver oppdatering
* bare de der gevinsten har endret seg
* dette er et typisk hendelsesdrevet mønster

---

### 5️⃣ Sjekke brukerens betingelse

```python
if pos.profit >= target_profit:
```

Her utføres **brukerens forretningslogikk**:

* API-et vet ikke hva målgevinst er
* API-et sammenligner ikke verdier
* API-et rapporterer bare fakta

---

### 6️⃣ Starte handelshandlingen

```python
result = await account.order_close(close_req)
```

Når betingelsen er oppfylt:

* sendes en kommando om å lukke posisjonen
* kontotilstanden kan endre seg
* det utføres en reell handelsoperasjon

---

### 7️⃣ Sjekke resultatet av lukkingen

```python
if result.returned_code == 10009:
```

Selv automatisk lukking:

* regnes ikke som vellykket som standard
* krever sjekk av resultatet (kode 10009 = vellykket utførelse)
* kan bli avvist av serveren

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`on_position_profit()`**:

* leverer streamen med gevinstoppdateringer
* tar ikke beslutninger
* lukker ikke posisjoner

**`order_close()`**:

* utfører handelshandlingen
* forsøker å lukke posisjonen
* returnerer resultatet

**Brukerkode**:

* setter målgevinst
* tar beslutningen om lukking
* kobler hendelse og handling

---

## Arkitekturmønster

Dette eksempelet illustrerer et grunnleggende mønster:

> **stream → betingelse → handling**

Eller i termer for handelsstrategi:

> **observasjon → utløser → utførelse**

---

## Oppsummering

Metoden `on_position_profit()` er laget for **reaktiv kontroll av posisjonstilstand**.

Den gjør det mulig å bygge egne styringsstrategier:

* take-profit
* trailing-logikk
* risikobaserte utganger

samtidig som den forblir strengt en lavnivå datakilde, ikke en mekanisme for beslutningstaking.
