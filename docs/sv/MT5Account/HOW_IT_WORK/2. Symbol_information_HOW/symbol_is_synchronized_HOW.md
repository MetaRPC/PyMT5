## symbol_is_synchronized — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbol_is_synchronized()` för att avgöra **om en symbol är redo att användas**, och hur du utifrån den implementerar väntan på att symbolen ska synkroniseras med servern.

Att en symbol är synkroniserad innebär att:

* terminalen har laddat data för instrumentet
* symbolen är tillgänglig för att hämta noteringar, sessioner och ticks

Innan synkroniseringen är klar kan många marknadsmetoder returnera tom eller felaktig data.

---

## Metodsignatur

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `symbol` — trading-symbolens namn
* Metoden returnerar ett objekt med en synkroniseringsflagga
* Metoden startar inte synkroniseringen, den rapporterar bara det aktuella tillståndet

---

## 🧩 Kodexempel — Vänta på symbolsynkronisering

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} redan synkroniserad")
        return True

    print(f"Väljer {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkroniserad efter {attempt + 1} försök")
            return True

        print(f"Försök {attempt + 1}/{max_retries}: väntar fortfarande...")

    print(f"Kunde inte synkronisera {symbol} efter {max_retries} försök")
    return False
```

Detta exempel visar ett typiskt mönster: **kontrollera → starta → vänta → kontrollera igen**.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Kontrollera aktuellt synkroniseringstillstånd

```python
result = await account.symbol_is_synchronized(symbol)
```

I detta steg:

* utförs ett asynkront anrop
* servern rapporterar om symbolen är synkroniserad
* resultatet är tillgängligt i fältet `result.synchronized`

Om värdet är `True` krävs inget ytterligare arbete.

---

### 2️⃣ Välja symbolen i terminalen

```python
await account.symbol_select(symbol, True)
```

Om symbolen ännu inte är synkroniserad:

* väljs den (läggs till) i Market Watch med tvång
* detta startar processen att ladda data för symbolen

Viktigt: synkroniseringen sker inte omedelbart.

---

### 3️⃣ Upprepade kontroller med väntan

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Väntan med ökande fördröjning implementeras:

* första försöket — efter 0,5 sekunder
* fördröjningen ökar därefter gradvis

Detta ger servern tid att slutföra laddningen av data.

---

### 4️⃣ Kontrollera resultatet efter väntan

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Efter varje paus:

* utförs en förnyad kontroll
* om synkroniseringen är klar returnerar funktionen `True`

---

### 5️⃣ Hantera misslyckad synkronisering

```python
print(f"Kunde inte synkronisera {symbol} efter {max_retries} försök")
return False
```

Om symbolen inte är synkroniserad efter alla försök:

* anses den vara otillgänglig
* inget ytterligare arbete med den utförs

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbol_is_synchronized()`**:

* rapporterar symbolens aktuella synkroniseringstillstånd
* startar inte laddning av data
* väntar inte på att synkroniseringen ska slutföras

**`ensure_symbol_synchronized()`**:

* bestämmer vad som ska göras när synkronisering saknas
* startar val av symbolen
* implementerar väntan och återförsök
* fattar det slutliga beslutet

---

## Sammanfattning

Detta exempel illustrerar ett typiskt mönster för att arbeta med tillstånd i lågnivå-API:et:

> **kontrollera tillstånd → starta åtgärd → kontrollera igen → beslut**

Metoden `symbol_is_synchronized()` tillhandahåller endast information om det aktuella tillståndet, medan all logik för väntan och hantering av synkroniseringsprocessen implementeras på användarkodens sida.
