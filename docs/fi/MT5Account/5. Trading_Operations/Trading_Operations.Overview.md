# MT5Account - Kaupankäyntioperaatiot - Yleiskatsaus

> Suorita, muokkaa ja hallitse kauppoja: lähetä toimeksiantoja, sulje positioita, validoi pyyntöjä, laske marginaalia.

## 📁 Mitä täältä löytyy

### Toimeksiantojen suoritus

* **[order_send](./order_send.md)** - lähetä markkina- tai odottavia toimeksiantoja.
* **[order_close](./order_close.md)** - sulje positioita tai poista odottavia toimeksiantoja.
* **[order_modify](./order_modify.md)** - muokkaa SL/TP:tä, hintaa tai voimassaoloaikaa.

### Toimeksiantojen validointi ja laskenta

* **[order_check](./order_check.md)** - validoi toimeksiannot ennen suoritusta.
* **[order_calc_margin](./order_calc_margin.md)** - laske vaadittu marginaali.
* **[order_calc_profit](./order_calc_profit.md)** - laske mahdollinen voitto/tappio.

---

## 📚 Vaiheittaiset oppaat

**Huomautus:** Kaikki kaupankäyntioperaatiot ovat async-metodeja. Tarkista yksittäisten metodien sivut yksityiskohtaisia esimerkkejä varten.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Toimeksiantojen suorituksen esimerkit
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Positioiden sulkemisen mallit
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP-muokkauksen esimerkit
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Toimeksiantojen validoinnin mallit
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Marginaalin laskennan esimerkit
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Voiton/tappion laskennan esimerkit

---

## 🧭 Selkokielellä

* **order_send** -> **avaa positioita** tai aseta odottavia toimeksiantoja (BUY, SELL, LIMIT, STOP).
* **order_close** -> **sulje positioita** kokonaan tai osittain, tai poista odottavia toimeksiantoja.
* **order_modify** -> **muuta SL/TP:tä** tai muokkaa odottavan toimeksiannon parametreja.
* **order_check** -> **validoi toimeksiannot** ennen lähettämistä (tarkista marginaali, parametrit).
* **order_calc_margin** -> **laske marginaali**, joka vaaditaan suunnitelluille kaupoille.
* **order_calc_profit** -> **laske voitto/tappio** suunnitelluille kaupoille (riski/tuotto-analyysi).

> Nyrkkisääntö: **avaa** -> `order_send`; **sulje** -> `order_close`; **säädä** -> `order_modify`; **validoi** -> `order_check`; **suunnittele marginaali** -> `order_calc_margin`; **suunnittele voitto** -> `order_calc_profit`.

---

## Nopea valinta

| Jos tarvitset...                                 | Käytä               | Palauttaa                  | Tärkeimmät syötteet                 |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Avaa markkinapositio (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Aseta odottava toimeksianto (LIMIT/STOP)         | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Sulje positio kokonaan                           | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Sulje positio osittain                           | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Poista odottava toimeksianto                     | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Lisää/muokkaa Stop Loss tai Take Profit          | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Muuta odottavan toimeksiannon hintaa             | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validoi toimeksianto ennen lähettämistä          | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Laske marginaali suunnitellulle kaupalle         | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Laske voitto/tappio suunnitellulle kaupalle      | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Huomautus: jokainen metodi vastaanottaa `request`-objektin; viimeisen sarakkeen arvot ovat **kyseisen pyynnön kenttiä**, eivät irrallisia metodin argumentteja.

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **Paluukoodit:** Tarkista aina `returned_code == 10009` onnistumisen varmistamiseksi (order_send/close), `== 0` validointimetodeille.
* **Async-metodit:** Kaikki kaupankäyntioperaatiot ovat asynkronisia - käytä `await`.
* **Automaattinen uudelleenyhteys:** Kaikissa metodeissa on sisäänrakennettu uudelleenyhteys `execute_with_reconnect`-funktion kautta.
* **Volume = 0:** `order_close`-metodissa volume=0 tarkoittaa koko position sulkemista.
* **Ticketit:** `order_send` palauttaa `deal`-arvon (deal ID) ja `order`-arvon (order ticket); **kumpikaan ei ole automaattisesti position ticket**. Muokataksesi tai sulkeaksesi position, hae sen `ticket` kohteesta `opened_orders().position_infos`.
* **Slippage:** Aseta sopiva slippage markkinatoimeksiannoille (esim. 20 points).
* **SL/TP = 0:** `order_modify`-metodissa käytä arvoa 0 poistaaksesi SL:n tai TP:n.
* **Tarkista ennen lähetystä:** Käytä aina `order_check`-metodia ennen `order_send`-metodia suurille toimeksiannoille.
* **Marginaalin laskenta:** `order_check` sisältää marginaalin, `order_calc_margin` laskee vain marginaalin.
* **Voiton laskenta:** `order_calc_profit` laskee mahdollisen voiton/tappion riski/tuotto-analyysiä varten.
* **Freeze level:** Markkinahintaa liian lähellä olevia toimeksiantoja ei voi muokata (broker-asetus).
* **Vähimmäisetäisyys:** Broker pakottaa vähimmäisetäisyyden nykyisestä hinnasta SL/TP:lle.

---

## 🟢 Minimaaliset koodinpätkät

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Lähetä BUY-markkinatoimeksianto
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Deal: #{result.deal}, Hinta: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Sulje positio
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Sulje kaikki
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Positio suljettu")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Muokkaa Stop Lossia
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 poistaa TP:n; säilyttääksesi sen, välitä sen nykyinen arvo
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL muokattu arvoon {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Tarkista toimeksianto ennen lähettämistä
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Luo kaupankäyntipyyntö
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Tarkista ensin
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Marginaali: ${check_result.mql_trade_check_result.margin:.2f}")

            # Lähetä toimeksianto
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Laske marginaali
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Vaadittu marginaali: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Täydellinen kaupankäynnin työnkulku
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Laske marginaali
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Marginaali: ${margin_result.margin:.2f}")

        # 2. Tarkista toimeksianto
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Tarkistus epäonnistui: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Toimeksianto kelvollinen, vapaa marginaali jälkeenpäin: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Lähetä toimeksianto
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Lähetys epäonnistui: {send_result.returned_code_description}")
            return

        print(f"[3] Toimeksianto lähetetty! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Muokkaa lisätäksesi SL/TP
        await asyncio.sleep(1)  # Odota hetki


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP lisätty: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Myöhemmin... sulje positio
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Positio suljettu")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Erätoiminnot
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Avaa useita positioita

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} positio"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Odota...
        await asyncio.sleep(10)

        # Sulje kaikki positiot
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Katso myös

* **Positiot:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hae nykyiset positiot
* **Historia:** [order_history](../3.%20Positions_Orders/order_history.md) - hae toimeksiantohistoria
* **Tili:** [account_summary](../1.%20Account_Information/account_summary.md) - hae tilin tila
* **Hinnat:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hae nykyiset hinnat
