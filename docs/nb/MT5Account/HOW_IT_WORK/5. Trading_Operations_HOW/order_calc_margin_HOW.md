## order_calc_margin — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_calc_margin()` til å **anslå akseptabel posisjonsstørrelse ut fra angitt risiko**.

Viktig: i dette eksempelet **utføres ingen handelsoperasjon**. Metoden brukes utelukkende til beregning — som en kalkulator, ikke som en handling.

Hovedoppgaven i eksempelet:

> forstå hvilket posisjonsvolum som kan åpnes uten å overskride den angitte kontorisikoen.

---

## Metodesignatur

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Viktige punkter:

* metoden er asynkron
* åpner ikke handler
* reserverer ikke midler
* endrer ikke kontotilstanden
* returnerer bare den beregnede marginverdien

---

## 🧩 Kodeeksempel — Posisjonsstørrelse basert på risiko

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Beregn posisjonsstørrelse ut fra risikoprosent"""

    # Hent sammendrag av kontoinformasjon
    summary = await account.account_summary()

    # Maksimal akseptabel risiko i penger
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Posisjonsstørrelse basert på risiko for {symbol}:")
    print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
    print(f"  Risiko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Sjekk flere mulige volum
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volum':<10} {'Margin':<15} {'% av saldo':<15}")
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
        status = "[OK]" if margin_percent <= risk_percent else "[FOR HØY]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente kontosaldo

```python
summary = await account.account_summary()
```

I dette steget:

* hentes gjeldende kontosaldo
* den brukes som grunnlag for risikoberegningen

Dette er kildedata, uten tilknytning til handel.

---

### 2️⃣ Gjøre om risiko fra prosent til penger

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Eksempel:

* saldo = $10 000
* risiko = 2 %
* akseptabel risiko = $200

Dette er **ren forretningslogikk hos brukeren**, ikke en del av API-et.

---

### 3️⃣ Lage en hypotetisk handel

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Viktig å forstå:

* handelen **åpnes ikke**
* parameterne brukes bare til beregning
* `open_price` kan være en betinget verdi

Forespørselen beskriver en *planlagt*, ikke en reell operasjon.

---

### 4️⃣ Beregne nødvendig margin

```python
result = await account.order_calc_margin(request)
```

I dette steget:

* serveren beregner marginen
* kontoinnstillinger, symbol og ordretype tas med i beregningen
* det returneres ett tall — `result.margin`

Ingen kontotilstand endres underveis.

---

### 5️⃣ Sammenligne med akseptabel risiko

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Her gjør brukerkoden følgende:

* sammenligner den beregnede marginen med akseptabel risiko
* tar en beslutning om dette volumet er akseptabelt

API-et deltar ikke i dette steget.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_calc_margin()`**:

* utfører marginberegning på serversiden
* åpner ingenting
* påvirker ikke kontoen

**Brukerkoden**:

* definerer risiko
* velger volum
* tolker resultatet
* tar handelsbeslutninger

---

## Oppsummering

Dette eksempelet illustrerer et trygt og korrekt mønster:

> **planlegg handel → beregn margin → vurder risiko → ta beslutning**

Metoden `order_calc_margin()` er ment nettopp for planleggingsfasen og bør brukes **før en handel åpnes**, ikke etterpå.

Den gjør det mulig å ta informerte beslutninger uten å risikere kontotilstanden.
