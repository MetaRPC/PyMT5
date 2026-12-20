## symbol_is_synchronized — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbol_is_synchronized()` til å avgjøre **om et symbol er klart til bruk**, og hvordan du ut fra det venter på at symbolet synkroniseres med serveren.

Synkronisering av et symbol betyr at:

* terminalen har lastet data for instrumentet
* symbolet er tilgjengelig for å hente kurser, økter og ticks

Før synkroniseringen er ferdig, kan mange markedsmetoder returnere tomme eller feil data.

---

## Metodesignatur

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `symbol` — navn på handelssymbolet
* Metoden returnerer et objekt med synkroniseringsflagg
* Metoden starter ikke synkronisering, den rapporterer bare gjeldende tilstand

---

## 🧩 Kodeeksempel — Vente på synkronisering av symbol

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} er allerede synkronisert")
        return True

    print(f"Velger {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkronisert etter {attempt + 1} forsøk")
            return True

        print(f"Forsøk {attempt + 1}/{max_retries}: venter fortsatt...")

    print(f"Klarte ikke å synkronisere {symbol} etter {max_retries} forsøk")
    return False
```

Dette eksempelet viser et typisk mønster: **sjekk → start → vent → sjekk på nytt**.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Sjekke gjeldende synkroniseringstilstand

```python
result = await account.symbol_is_synchronized(symbol)
```

I dette steget:

* utføres ett asynkront kall
* serveren rapporterer om symbolet er synkronisert
* resultatet er tilgjengelig i feltet `result.synchronized`

Hvis verdien er `True`, trengs det ikke mer arbeid.

---

### 2️⃣ Velge symbolet i terminalen

```python
await account.symbol_select(symbol, True)
```

Hvis symbolet ennå ikke er synkronisert:

* velges det tvunget (legges til) i Market Watch
* dette starter datainnlastingen for symbolet

Viktig: synkronisering skjer ikke med en gang.

---

### 3️⃣ Gjentatte sjekker med venting

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Venting med økende forsinkelse er implementert:

* første forsøk — etter 0,5 sekunder
* forsinkelsen øker deretter gradvis

Dette gir serveren tid til å fullføre datainnlastingen.

---

### 4️⃣ Sjekke resultatet etter venting

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Etter hver pause:

* utføres en ny sjekk
* hvis synkroniseringen er ferdig, returnerer funksjonen `True`

---

### 5️⃣ Håndtere mislykket synkronisering

```python
print(f"Klarte ikke å synkronisere {symbol} etter {max_retries} forsøk")
return False
```

Hvis symbolet ikke er synkronisert etter alle forsøkene:

* regnes det som utilgjengelig
* utføres det ikke mer arbeid med det

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbol_is_synchronized()`**:

* rapporterer gjeldende synkroniseringstilstand for symbolet
* starter ikke datainnlasting
* venter ikke på at synkroniseringen skal bli ferdig

**`ensure_symbol_synchronized()`**:

* avgjør hva som skal gjøres når synkronisering mangler
* starter valg av symbolet
* implementerer venting og nye forsøk
* tar den endelige beslutningen

---

## Oppsummering

Dette eksempelet illustrerer et typisk mønster for arbeid med tilstander i lavnivå-API:

> **sjekk tilstand → start handling → sjekk på nytt → beslutning**

Metoden `symbol_is_synchronized()` gir bare informasjon om gjeldende tilstand, mens all logikk for venting og styring av synkroniseringsprosessen er implementert i brukerkoden.
