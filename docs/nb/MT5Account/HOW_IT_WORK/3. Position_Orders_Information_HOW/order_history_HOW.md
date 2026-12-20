## order_history — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `order_history()` til å hente **historiske handelsdata for et gitt tidsintervall** og utføre **egen handelsanalyse** på klientsiden.

I dette scenarioet brukes metoden som kilde til rådata for å beregne:

* antall vinnende handler
* antall tapende handler
* andel vinnende handler
* samlet gevinst og tap

All analyselogikk implementeres i brukerkoden.

---

## Metodesignatur

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `from_dt` / `to_dt` definerer tidsintervallet for henting av historikk
* `items_per_page=0` slår av paginering og returnerer alle data på én gang
* Metoden returnerer historiske poster uten analyse

---

## 🧩 Kodeeksempel — Analyse av vinnende og tapende handler

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser vinnende mot tapende handler"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Handelsstatistikk:")
    print(f"  Totalt handler: {total_trades}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tap: {losses}")
    print(f"  Gevinst fra vinnere: ${total_win_profit:.2f}")
    print(f"  Tap fra tapere: ${total_loss_profit:.2f}")
    print(f"  Netto gevinst: ${result['net_profit']:+.2f}")

    return result
```

Dette eksempelet viser et komplett analyseforløp på brukernivå, bygget oppå rå historiske data.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Kalle metoden order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

I dette steget:

* utføres én asynkron forespørsel
* serveren returnerer alle historiske poster innenfor det gitte tidsintervallet
* det brukes ingen filtrering, aggregering eller klassifisering

Resultatet representerer **rå historiske handelsdata**.

---

### 2️⃣ Initialisere tellere og akkumulatorer

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Disse variablene er en del av brukerlogikken:

* API-et følger ikke med på statistikk over gevinst og tap
* alle tellere initialiseres manuelt

---

### 3️⃣ Gå gjennom historiske poster

```python
for item in data.history_data:
```

`history_data` er en liste med historikkposter.

Hver post kan representere ulike enheter (ordrer, handler osv.), så brukerkoden må avgjøre hva som skal behandles.

---

### 4️⃣ Filtrere bare utførte handler

```python
if item.history_deal:
```

I dette eksempelet:

* analyseres bare utførte handler
* poster uten en handel hoppes over

Denne filtreringsregelen er helt og holdent definert av brukeren.

---

### 5️⃣ Klassifisere handler etter gevinst

```python
profit = item.history_deal.profit
```

Gevinstverdien klassifiseres deretter:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API-et definerer ikke hva som regnes som gevinst eller tap.

---

### 6️⃣ Beregne endelig statistikk

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Alle statistiske beregninger utføres i brukerkoden, inkludert håndtering av grensetilfeller.

---

### 7️⃣ Bygge resultatobjektet

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Det endelige analyseresultatet er en ren konstruksjon på klientsiden.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_history()`**:

* henter historiske handelsposter
* filtrerer etter tidsintervall
* støtter sortering og paginering
* analyserer eller aggregerer ikke dataene

**Brukerkode**:

* velger hvilke poster som skal behandles
* definerer logikk for gevinst og tap
* beregner statistikk
* produserer analyseutdata

---

## Oppsummering

Dette eksempelet illustrerer standardmønsteret for arbeid med historiske data:

> **hent rå historikk → filtrer poster → analyser resultater → bygg statistikk**

Metoden `order_history()` gir tilgang til historiske data, mens all analyse- og beslutningslogikk blir på brukersiden.
