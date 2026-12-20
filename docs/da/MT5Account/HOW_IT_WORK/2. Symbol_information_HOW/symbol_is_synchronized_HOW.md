## symbol_is_synchronized — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `symbol_is_synchronized()` til at afgøre, **om et symbol er klar til brug**, og hvordan du ud fra det implementerer ventetid på symbolets synkronisering med serveren.

Symbolsynkronisering betyder, at:

* terminalen har indlæst data for instrumentet
* symbolet er tilgængeligt for hentning af kurser, sessions og ticks

Før synkroniseringen er fuldført, kan mange markedsmetoder returnere tomme eller forkerte data.

---

## Metodesignatur

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* `symbol` — navnet på handelssymbolet
* Metoden returnerer et objekt med et synkroniseringsflag
* Metoden starter ikke synkroniseringen, den rapporterer kun den aktuelle tilstand

---

## 🧩 Kodeeksempel — Ventetid på symbolsynkronisering

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} allerede synkroniseret")
        return True

    print(f"Vælger {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkroniseret efter {attempt + 1} forsøg")
            return True

        print(f"Forsøg {attempt + 1}/{max_retries}: venter stadig...")

    print(f"Kunne ikke synkronisere {symbol} efter {max_retries} forsøg")
    return False
```

Dette eksempel demonstrerer et typisk mønster: **kontrollér → start → vent → kontrollér igen**.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Kontrol af den aktuelle synkroniseringstilstand

```python
result = await account.symbol_is_synchronized(symbol)
```

På dette trin:

* udføres ét asynkront kald
* rapporterer serveren, om symbolet er synkroniseret
* er resultatet tilgængeligt i feltet `result.synchronized`

Hvis værdien er `True`, kræves der ikke yderligere arbejde.

---

### 2️⃣ Valg af symbol i terminalen

```python
await account.symbol_select(symbol, True)
```

Hvis symbolet endnu ikke er synkroniseret:

* bliver det tvunget valgt (tilføjet) til Market Watch
* dette starter indlæsningsprocessen af data for symbolet

Vigtigt: synkronisering sker ikke øjeblikkeligt.

---

### 3️⃣ Gentagne kontroller med ventetid

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Der er implementeret ventetid med stigende forsinkelse:

* første forsøg — efter 0,5 sekunder
* forsinkelsen øges gradvist derefter

Dette giver serveren mulighed for at fuldføre dataindlæsningen.

---

### 4️⃣ Kontrol af resultatet efter ventetid

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Efter hver pause:

* udføres en fornyet kontrol
* hvis synkroniseringen er fuldført, returnerer funktionen `True`

---

### 5️⃣ Håndtering af mislykket synkronisering

```python
print(f"Kunne ikke synkronisere {symbol} efter {max_retries} forsøg")
return False
```

Hvis symbolet ikke er synkroniseret efter alle forsøg:

* anses det for utilgængeligt
* der udføres ikke yderligere arbejde med det

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbol_is_synchronized()`**:

* rapporterer symbolets aktuelle synkroniseringstilstand
* starter ikke dataindlæsning
* venter ikke på, at synkroniseringen fuldføres

**`ensure_symbol_synchronized()`**:

* beslutter, hvad der skal gøres, når synkronisering mangler
* starter valg af symbolet
* implementerer ventetid og gentagne forsøg
* træffer den endelige beslutning

---

## Opsummering

Dette eksempel illustrerer et typisk mønster for arbejde med tilstande i lav-niveau API:

> **kontrollér tilstand → start handling → kontrollér igen → beslutning**

Metoden `symbol_is_synchronized()` leverer kun information om den aktuelle tilstand, mens al logik til ventetid og styring af synkroniseringsprocessen implementeres på brugerkodens side.
