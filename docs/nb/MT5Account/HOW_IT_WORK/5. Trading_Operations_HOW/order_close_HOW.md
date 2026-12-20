## order_close — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_close()` til å **faktisk lukke en allerede åpen handelsposisjon**.

I motsetning til beregnings- og valideringsmetoder starter `order_close()` en **faktisk handelsoperasjon** som:

* endrer kontotilstanden
* lukker posisjonen
* låser det finansielle resultatet

Metoden brukes når en posisjon allerede finnes og `ticket` er kjent.

---

## Metodesignatur

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Viktige punkter:

* metoden er asynkron
* utfører en handelsoperasjon
* arbeider med et bestemt ticket
* returnerer resultatet av utførelsen

---

## 🧩 Kodeeksempel — Lukke hele posisjonen

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = lukk posisjonen helt
    slippage=20      # maksimalt akseptabel slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Posisjon lukket")
else:
    print(f"[FAILED] Kode: {result.returned_code}")
    print(f"Beskrivelse: {result.returned_code_description}")
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Angi posisjonens ticket

```python
ticket=123456
```

Ticket identifiserer posisjonen entydig:

* metoden søker ikke etter posisjonen automatisk
* sjekker ikke på forhånd om den finnes
* ansvaret for at ticket er korrekt ligger hos brukeren

Hvis ticket er feil — returnerer serveren en feil.

---

### 2️⃣ Full lukking av posisjon via `volume = 0`

```python
volume=0
```

Egenskap ved parameteren:

* `0` betyr **lukk posisjonen helt**
* serveren bestemmer selv gjeldende posisjonsvolum
* det er ikke nødvendig å kjenne den faktiske størrelsen

Hvis du angir `volume > 0`, utføres en **delvis lukking**.

---

### 3️⃣ Kontroll av slippage

```python
slippage=20
```

Denne parameteren setter:

* maksimalt akseptabelt prisavvik
* vern mot ugunstig utførelse
* handelsbegrensning, ikke API-logikk

Hvis prisen har beveget seg utenfor det akseptable området — kan lukkingen bli avvist.

---

### 4️⃣ Utføre handelsoperasjonen

```python
result = await account.order_close(request)
```

På dette stadiet:

* sendes en handelskommando til serveren
* det gjøres et forsøk på å lukke posisjonen til markedspris
* kontotilstanden kan endre seg

Dette er en **usikker operasjon** i den forstand at den påvirker handelsresultatet.

---

### 5️⃣ Sjekke resultatet av utførelsen

```python
result.returned_code
```

Returkoden avgjør utfallet av operasjonen:

* `10009` — vellykket utførelse
* enhver annen verdi — avvisning

I tillegg returneres en tekstbeskrivelse av årsaken til avvisning.

Å sjekke resultatet er en obligatorisk del av korrekt bruk av metoden.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_close()`**:

* sender kommandoen om å lukke posisjonen
* forsøker å utføre den på serveren
* returnerer det tekniske resultatet

**Brukerkoden**:

* velger posisjonen som skal lukkes
* bestemmer lukkevolumet
* setter akseptabel slippage
* analyserer resultatet
* tar videre beslutninger

---

## Oppsummering

Metoden `order_close()` brukes til **eksplisitt og kontrollert lukking av posisjon**.

Korrekt bruksmønster:

> **lag forespørsel → send → sjekk resultat → handle videre**

Dette er en grunnleggende byggekloss for automatiserte handelssystemer, risikostyring og strategier for å gå ut av markedet.
