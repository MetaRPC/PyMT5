## order_calc_margin — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_calc_margin()` gebruikt om **de acceptabele positiegrootte op basis van een opgegeven risico te schatten**.

Belangrijk: in dit voorbeeld wordt **geen trading-operatie uitgevoerd**. De methode wordt uitsluitend gebruikt voor berekening — als rekenmachine, niet als actie.

De hoofdtaak van het voorbeeld:

> begrijpen welk positievolume kan worden geopend zonder het opgegeven accountrisico te overschrijden.

---

## Methodesignatuur

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Belangrijkste punten:

* de methode is asynchroon
* opent geen trades
* reserveert geen gelden
* wijzigt de accountstatus niet
* geeft alleen de berekende margewaarde terug

---

## 🧩 Codevoorbeeld — Risicogebaseerde positiegrootte

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Positiegrootte berekenen op basis van het risicopercentage"""

    # Samenvattingsinformatie van het account ophalen
    summary = await account.account_summary()

    # Maximaal acceptabel risico in geld
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risicogebaseerde positiegrootte voor {symbol}:")
    print(f"  Accountsaldo: ${summary.account_balance:,.2f}")
    print(f"  Risico: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Meerdere mogelijke volumes controleren
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Marge':<15} {'% van saldo':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # berekende prijs
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het accountsaldo ophalen

```python
summary = await account.account_summary()
```

Bij deze stap:

* wordt het huidige accountsaldo verkregen
* wordt het gebruikt als basis voor de risicoberekening

Dit zijn brongegevens die geen verband houden met traden.

---

### 2️⃣ Risico omzetten van percentage naar geld

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Voorbeeld:

* saldo = $10,000
* risico = 2%
* acceptabel risico = $200

Dit is **pure bedrijfslogica van de gebruiker**, geen onderdeel van de API.

---

### 3️⃣ Een hypothetische trade vormen

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Belangrijk om te begrijpen:

* de trade **wordt niet geopend**
* de parameters worden alleen gebruikt voor de berekening
* `open_price` kan een voorwaardelijke waarde zijn

Het verzoek beschrijft een *geplande*, geen echte operatie.

---

### 4️⃣ De vereiste marge berekenen

```python
result = await account.order_calc_margin(request)
```

Bij deze stap:

* berekent de server de marge
* worden de accountinstellingen, het symbool en het ordertype meegenomen
* wordt er één getal teruggegeven — `result.margin`

Er wordt in dit proces geen accountstatus gewijzigd.

---

### 5️⃣ Vergelijken met het acceptabele risico

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Hier doet de gebruikerscode het volgende:

* de berekende marge vergelijken met het acceptabele risico
* beslissen of dit volume acceptabel is

De API neemt niet deel aan deze stap.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_calc_margin()`**:

* voert de margeberekening aan de serverkant uit
* opent niets
* heeft geen invloed op het account

**Gebruikerscode**:

* definieert het risico
* selecteert de volumes
* interpreteert het resultaat
* neemt de trading-beslissingen

---

## Samenvatting

Dit voorbeeld illustreert een veilig en correct patroon:

> **trade plannen → marge berekenen → risico beoordelen → beslissing nemen**

De methode `order_calc_margin()` is juist bedoeld voor de planningsfase en moet worden gebruikt **voordat een trade wordt geopend**, niet daarna.

Ze maakt het mogelijk om weloverwogen beslissingen te nemen zonder de accountstatus te riskeren.
