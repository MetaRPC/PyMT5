## order_calc_margin — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_calc_margin()` för att **uppskatta en lämplig positionsstorlek utifrån angiven risk**.

Viktigt: i detta exempel **utförs ingen handelsoperation**. Metoden används uteslutande för beräkning — som en kalkylator, inte som en handling.

Exemplets huvuduppgift:

> att förstå vilken positionsvolym som kan öppnas utan att överskrida den angivna risken för kontot.

---

## Metodsignatur

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Viktiga punkter:

* metoden är asynkron
* öppnar inga affärer
* reserverar inga medel
* ändrar inte kontots tillstånd
* returnerar endast det beräknade marginalvärdet

---

## 🧩 Kodexempel — Riskbaserad positionsstorlek

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Beräkna positionsstorlek utifrån riskprocent"""

    # Hämta kontots sammanfattning
    summary = await account.account_summary()

    # Högsta tillåtna risk i pengar
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Riskbaserad positionsstorlek för {symbol}:")
    print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Kontrollera flera möjliga volymer
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volym':<10} {'Marginal':<15} {'% av saldo':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # beräknat pris
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta kontosaldot

```python
summary = await account.account_summary()
```

I detta steg:

* hämtas kontots aktuella saldo
* det används som grund för riskberäkningen

Detta är källdata, inte relaterat till handel.

---

### 2️⃣ Omvandla risk från procent till pengar

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Exempel:

* saldo = $10,000
* risk = 2%
* tillåten risk = $200

Detta är **ren affärslogik hos användaren**, inte en del av API:et.

---

### 3️⃣ Skapa en hypotetisk affär

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Viktigt att förstå:

* affären **öppnas inte**
* parametrarna används endast för beräkning
* `open_price` kan vara ett villkorligt värde

Begäran beskriver en *planerad*, inte en verklig operation.

---

### 4️⃣ Beräkna den nödvändiga marginalen

```python
result = await account.order_calc_margin(request)
```

I detta steg:

* servern beräknar marginalen
* kontoinställningar, symbol och ordertyp tas i beaktande
* ett enda tal returneras — `result.margin`

Inget kontotillstånd ändras under processen.

---

### 5️⃣ Jämföra med tillåten risk

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Här gör användarkoden följande:

* jämför den beräknade marginalen med den tillåtna risken
* fattar beslut om denna volym är acceptabel

API:et deltar inte i detta steg.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_calc_margin()`**:

* utför marginalberäkning på serversidan
* öppnar ingenting
* påverkar inte kontot

**Användarkoden**:

* definierar risken
* väljer volymer
* tolkar resultatet
* fattar handelsbeslut

---

## Sammanfattning

Detta exempel illustrerar ett säkert och korrekt mönster:

> **planera affären → beräkna marginalen → bedöm risken → fatta beslut**

Metoden `order_calc_margin()` är avsedd just för planeringsstadiet och bör användas **innan en affär öppnas**, inte efteråt.

Den gör det möjligt att fatta välgrundade beslut utan att riskera kontots tillstånd.
