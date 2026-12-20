# Odeslání tržního nebo čekajícího pokynu

> **Požadavek:** Odeslat tržní nebo čekající pokyn na obchodní server.

**Informace o API:**

* **Python API:** `MT5Account.order_send(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradingHelper`
* **Proto definice:** `OrderSend` (definováno v `mt5-term-api-trading-helper.proto`)
* **Enumy v této metodě:** 2 enumy se 13 konstantami (2 vstupní)

### RPC

* **Služba:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Odesílá tržní nebo čekající pokyny na obchodní server MT5.
* **Proč to potřebujete.** Hlavní metoda pro otevírání pozic a zadávání čekajících pokynů.
* **Kód úspěchu.** Návratový kód 10009 znamená úspěch.

---

## 🎯 Účel

Použijte to k:

* Otevírání tržních pozic (BUY nebo SELL)
* Zadávání čekajících pokynů (LIMIT, STOP, STOP_LIMIT)
* Nastavení úrovní Stop Loss a Take Profit
* Specifikaci expirace pokynu
* Přidání komentářů k pokynu a magic numbers

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderSend - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Asynchronně odešle tržní nebo čekající pokyn na obchodní server.

        Returns:
            OrderSendData: Odpověď s potvrzovacími údaji obchodu/pokynu.
        """
```

**Zpráva požadavku:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Požadavek na pokyn (viz pole výše)            |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

---

## ⬆️ Výstup

Vrací objekt `OrderSendData`.

**Pole OrderSendData:**

| Pole                          | Typ       | Popis                                |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Návratový kód (10009 = úspěch)       |
| `deal`                        | `uint32`  | Ticket obchodu (pro tržní pokyny)    |
| `order`                       | `uint32`  | Ticket pokynu (pro čekající pokyny)  |
| `volume`                      | `double`  | Provedený objem                      |
| `price`                       | `double`  | Realizační cena                      |
| `bid`                         | `double`  | Aktuální cena Bid                    |
| `ask`                         | `double`  | Aktuální cena Ask                    |
| `comment`                     | `string`  | Komentář brokera                     |
| `request_id`                  | `uint32`  | ID požadavku                         |
| `ret_code_external`           | `uint64`  | Externí návratový kód                |
| `returned_string_code`        | `string`  | Textový návratový kód                |
| `returned_code_description`   | `string`  | Popis návratového kódu               |

---

## 🧱 Související enumy (z proto)

### `TMT5_ENUM_ORDER_TYPE`

Používá se v `OrderSendRequest` ke specifikaci typu pokynu.

| Název konstanty                   | Hodnota | Popis                                |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Tržní pokyn k nákupu                 |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Tržní pokyn k prodeji               |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Čekající pokyn buy limit            |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Čekající pokyn sell limit           |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Čekající pokyn buy stop             |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Čekající pokyn sell stop            |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Čekající pokyn buy stop limit       |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Čekající pokyn sell stop limit      |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Zavření protilehlou pozicí          |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Přístup k hodnotám enumu
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Používá se v `OrderSendRequest` ke specifikaci doby platnosti pokynu.

| Název konstanty                 | Hodnota | Popis                                |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Platný do zrušení                    |
| `TMT5_ORDER_TIME_DAY`           | 1     | Platný do konce aktuálního obchodního dne        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Platný do zadaného data             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Platný do zadaného dne               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Přístup k hodnotám enumu
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Návratový kód:** Pro ověření úspěchu vždy kontrolujte `returned_code == 10009`.
* **Tržní vs. čekající:** Pro tržní pokyny použijte operation 0 (BUY) nebo 1 (SELL), pro čekající pokyny ostatní kódy.
* **Slippage:** Nastavte pro tržní pokyny vhodný slippage, aby byl povolen pohyb ceny.
* **Objem:** Objem se udává v lotech (např. 0.01 = 1 mikrolot).
* **SL/TP:** Lze nastavit při zadávání pokynu nebo upravit později.
* **Magic number:** Použijte `expert_id` k identifikaci pokynů z vašeho EA.
* **Výsledek (deal/order):** `order_send` vrací `deal` (ID obchodu) a `order` (ticket čekajícího pokynu). Pro úpravu nebo zavření výsledné **pozice** nepoužívejte `deal` jako ticket pozice: získejte ticket z `opened_orders().position_infos`.
* **Validace:** Před odesláním použijte `order_check` k validaci pokynu.

---

## 🔗 Příklady použití

### 1) Odeslání tržního pokynu BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Vytvořit požadavek na tržní pokyn BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lotů (1 mikrolot)
            price=0,      # 0 pro tržní pokyny
            slippage=20,  # 20 bodů max slippage
            stop_loss=0,  # Bez SL
            take_profit=0,  # Bez TP
            comment="Market BUY",
            expert_id=12345
        )

        # Odeslat pokyn
        result = await account.order_send(request)

        # Zkontrolovat výsledek
        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pokyn proveden!")
            print(f"  Obchod: #{result.deal}")
            print(f"  Objem: {result.volume}")
            print(f"  Cena: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[NEÚSPĚCH] Kód: {result.returned_code}")
            print(f"  Popis: {result.returned_code_description}")
            print(f"  Komentář: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Odeslání tržního pokynu se SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Nejprve získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Vypočítat úrovně SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips níže
        tp_price = current_ask + (50 * pip_size)  # 50 pips výše

        # Vytvořit pokyn BUY se SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pokyn se SL/TP proveden!")
            print(f"  Vstup: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Zadání čekajícího pokynu BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Zadat BUY LIMIT 20 pips pod aktuální cenou
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Vytvořit pokyn BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Nepoužívá se u čekajících pokynů
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pokyn BUY LIMIT zadán!")
            print(f"  Pokyn: #{result.order}")
            print(f"  Cena: {limit_price:.5f}")
            print(f"  Aktuální: {current_bid:.5f}")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Zadání pokynu BUY STOP s expirací

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Zadat BUY STOP 20 pips nad aktuální cenou
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Nastavit expiraci na 1 hodinu od teď
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Vytvořit pokyn BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pokyn BUY STOP zadán!")
            print(f"  Pokyn: #{result.order}")
            print(f"  Cena: {stop_price:.5f}")
            print(f"  Expiruje: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Více pokynů s ošetřením chyb

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Obchod #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[CHYBA] {symbol}: {e}")

        print(f"\n[SOUHRN] Úspěšných: {successful}, Neúspěšných: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Pokyn s logikou opakování

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # sekundy

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[POKUS {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[ÚSPĚCH] Pokyn proveden při pokusu {attempt}!")
                print(f"  Obchod: #{result.deal}")
                print(f"  Cena: {result.price}")
                break
            else:
                print(f"[NEÚSPĚCH] Kód: {result.returned_code}")
                print(f"  Popis: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Opakování za {retry_delay} sekund...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Dosažen max počet pokusů. Vzdávám to.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Viz také

* [OrderCheck](./order_check.md) - Validace pokynu před odesláním
* [OrderModify](./order_modify.md) - Úprava existujících pokynů
* [OrderClose](./order_close.md) - Zavírání pozic
* [OrderCalcMargin](./order_calc_margin.md) - Výpočet potřebné marže
* [OrderCalcProfit](./order_calc_profit.md) - Výpočet potenciálního zisku/ztráty
