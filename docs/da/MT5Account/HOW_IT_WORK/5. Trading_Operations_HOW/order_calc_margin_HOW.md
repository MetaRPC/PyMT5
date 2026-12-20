## order_calc_margin — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_calc_margin()` til at **estimere en acceptabel positionsstørrelse ud fra den angivne risiko**.

Vigtigt: i dette eksempel **udføres ingen handelsoperation**. Metoden bruges udelukkende til beregning — som en lommeregner, ikke som en handling.

Eksemplets hovedopgave:

> at forstå, hvilket positionsvolumen der kan åbnes uden at overskride den angivne kontorisiko.

---

## Metodesignatur

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Nøglepunkter:

* metoden er asynkron
* åbner ingen handler
* reserverer ingen midler
* ændrer ikke kontoens state
* returnerer kun den beregnede margin-værdi

---

## 🧩 Kodeeksempel — Risikobaseret positionsstørrelse

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Beregn positionsstørrelse ud fra risikoprocent"""

    # Hent kontooversigtsoplysninger
    summary = await account.account_summary()

    # Maksimal acceptabel risiko i penge
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risikobaseret positionsstørrelse for {symbol}:")
    print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
    print(f"  Risiko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Tjek flere mulige volumener
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volumen':<10} {'Margin':<15} {'% af saldo':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # beregnet pris
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af kontosaldoen

```python
summary = await account.account_summary()
```

På dette trin:

* hentes den aktuelle kontosaldo
* den bruges som grundlag for risikoberegningen

Dette er kildedata, som ikke er relateret til handel.

---

### 2️⃣ Omregning af risiko fra procent til penge

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Eksempel:

* saldo = $10.000
* risiko = 2%
* acceptabel risiko = $200

Dette er **ren forretningslogik hos brugeren**, ikke en del af API'et.

---

### 3️⃣ Dannelse af en hypotetisk handel

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Vigtigt at forstå:

* handlen **åbnes ikke**
* parametrene bruges kun til beregning
* `open_price` kan være en betinget værdi

Anmodningen beskriver en *planlagt*, ikke en reel operation.

---

### 4️⃣ Beregning af den påkrævede margin

```python
result = await account.order_calc_margin(request)
```

På dette trin:

* beregner serveren margin
* kontoindstillinger, symbol og ordretype tages i betragtning
* der returneres ét enkelt tal — `result.margin`

Ingen kontostate ændres i processen.

---

### 5️⃣ Sammenligning med den acceptable risiko

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Her gør brugerkoden følgende:

* sammenligner den beregnede margin med den acceptable risiko
* træffer en beslutning om, hvorvidt dette volumen er acceptabelt

API'et deltager ikke i dette trin.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_calc_margin()`**:

* udfører margin-beregningen på serversiden
* åbner ingenting
* påvirker ikke kontoen

**Brugerkode**:

* definerer risikoen
* vælger volumener
* fortolker resultatet
* træffer handelsbeslutninger

---

## Opsummering

Dette eksempel illustrerer et sikkert og korrekt mønster:

> **planlæg handel → beregn margin → vurder risiko → træf beslutning**

Metoden `order_calc_margin()` er netop beregnet til planlægningsfasen og bør bruges **før en handel åbnes**, ikke bagefter.

Den gør det muligt at træffe informerede beslutninger uden at risikere kontoens state.
