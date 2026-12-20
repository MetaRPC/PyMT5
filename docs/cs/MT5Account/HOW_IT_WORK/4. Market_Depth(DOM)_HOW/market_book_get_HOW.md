## market_book_get — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `market_book_get()` získat **aktuální snímek hloubky trhu (DOM)** a provádět **vlastní výpočty likvidity** podle stran BUY a SELL.

V tomto scénáři je DOM použit jako zdroj okamžitého stavu trhu, zatímco veškerá analytika a interpretace se provádí na straně klienta.

---

## Signatura metody

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* metoda je asynchronní a volá se s `await`
* vrací **aktuální snímek DOM**, nikoli stream aktualizací
* neagreguje ani neanalyzuje data
* předpokládá, že odběr DOM je již otevřen

---

## 🧩 Příklad kódu — Výpočet celkové likvidity

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Otevřít DOM
        await account.market_book_add(symbol)

        # 2. Získat aktuální snímek DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Vypočítat celkový objem podle strany
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Celkem úrovní DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Objem na straně BUY: {buy_volume:.2f} lots")
        print(f"  Objem na straně SELL: {sell_volume:.2f} lots")
        print(f"  Celkový objem: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Silná likvidita na straně BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Silná likvidita na straně SELL")
            else:
                print("  [SIGNAL] Vyvážená likvidita")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Tento příklad demonstruje kompletní výpočet likvidity na uživatelské úrovni založený na datech DOM.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Otevření DOM

```python
await account.market_book_add(symbol)
```

V tomto kroku:

* terminál začne udržovat knihu objednávek pro symbol
* bez tohoto volání může `market_book_get` vrátit prázdná data

---

### 2️⃣ Získání snímku DOM

```python
dom_data = await account.market_book_get(symbol)
```

Metoda vrací:

* seznam úrovní objednávek `mql_book_infos`
* každý prvek představuje jednu úroveň knihy objednávek

Toto je **okamžitý snímek**, nikoli stream.

---

### 3️⃣ Rozdělení objednávek podle stran

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Typ objednávky určuje stranu trhu:

* SELL — nabídky likvidity
* BUY — poptávka po likviditě

Interpretaci typu provádí uživatel.

---

### 4️⃣ Agregace objemu

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

V tomto kroku:

* objemy se sčítají podle stran
* API neprovádí agregaci

---

### 5️⃣ Analytika na uživatelské úrovni

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Prahové hodnoty:

* volí uživatel
* nemají v API pevně stanovené hodnoty

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`market_book_get()`**:

* vrací aktuální stav knihy objednávek
* neukládá historii
* nepočítá likviditu
* negeneruje signály

**Uživatelský kód**:

* agreguje objemy
* počítá procenta
* interpretuje rovnováhu nabídky a poptávky

---

## Shrnutí

Tento příklad ilustruje vzor analýzy DOM:

> **získat snímek knihy objednávek → agregovat úrovně → vyhodnotit likviditu → vyvodit závěry**

Metoda `market_book_get()` poskytuje surová data DOM, zatímco veškerá analytika a signály se plně formují na straně uživatele.
