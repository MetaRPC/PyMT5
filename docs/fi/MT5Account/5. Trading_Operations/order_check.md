# Tarkista toimeksiannon kelvollisuus

> **Pyyntö:** Validoi, voidaanko kaupankäyntipyyntö suorittaa nykyisissä markkinaolosuhteissa.

**API-tiedot:**

* **Python API:** `MT5Account.order_check(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradeFunctions`
* **Proto-määritelmä:** `OrderCheck` (määritelty tiedostossa `mt5-term-api-trade-functions.proto`)
* **Tämän metodin enumit:** 4 enumia, joissa 23 vakiota (4 syötettä)

### RPC

* **Palvelu:** `mt5_term_api.TradeFunctions`
* **Metodi:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Matalan tason asiakas (generoitu):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Vain olennaiset

* **Mikä se on.** Validoi kaupankäyntipyynnöt ennen suoritusta.
* **Miksi tarvitset sitä.** Tarkista, onko tilillä riittävä marginaali, ja validoi toimeksiannon parametrit.
* **Käytä ennen lähettämistä.** Tarkista aina toimeksiannot ennen lähettämistä hylkäysten välttämiseksi.

---

## 🎯 Tarkoitus

Käytä sitä:

* Riittävän marginaalin varmistamiseen ennen positioiden avaamista
* Toimeksiannon parametrien validointiin (hinta, volyymi, SL/TP)
* Broker-rajoitusten tarkistamiseen
* Marginaalivaatimusten laskemiseen
* Saldo-/equity-muutosten arviointiin
* Hylättyjen toimeksiantojen estämiseen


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
        Tarkistaa, voidaanko kaupankäyntipyyntö suorittaa onnistuneesti.

        Returns:
            OrderCheckData: Kaupankäyntipyynnön tarkistuksen tulos.
        """
```

**Pyyntöviesti:**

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

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Validoitava kaupankäyntipyyntö                |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `OrderCheckData`-objektin, joka sisältää validoinnin tulokset.

**OrderCheckData-kentät:**

| Kenttä                   | Tyyppi                        | Kuvaus                               |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Validoinnin tulosrakenne             |

**MrpcMqlTradeCheckResult-kentät:**

| Kenttä               | Tyyppi    | Kuvaus                               |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Paluukoodi (0 = onnistui)            |
| `balance_after_deal` | `double`  | Saldo toimeksiannon suorituksen jälkeen |
| `equity_after_deal`  | `double`  | Equity toimeksiannon suorituksen jälkeen |
| `profit`             | `double`  | Arvioitu voitto/tappio               |
| `margin`             | `double`  | Vaadittu marginaali                  |
| `free_margin`        | `double`  | Vapaa marginaali toimeksiannon jälkeen |
| `margin_level`       | `double`  | Marginaalitaso prosentteina          |
| `comment`            | `string`  | Kommentti tai virhekuvaus            |

---

## 🧱 Liittyvät enumit (protosta)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Käytetään `MrpcMqlTradeRequest`-pyynnössä määrittämään kaupankäyntioperaation tyyppi.

| Vakion nimi             | Arvo  | Kuvaus                               |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Aseta markkinatoimeksianto           |
| `TRADE_ACTION_PENDING`  | 1     | Aseta odottava toimeksianto          |
| `TRADE_ACTION_SLTP`     | 2     | Muokkaa SL/TP                        |
| `TRADE_ACTION_MODIFY`   | 3     | Muokkaa toimeksiantoa                |
| `TRADE_ACTION_REMOVE`   | 4     | Poista toimeksianto                  |
| `TRADE_ACTION_CLOSE_BY` | 5     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Käytetään `MrpcMqlTradeRequest`-pyynnössä määrittämään toimeksiannon tyyppi.

| Vakion nimi                    | Arvo  | Kuvaus                               |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Markkinaostotoimeksianto             |
| `ORDER_TYPE_TF_SELL`           | 1     | Markkinamyyntitoimeksianto           |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy Limit -odottava toimeksianto     |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell Limit -odottava toimeksianto    |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy Stop -odottava toimeksianto      |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell Stop -odottava toimeksianto     |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Käytetään `MrpcMqlTradeRequest`-pyynnössä määrittämään toimeksiannon täyttötila.

| Vakion nimi             | Arvo  | Kuvaus                               |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Suorita käytettävissä oleva volyymi, jätä loput järjestelmään                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Käytetään `MrpcMqlTradeRequest`-pyynnössä määrittämään toimeksiannon voimassaoloaika.

| Vakion nimi                | Arvo  | Kuvaus                               |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Voimassa peruutukseen asti           |
| `ORDER_TIME_DAY`           | 1     | Voimassa nykyisen kaupankäyntipäivän loppuun |
| `ORDER_TIME_SPECIFIED`     | 2     | Voimassa määritettyyn päivämäärään ja aikaan asti             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Voimassa määritettyyn päivään asti   |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderCheck - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Ei suoritusta:** Tämä metodi EI suorita toimeksiantoa, vain validoi sen.
* **Sisäkkäinen rakenne:** Pyyntö käyttää `OrderCheckRequest`-rakennetta, joka sisältää `MrpcMqlTradeRequest`-rakenteen.
* **Marginaalin tarkistus:** Palauttaa vaaditun marginaalin ja vapaan marginaalin toimeksiannon jälkeen.
* **Paluukoodi:** Tarkista `returned_code`-kenttä (0 = onnistui).
* **Paras käytäntö:** Tarkista aina ennen lähettämistä, erityisesti suurille volyymeille.
* **Ei takuuta suorituksesta:** onnistunut tarkistus ei takaa täyttöä; markkinaolosuhteet (hinta, spread, marginaali) voivat muuttua ennen `order_send`-metodia.

---

## 🔗 Käyttöesimerkit

### 1) Toimeksiannon perusvalidointi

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
        # Luo toimeksiannon tarkistuspyyntö
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Tarkista toimeksianto"

        # Tarkista toimeksiannon kelvollisuus
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = kelvollinen
            print(f"[VALID] Toimeksianto voidaan suorittaa!")
            print(f"  Vaadittu marginaali: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Vapaa marginaali jälkeen: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo jälkeen: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Toimeksiantoa ei voida suorittaa!")
            print(f"  Koodi: {result.mql_trade_check_result.returned_code}")
            print(f"  Kommentti: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Tarkista ja lähetä -malli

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
        # Luo toimeksiannon tarkistuspyyntö
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Tarkistettu toimeksianto"

        # Ensin, tarkista toimeksianto
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[TARKISTUS HYVÄKSYTTY] Toimeksianto on kelvollinen")
            print(f"  Marginaali: ${check_result.mql_trade_check_result.margin:.2f}")

            # Lähetä nyt toimeksianto markkinatoimeksiantona.
            # OrderSendRequest on litteä (ei mql_trade_requestia) ja sijaitsee trading_helperissä.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Tarkistettu toimeksianto",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Toimeksianto suoritettu!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Hinta: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[TARKISTUS EPÄONNISTUI] Toimeksiantoa ei voida lähettää")
            print(f"  Syy: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Tarkista useita volyymeja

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
        print("Tarkistetaan volyymeja EURUSD BUY:lle:")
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
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Marginaali: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Vapaa: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Etsi enimmäisvolyymi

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

        # Binäärihaku enimmäisvolyymille
        current = 0.01

        while current <= 10.0:  # Tarkista enintään 10 lotiin asti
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

        print(f"[RESULT] Enimmäisvolyymi: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Marginaalin käytön laskuri

> **Huomautus:** vaadittu marginaali ei ole kaupan enimmäistappio. Tämä mittaa **marginaalin käyttöä**, ei riskiä; todellista riskiä varten (tappio SL:ään asti) käytä `order_calc_profit`-metodia.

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
        # Hae nykyinen saldo
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Tarkista toimeksianto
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

            print(f"[MARGINAALIN KÄYTTÖ]")
            print(f"  Volyymi: {volume:.2f} lots")
            print(f"  Nykyinen saldo: ${current_balance:,.2f}")
            print(f"  Vaadittu marginaali: ${margin_required:,.2f}")
            print(f"  Marginaalin käyttö: {margin_use_percent:.2f}% saldosta")
            print(f"  Vapaa marginaali jälkeen: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Validoi toimeksianto ennen automaattista kaupankäyntiä

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validoi toimeksianto ennen suoritusta"""

        # Tarkista toimeksianto
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Tarkista vapaan marginaalin kynnysarvo (esim. vähintään 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Riittämätön vapaa marginaali (< 30%)'
            }

        # Suorita toimeksianto. OrderSendRequest on litteä (ei mql_trade_requestia) ja sijaitsee
        # trading_helperissä; siirrä validoidut kentät (TF- ja TMT5-toimeksiantotyypit
        # jakavat samat numeeriset arvot, joten order_type -> operation on turvallinen).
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
        # Luo kaupankäyntipyyntö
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
            print(f"[SUCCESS] Deal: #{result['deal']}, Hinta: {result['price']}")
        else:
            print(f"[FAILED] Vaihe: {result['stage']}, Virhe: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Katso myös

* [OrderSend](./order_send.md) - Lähetä toimeksiantoja validoinnin jälkeen
* [OrderCalcMargin](./order_calc_margin.md) - Laske vain marginaali
* [OrderCalcProfit](./order_calc_profit.md) - Laske mahdollinen voitto/tappio
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hae tilin saldo/marginaali
