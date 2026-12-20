## order_calc_profit — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_calc_profit()` **vypočítat potenciální zisk nebo ztrátu před provedením obchodu**.

Důležité: v tomto příkladu se **neprovádí žádná obchodní operace**. Metoda slouží výhradně k výpočtu — jako kalkulačka, nikoli jako akce.

Hlavní úkol příkladu:

> vypočítat poměr riziko/výnos pro posouzení životaschopnosti obchodu před otevřením pozice.

---

## Signatura metody

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Klíčové body:

* metoda je asynchronní
* neotevírá obchody
* nerezervuje prostředky
* nemění stav účtu
* vrací pouze vypočtenou hodnotu zisku/ztráty

---

## 🧩 Příklad kódu — Výpočet poměru riziko/výnos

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
        stop_loss = 1.09950  # SL 50 pips
        take_profit = 1.10100  # TP 100 pips

        # Výpočet potenciální ztráty (při dosažení SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Výpočet potenciálního zisku (při dosažení TP)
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

        print(f"[ANALÝZA RIZIKO/VÝNOS]")
        print(f"  Vstup: {entry}")
        print(f"  SL: {stop_loss} (Riziko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Výnos: ${reward:.2f})")
        print(f"  Poměr R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Připojení a nastavení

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

V tomto kroku:

* se vytvoří instance MT5Account s přihlašovacími údaji k připojení
* se naváže připojení k terminálu MetaTrader 5 přes gRPC
* se zadá základní symbol grafu pro inicializaci

Jde o standardní postup připojení vyžadovaný před jakýmikoli operacemi.

---

### 2️⃣ Definování parametrů obchodu

```python
entry = 1.10000
stop_loss = 1.09950  # SL 50 pips
take_profit = 1.10100  # TP 100 pips
```

Zde:

* se definuje vstupní cena (plánovaná otevírací cena)
* se nastaví úroveň stop loss 50 pips pod vstupem
* se nastaví úroveň take profit 100 pips nad vstupem

Jde o **hypotetické hodnoty** pro účely plánování. Žádný obchod se zatím neotevírá.

---

### 3️⃣ Výpočet potenciální ztráty (Riziko)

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

Důležité pochopit:

* obchod se **neotevírá**
* počítáme, co by se stalo, kdyby byl dosažen stop loss
* `open_price=entry` a `close_price=stop_loss` simulují nejhorší scénář
* `abs()` se používá, protože ztráta vrací zápornou hodnotu

Požadavek popisuje *plánovanou*, nikoli reálnou operaci.

---

### 4️⃣ Výpočet potenciálního zisku (Výnos)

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

V tomto kroku:

* server vypočítá zisk při dosažení take profit
* stejné parametry obchodu (symbol, objem, typ pokynu)
* liší se pouze `close_price` — nyní je to úroveň take profit
* výsledek je kladná hodnota představující potenciální zisk

Během procesu se nemění žádný stav účtu.

---

### 5️⃣ Výpočet poměru riziko/výnos

```python
rr_ratio = reward / risk
```

Zde uživatelský kód:

* dělí potenciální výnos potenciálním rizikem
* vytváří poměr riziko/výnos
* příklad: pokud výnos=$100 a riziko=$50, R:R = 2.0 (neboli 1:2)

API se tohoto kroku neúčastní — jde o čistou business logiku.

---

### 6️⃣ Zobrazení výsledků

```python
print(f"[ANALÝZA RIZIKO/VÝNOS]")
print(f"  Vstup: {entry}")
print(f"  SL: {stop_loss} (Riziko: ${risk:.2f})")
print(f"  TP: {take_profit} (Výnos: ${reward:.2f})")
print(f"  Poměr R:R: 1:{rr_ratio:.2f}")
```

Příklad výstupu:

```
[ANALÝZA RIZIKO/VÝNOS]
  Vstup: 1.1
  SL: 1.0995 (Riziko: $50.00)
  TP: 1.101 (Výnos: $100.00)
  Poměr R:R: 1:2.00
```

To ukazuje obchodníkovi, že za každý $1 riskovaný by mohl získat $2 — příznivý poměr riziko/výnos 1:2.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_calc_profit()`**:

* provádí výpočet zisku na straně serveru
* zohledňuje vlastnosti symbolu, velikost lotu a pohyb ceny
* nic neotevírá
* neovlivňuje účet

**Uživatelský kód**:

* definuje úrovně vstupu, stop loss a take profit
* provádí dva výpočty (riziko a výnos)
* interpretuje výsledek
* činí obchodní rozhodnutí na základě poměru R:R

---

## Shrnutí

Tento příklad ilustruje profesionální obchodní vzor:

> **naplánuj obchod → vypočti riziko → vypočti výnos → posuď poměr → rozhodni se**

Metoda `order_calc_profit()` je určena právě pro fázi plánování a měla by se používat **před otevřením obchodu**, nikoli po něm.

Umožňuje činit informovaná rozhodnutí bez rizika pro stav účtu.

**Typické případy použití:**

* Výpočet poměru riziko/výnos před vstupem do obchodu
* Určení, zda nastavení obchodu splňuje vaše obchodní pravidla (např. minimálně 1:2 R:R)
* Výpočet hodnoty pipu pro různé velikosti lotu
* Porovnání ziskovosti napříč různými symboly
* Plánování výstupních strategií na základě očekávaného zisku/ztráty
