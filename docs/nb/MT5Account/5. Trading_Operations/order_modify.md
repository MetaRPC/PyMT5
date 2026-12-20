# Endre ordre eller posisjon

> **Forespørsel:** Endre Stop Loss, Take Profit, pris eller utløp for en ordre/posisjon.

**API-informasjon:**

* **Python-API:** `MT5Account.order_modify(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definisjon:** `OrderModify` (definert i `mt5-term-api-trading-helper.proto`)
* **Enum i denne metoden:** 1 enum med 4 konstanter (1 inndata)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Lavnivåklient (generert):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Det viktigste

* **Hva det er.** Endrer SL/TP, pris eller utløp for eksisterende ordre/posisjoner.
* **Hvorfor du trenger det.** Juster nivåer for risikostyring eller parametere på ventende ordre.
* **Sett til null.** Bruk 0 for å fjerne SL eller TP.

---

## 🎯 Formål

Bruk den til å:

* Legge til eller endre Stop Loss-nivåer
* Legge til eller endre Take Profit-nivåer
* Endre priser på ventende ordre
* Oppdatere utløpstider for ordre
* Justere trailing stops
* Fjerne SL/TP (sett til 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Endrer en eksisterende ordre eller posisjon asynkront.

        Returnerer:
            OrderModifyData: Svar med oppdatert ordre-/handelinfo.
        """
```

**Forespørselsmelding:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Ticket for ordre/posisjon som skal endres
  double stop_loss = 2;                          // Ny Stop Loss-pris (0 = fjern)
  double take_profit = 3;                        // Ny Take Profit-pris (0 = fjern)
  double price = 4;                              // Ny pris (for ventende ordre)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Ny utløpstype
  google.protobuf.Timestamp expiration_time = 6;       // Ny utløpstid
  double stop_limit = 8;                         // Ny stop limit-pris
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Endringsforespørsel (se felt over)            |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `OrderModifyData`-objekt.

**Felt i OrderModifyData:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkode (10009 = suksess)          |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse av returkoden            |
| `deal`                        | `uint64`  | Handel-ticket (hvis utført)          |
| `order`                       | `uint64`  | Ordre-ticket                         |
| `volume`                      | `double`  | Volum                                |
| `price`                       | `double`  | Utførelsespris                       |
| `bid`                         | `double`  | Gjeldende bid-pris                   |
| `ask`                         | `double`  | Gjeldende ask-pris                   |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint64`  | Forespørsels-ID                      |
| `ret_code_external`           | `uint32`  | Ekstern returkode                    |

---

## 🧱 Relaterte enum (fra proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Brukes i `OrderModifyRequest` for å angi type utløpstid.

| Konstantnavn                    | Verdi | Beskrivelse                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Gyldig til den kanselleres           |
| `TMT5_ORDER_TIME_DAY`           | 1     | Gyldig til slutten av gjeldende handelsdag |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Gyldig til angitt dato               |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Gyldig til angitt dag                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Få tilgang til enum-verdier
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderModify - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Null for å fjerne:** Sett `stop_loss=0` eller `take_profit=0` for å fjerne dem.
* **Behold et nivå:** Siden 0 fjerner nivået, må du sende gjeldende verdi på nytt for det nivået du vil beholde når du endrer det andre (les det fra `opened_orders().position_infos`).
* **Tickets:** For en posisjon bruker du posisjons-ticket; for en ventende ordre, ordre-ticket. `deal` fra `order_send` er ikke i seg selv en posisjons-ticket.
* **Ventende ordre:** Kan endre pris og utløp for ventende ordre.
* **Markedsposisjoner:** Kan bare endre SL/TP for markedsposisjoner.
* **Minste avstand:** Broker krever minste avstand fra gjeldende pris for SL/TP.
* **Freeze-nivå:** Du kan ikke endre ordre som ligger for nær markedsprisen (broker-innstilling).

---

## 🔗 Brukseksempler

### 1) Legg til Stop Loss på posisjon

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # Hent gjeldende pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Sett SL 50 pip under gjeldende pris
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Endre posisjon for å legge til SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 fjerner TP (for å beholde den, send gjeldende verdi)
            price=0         # Brukes ikke for markedsposisjoner
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss lagt til på {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Endre både SL og TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # Hent gjeldende pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pip SL
        new_tp = current_bid + (60 * pip_size)  # 60 pip TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP er endret!")
        print(f"  Ny SL: {new_sl:.5f}")
        print(f"  Ny TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Fjern Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Sett SL til 0 for å fjerne den
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Fjern SL
            take_profit=0,   # 0 fjerner TP (for å beholde den, send gjeldende verdi)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss er fjernet!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Endre pris på ventende ordre

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # Hent gjeldende pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Ny BUY LIMIT-pris (15 pip under gjeldende)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket for ventende ordre
            stop_loss=0,
            take_profit=0,
            price=new_price  # Ny inngangspris
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Prisen på ventende ordre er oppdatert til {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementering av trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Hent gjeldende pris
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Beregn ny SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Oppdater bare hvis ny SL er høyere (for BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL oppdatert til {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Sjekk hvert sekund

    except KeyboardInterrupt:
        print("\nTrailing stop er stoppet")

    finally:
        await account.channel.close()

# Trail stop 30 pip bak prisen
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Hent posisjonsdetaljer
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Posisjon #{ticket} ble ikke funnet")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Fortjeneste i pip avhenger av posisjonens retning
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Flytt SL til break-even
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Sett SL til inngangsprisen
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL flyttet til inngangspris {entry_price:.5f}")
            print(f"  Gjeldende fortjeneste: {profit_pips:.1f} pip")
        else:
            print(f"[WAITING] Fortjeneste {profit_pips:.1f} pip < utløser {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# Flytt til break-even når fortjenesten når 20 pip
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Åpne posisjoner
* [OrderClose](./order_close.md) - Lukk posisjoner
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent posisjonsdetaljer
