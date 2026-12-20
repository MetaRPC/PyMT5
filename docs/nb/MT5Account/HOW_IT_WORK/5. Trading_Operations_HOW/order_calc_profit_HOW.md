## order_calc_profit — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker lavnivåmetoden `order_calc_profit()` til å **beregne potensiell fortjeneste eller tap før en handel utføres**.

Viktig: i dette eksempelet **utføres ingen handelsoperasjon**. Metoden brukes utelukkende til beregning — som en kalkulator, ikke som en handling.

Hovedoppgaven i eksempelet:

> beregne risiko/gevinst-forholdet for å vurdere om handelen er levedyktig før en posisjon åpnes.

---

## Metodesignatur

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Viktige punkter:

* metoden er asynkron
* åpner ikke handler
* reserverer ikke midler
* endrer ikke kontotilstanden
* returnerer bare den beregnede verdien for fortjeneste/tap

---

## 🧩 Kodeeksempel — Beregning av risiko/gevinst

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pip SL
        take_profit = 1.10100  # 100 pip TP

        # Beregn potensielt tap (treff på SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beregn potensiell fortjeneste (treff på TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISIKO/GEVINST-ANALYSE]")
        print(f"  Inngang: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Gevinst: ${reward:.2f})")
        print(f"  R:R-forhold: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Tilkobling og oppsett

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

I dette steget:

* opprettes en MT5Account-instans med tilkoblingsopplysninger
* det etableres tilkobling til MetaTrader 5-terminalen via gRPC
* grunnleggende diagramsymbol angis for initialisering

Dette er standard tilkoblingsprosedyre som kreves før alle operasjoner.

---

### 2️⃣ Definere handelsparametere

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pip SL
take_profit = 1.10100  # 100 pip TP
```

Her:

* defineres inngangsprisen (planlagt åpningspris)
* stop loss-nivået settes 50 pip under inngangen
* take profit-nivået settes 100 pip over inngangen

Dette er **hypotetiske verdier** for planlegging. Ingen handel er åpnet ennå.

---

### 3️⃣ Beregne potensielt tap (risiko)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Viktig å forstå:

* handelen **åpnes ikke**
* vi beregner hva som ville skjedd hvis stop loss treffes
* `open_price=entry` og `close_price=stop_loss` simulerer verste utfall
* `abs()` brukes fordi tap returneres som negativ verdi

Forespørselen beskriver en *planlagt*, ikke en reell operasjon.

---

### 4️⃣ Beregne potensiell fortjeneste (gevinst)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

I dette steget:

* serveren beregner fortjenesten hvis take profit treffes
* samme handelsparametere (symbol, volum, ordretype)
* bare `close_price` skiller seg — nå er det take profit-nivået
* resultatet er en positiv verdi som representerer potensiell gevinst

Ingen kontotilstand endres underveis.

---

### 5️⃣ Beregne risiko/gevinst-forholdet

```python
rr_ratio = reward / risk
```

Her gjør brukerkoden følgende:

* deler potensiell gevinst på potensiell risiko
* gir risiko/gevinst-forholdet
* eksempel: hvis gevinst=$100 og risiko=$50, er R:R = 2,0 (eller 1:2)

API-et deltar ikke i dette steget — det er ren forretningslogikk.

---

### 6️⃣ Vise resultater

```python
print(f"[RISIKO/GEVINST-ANALYSE]")
print(f"  Inngang: {entry}")
print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
print(f"  TP: {take_profit} (Gevinst: ${reward:.2f})")
print(f"  R:R-forhold: 1:{rr_ratio:.2f}")
```

Eksempel på utdata:

```
[RISIKO/GEVINST-ANALYSE]
  Inngang: 1.1
  SL: 1.0995 (Risiko: $50.00)
  TP: 1.101 (Gevinst: $100.00)
  R:R-forhold: 1:2.00
```

Dette viser traderen at for hver $1 som risikeres, kan de tjene $2 — et gunstig risiko/gevinst-forhold på 1:2.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`order_calc_profit()`**:

* utfører fortjenesteberegning på serversiden
* tar hensyn til symbolegenskaper, lot-størrelse og prisbevegelse
* åpner ingenting
* påvirker ikke kontoen

**Brukerkoden**:

* definerer nivåer for inngang, stop loss og take profit
* gjør to beregninger (risiko og gevinst)
* tolker resultatet
* tar handelsbeslutninger ut fra R:R-forholdet

---

## Oppsummering

Dette eksempelet illustrerer et profesjonelt handelsmønster:

> **planlegg handel → beregn risiko → beregn gevinst → vurder forholdet → ta beslutning**

Metoden `order_calc_profit()` er ment nettopp for planleggingsfasen og bør brukes **før en handel åpnes**, ikke etterpå.

Den gjør det mulig å ta informerte beslutninger uten å risikere kontotilstanden.

**Typiske bruksområder:**

* Beregne risiko/gevinst-forhold før du går inn i en handel
* Avgjøre om handelsoppsettet oppfyller handelsreglene dine (f.eks. minst 1:2 R:R)
* Beregne pip-verdi for ulike lot-størrelser
* Sammenligne lønnsomhet på tvers av symboler
* Planlegge exit-strategier ut fra forventet fortjeneste/tap
