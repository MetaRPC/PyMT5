# Kontrola platnosti pokynu

> **Požadavek:** Ověřit, zda lze obchodní požadavek provést za aktuálních tržních podmínek.

**Informace o API:**

* **Python API:** `MT5Account.order_check(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradeFunctions`
* **Proto definice:** `OrderCheck` (definováno v `mt5-term-api-trade-functions.proto`)
* **Enumy v této metodě:** 4 enumy s 23 konstantami (4 vstupní)

### RPC

* **Služba:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Validuje obchodní požadavky před provedením.
* **Proč to potřebujete.** Zkontrolovat, zda má účet dostatek marže, a validovat parametry pokynu.
* **Použijte před odesláním.** Pokyny vždy zkontrolujte před odesláním, abyste předešli zamítnutí.

---

## 🎯 Účel

Použijte to k:

* Ověření dostatečné marže před otevřením pozic
* Validaci parametrů pokynu (cena, objem, SL/TP)
* Kontrole omezení brokera
* Výpočtu požadavků na marži
* Odhadu změn zůstatku/vlastního kapitálu
* Předcházení zamítnutým pokynům


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Zkontroluje, zda lze obchodní požadavek úspěšně provést.

        Returns:
            OrderCheckData: Výsledek kontroly obchodního požadavku.
        """
```

**Zpráva požadavku:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Obchodní požadavek k validaci                 |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

---

## ⬆️ Výstup

Vrací objekt `OrderCheckData` s výsledky validace.

**Pole OrderCheckData:**

| Pole                     | Typ                           | Popis                                |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktura výsledku validace          |

**Pole MrpcMqlTradeCheckResult:**

| Pole                 | Typ       | Popis                                |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Návratový kód (0 = úspěch)           |
| `balance_after_deal` | `double`  | Zůstatek po provedení pokynu         |
| `equity_after_deal`  | `double`  | Vlastní kapitál po provedení pokynu  |
| `profit`             | `double`  | Odhadovaný zisk/ztráta               |
| `margin`             | `double`  | Potřebná marže                       |
| `free_margin`        | `double`  | Volná marže po pokynu                |
| `margin_level`       | `double`  | Úroveň marže v procentech            |
| `comment`            | `string`  | Komentář nebo popis chyby            |

---

## 🧱 Související enumy (z proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Používá se v `MrpcMqlTradeRequest` ke specifikaci typu obchodní operace.

| Název konstanty         | Hodnota | Popis                                |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Zadat tržní pokyn                    |
| `TRADE_ACTION_PENDING`  | 1     | Zadat čekající pokyn                 |
| `TRADE_ACTION_SLTP`     | 2     | Upravit SL/TP                        |
| `TRADE_ACTION_MODIFY`   | 3     | Upravit pokyn                        |
| `TRADE_ACTION_REMOVE`   | 4     | Odstranit pokyn                      |
| `TRADE_ACTION_CLOSE_BY` | 5     | Zavření protilehlou pozicí           |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Používá se v `MrpcMqlTradeRequest` ke specifikaci typu pokynu.

| Název konstanty                | Hodnota | Popis                                |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Tržní pokyn k nákupu                 |
| `ORDER_TYPE_TF_SELL`           | 1     | Tržní pokyn k prodeji               |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Čekající pokyn buy limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Čekající pokyn sell limit           |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Čekající pokyn buy stop             |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Čekající pokyn sell stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Čekající pokyn buy stop limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Čekající pokyn sell stop limit      |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Zavření protilehlou pozicí          |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Používá se v `MrpcMqlTradeRequest` ke specifikaci režimu filling pokynu.

| Název konstanty         | Hodnota | Popis                                |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Provést dostupný objem, zbytek ponechat v systému                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Používá se v `MrpcMqlTradeRequest` ke specifikaci doby platnosti pokynu.

| Název konstanty            | Hodnota | Popis                                |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Platný do zrušení                    |
| `ORDER_TIME_DAY`           | 1     | Platný do konce aktuálního obchodního dne        |
| `ORDER_TIME_SPECIFIED`     | 2     | Platný do zadaného data a času             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Platný do zadaného dne               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderCheck - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Žádné provedení:** Tato metoda pokyn NEPROVÁDÍ, pouze jej validuje.
* **Vnořená struktura:** Požadavek používá `OrderCheckRequest`, který obsahuje `MrpcMqlTradeRequest`.
* **Kontrola marže:** Vrací potřebnou marži a volnou marži po pokynu.
* **Návratový kód:** Zkontrolujte pole `returned_code` (0 = úspěch).
* **Osvědčený postup:** Vždy kontrolujte před odesláním, zejména u velkých objemů.
* **Není zárukou provedení:** úspěšná kontrola nezaručuje vyplnění; tržní podmínky (cena, spread, marže) se mohou před `order_send` změnit.

---

## 🔗 Příklady použití

### 1) Základní validace pokynu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Vytvořit požadavek na kontrolu pokynu
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Zkontrolovat platnost pokynu
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = platný
            print(f"[PLATNÝ] Pokyn lze provést!")
            print(f"  Potřebná marže: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Volná marže poté: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Zůstatek poté: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[NEPLATNÝ] Pokyn nelze provést!")
            print(f"  Kód: {result.mql_trade_check_result.returned_code}")
            print(f"  Komentář: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Vzor zkontrolovat a odeslat

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Vytvořit požadavek na kontrolu pokynu
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Nejprve zkontrolovat pokyn
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[KONTROLA PROŠLA] Pokyn je platný")
            print(f"  Marže: ${check_result.mql_trade_check_result.margin:.2f}")

            # Nyní odeslat pokyn jako tržní pokyn.
            # OrderSendRequest je plochý (bez mql_trade_request) a žije v trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[ÚSPĚCH] Pokyn proveden!")
                print(f"  Obchod: #{send_result.deal}")
                print(f"  Cena: {send_result.price}")
            else:
                print(f"[NEÚSPĚCH] {send_result.returned_code_description}")
        else:
            print(f"[KONTROLA SELHALA] Pokyn nelze odeslat")
            print(f"  Důvod: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Kontrola více objemů

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Kontrola objemů pro EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lotů - "
                      f"Marže: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Volná: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lotů - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Nalezení maximálního objemu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Binární vyhledávání maximálního objemu
        current = 0.01

        while current <= 10.0:  # Kontrola max do 10 lotů
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[VÝSLEDEK] Maximální objem: {max_volume:.2f} lotů")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Kalkulačka využití marže

> **Poznámka:** potřebná marže není maximální ztráta obchodu. Toto měří **využití marže**, ne riziko; pro skutečné riziko (ztráta k SL) použijte `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Získat aktuální zůstatek
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Zkontrolovat pokyn
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[VYUŽITÍ MARŽE]")
            print(f"  Objem: {volume:.2f} lotů")
            print(f"  Aktuální zůstatek: ${current_balance:,.2f}")
            print(f"  Potřebná marže: ${margin_required:,.2f}")
            print(f"  Využití marže: {margin_use_percent:.2f}% zůstatku")
            print(f"  Volná marže poté: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[CHYBA] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Validace pokynu před automatizovaným obchodováním

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validovat pokyn před provedením"""

        # Zkontrolovat pokyn
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Zkontrolovat práh volné marže (např. minimum 30 %)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Provést pokyn. OrderSendRequest je plochý (bez mql_trade_request) a žije
        # v trading_helper; namapujte validovaná pole (typy pokynů TF a TMT5
        # sdílejí stejné číselné hodnoty, takže order_type -> operation je bezpečné).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Vytvořit obchodní požadavek
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[ÚSPĚCH] Obchod: #{result['deal']}, Cena: {result['price']}")
        else:
            print(f"[NEÚSPĚCH] Fáze: {result['stage']}, Chyba: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Viz také

* [OrderSend](./order_send.md) - Odeslání pokynů po validaci
* [OrderCalcMargin](./order_calc_margin.md) - Výpočet pouze marže
* [OrderCalcProfit](./order_calc_profit.md) - Výpočet potenciálního zisku/ztráty
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Získání zůstatku/marže účtu
