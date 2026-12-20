## symbol_info_tick — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbol_info_tick()` för att hämta den aktuella ticken för en symbol och utföra **egen validering av marknadsdata före trading**.

En tick är den senaste tillgängliga marknadsinformationen (Bid, Ask, tid osv.). I sig själv garanterar den inte att datan är lämplig för handel, så exemplet visar direkt hur denna data valideras på användarsidan.

---

## Metodsignatur

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `symbol` — trading-symbolens namn
* Metoden returnerar ett objekt med den senast kända ticken
* Metoden utför inga kontroller av om datan är korrekt

---

## 🧩 Kodexempel — Tick-validering före trading

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ogiltiga priser: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ogiltig spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Ticken är för gammal: {age} sekunder")
                return False

        print("Tick-validering godkänd")
        return True

    except Exception as e:
        print(f"Valideringsfel: {e}")
        return False
```

Detta exempel visar en typisk säkerhetskontroll som utförs **innan trading-operationer skickas**.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta senaste ticken

```python
tick = await account.symbol_info_tick(symbol)
```

I detta steg:

* utförs ett asynkront anrop
* terminalen returnerar den senast kända ticken för symbolen
* `tick`-objektet innehåller priser och tid

Metoden returnerar data "som den är", utan tolkning.

---

### 2️⃣ Kontrollera Bid- och Ask-priser

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Förekomsten av giltiga priser kontrolleras:

* värden `<= 0` indikerar avsaknad av giltiga noteringar
* sådan data kan inte användas för handel

---

### 3️⃣ Kontrollera spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Här kontrolleras prisernas logiska korrekthet:

* Ask måste vara större än Bid
* spread måste vara positiv

---

### 4️⃣ Kontrollera tickens färskhet

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tickens tid jämförs med aktuell tid:

* `tick.time_utc` — Unix-timestamp
* tickens ålder beräknas i sekunder

---

```python
if age > 10:
```

Exemplet använder en egen regel:

* en tick som är äldre än 10 sekunder anses olämplig för handel

Detta är inte en API-regel, utan ett beslut i applikationskoden.

---

### 5️⃣ Lyckad validering

```python
print("Tick-validering godkänd")
return True
```

Om alla kontroller passerar anses ticken vara giltig.

---

### 6️⃣ Felhantering

```python
except Exception:
    return False
```

Ett eventuellt error vid hämtning eller kontroll av ticken leder till att handel förhindras.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbol_info_tick()`**:

* returnerar den senaste ticken
* kontrollerar inte dess korrekthet
* bedömer inte datans färskhet

**`validate_tick()`**:

* kontrollerar priser
* kontrollerar spread
* kontrollerar tickens ålder
* fattar beslutet om handel är tillåten

---

## Sammanfattning

Detta exempel illustrerar det grundläggande mönstret för att arbeta med lågnivå-API:et:

> **lågnivådata → egen validering → trading-beslut**

Metoden `symbol_info_tick()` tillhandahåller rå marknadsdata, medan all logik för tolkning och validering av den ligger kvar på användarsidan.
