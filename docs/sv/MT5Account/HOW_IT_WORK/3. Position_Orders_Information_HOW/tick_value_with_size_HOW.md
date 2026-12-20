## tick_value_with_size — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `tick_value_with_size()` för att hämta **tick value och tick size för ett instrument** och använda denna data för att **beräkna ett godtagbart Stop Loss-avstånd** för en given maximal förlust.

Metoden används som en källa för instrumentets marknadsparametrar, medan alla riskberäkningar utförs på användarkodens sida.

---

## Metodsignatur

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* metoden är asynkron och anropas med `await`
* tar emot en lista med symboler (även om bara en behövs)
* returnerar parametrar för tick value och tick size
* utför inga risk- eller SL-beräkningar

---

## 🧩 Kodexempel — Beräkna Stop Loss-avstånd

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beräkna maximalt SL-avstånd för en given maximal förlust"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Beräkna tillåtna pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-beräkning för {symbol}:")
    print(f"  Volym: {lots} lots")
    print(f"  Max förlust: ${max_loss:.2f}")
    print(f"  Vinst per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL-avstånd: {max_pips:.1f} pips")

    return max_pips
```

Detta exempel visar en komplett beräkning av Stop Loss-parametern på användarnivå baserad på marknadsdata.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta instrumentets tick-parametrar

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

I detta steg:

* utförs en asynkron begäran
* servern returnerar instrumentets parametrar
* data kommer som en `symbol_tick_size_infos`-lista

Metoden vet inte hur dessa värden kommer att användas.

---

### 2️⃣ Kontrollera att symboldata finns tillgänglig

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Detta är ett skydd på användarnivå:

* kontrollerar om servern returnerade data
* avbryter beräkningen om data saknas

---

### 3️⃣ Extrahera symboldata

```python
info = data.symbol_tick_size_infos[0]
```

Varje element innehåller:

* `TradeTickValue` — värdet av en tick
* tick size och kontraktsparametrar

Användaren väljer vilka fält som ska användas.

---

### 4️⃣ Beräkna pip-värdet

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Affärslogiken börjar här:

* tick value skalas
* positionens volym i lots tas med i beräkningen
* ett antagande om pip-storlek används

API:et utför inte denna beräkning.

---

### 5️⃣ Beräkna godtagbart Stop Loss-avstånd

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

I detta steg:

* konverteras den maximalt godtagbara förlusten till pips
* läggs skydd mot division med noll till

Detta är helt och hållet ett beslut på användarnivå.

---

### 6️⃣ Utskrift och returnering av resultat

```python
return max_pips
```

Funktionen returnerar ett redan tolkat värde, redo att användas i trading-beslut.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`tick_value_with_size()`**:

* returnerar parametrar för tick value och tick size
* känner inte till positionens volym
* känner inte till den godtagbara risken
* beräknar inte Stop Loss

**Användarkod**:

* sätter volym och risk
* utför alla beräkningar
* fattar trading-beslut

---

## Sammanfattning

Detta exempel illustrerar ett grundläggande riskmönster:

> **hämta marknadsparametrar → beräkna risk → bestäm trading-nivåer**

Metoden `tick_value_with_size()` tillhandahåller källdatan, medan all logik för riskhantering implementeras på användarsidan.
