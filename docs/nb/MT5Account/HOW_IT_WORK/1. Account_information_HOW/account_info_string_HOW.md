## account_info_string — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter en **strengegenskap for en handelskonto** med den asynkrone lavnivåmetoden `account_info_string()`.

Metoden brukes til å be om verdier som i MetaTrader er representert som strenger: servernavn, kontonavn, innskuddsvaluta og andre tekstparametere.

Metoden utfører **én forespørsel** og returnerer **én strengverdi (`str`)**.

---

## Metodesignatur

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `property_id` angir **hvilken strengegenskap** som skal hentes
* `deadline` og `cancellation_event` styrer kjøretiden
* Resultatet returneres som en vanlig Python-streng (`str`)

---

## 🧩 Kodeeksempel — Bekrefte servertilkobling

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Koblet til {server}, forventet {expected_server}")
        return False

    print(f"[OK] Bekreftet: Koblet til {server}")
    return True
```

I dette eksempelet brukes `account_info_string()` til å hente servernavnet og deretter bekrefte at kontoen er koblet til det forventede handelsmiljøet.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Be om en strengegenskap

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

I dette steget bes det om én strengegenskap for kontoen.

* `ACCOUNT_SERVER` angir **hvilken verdi som skal hentes**
* Metoden venter asynkront på svaret
* Resultatet er en vanlig Python-streng

Hva som IKKE skjer her:

* Ingen validering av strenginnholdet
* Ingen normalisering av store og små bokstaver
* Ingen tolkning av verdien

Metoden returnerer bare tekstverdien som ble mottatt fra terminalen.

---

### 2️⃣ Arbeide med den hentede strengen

```python
if server.lower() != expected_server.lower():
```

Etter at verdien er mottatt, starter logikken i brukerapplikasjonen.

I dette eksempelet:

* `server` — det faktiske servernavnet som ble mottatt fra terminalen
* `expected_server` — servernavnet som brukeren eller strategien forventer

Begge verdiene gjøres om til små bokstaver, slik at sammenligningen er uavhengig av store og små bokstaver.

---

### 3️⃣ Reagere på sjekkresultatet

```python
print(f"[WARNING] Koblet til {server}, forventet {expected_server}")
return False
```

Hvis serveren ikke stemmer:

* En advarsel skrives ut
* Funksjonen returnerer `False`

Dette er et bevisst valg i applikasjonskoden. Selve metoden `account_info_string()`:

* Vet ikke hvilken server som regnes som riktig
* Tar ingen beslutninger om tilkoblingen er gyldig

---

```python
print(f"[OK] Bekreftet: Koblet til {server}")
return True
```

Hvis serveren stemmer:

* En bekreftelse skrives ut
* Funksjonen returnerer `True`

---

## Oppsummering

I dette eksempelet brukes `account_info_string()` som en enkel kilde til kontoens strengparametere.

Metoden returnerer én strengverdi, mens all sjekklogikk og reaksjon på resultatet ligger helt hos den kallende koden.
