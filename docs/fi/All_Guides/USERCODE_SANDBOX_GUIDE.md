# User Code Sandbox -opas

## Mikä tämä on?

Tämä on **sinun sandboxisi** mukautetun MT5-trading-koodin kirjoittamiseen Pythonilla. Yhteyden määritys on jo tehty - sinun tarvitsee vain lisätä trading-logiikkasi!

## 🏁 Pika-aloitus

1. **Case jo aktiivinen main.py:ssä**
   - Avaa `examples/main.py`
   - Käyttäjäkoodin sandboxin Case "17" on valmis käytettäväksi

2. **Avaa `examples/5_usercode/17_usercode.py`**
   - Kirjoita koodisi tai poista kommentointi esimerkeistä

3. **Aja:**
   ```bash
   cd examples
   python main.py usercode
   ```

Siinä kaikki! Koodisi suoritetaan täydellä MT5-yhteydellä.

## Kuinka käyttää

### Vaihtoehto 1: Poista kommentointi esimerkeistä

Tiedosto sisältää 5 valmista esimerkkiä:

```python
# Esimerkki 1: Hae tilin saldo (Sugar - helpoin)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Poista vain `#` aktivoidaksesi!

### Vaihtoehto 2: Kirjoita oma koodisi

Lisää logiikkasi merkkien väliin:

```python
# =================================================================
# KOODISI TÄHÄN
# =================================================================

# Trading-strategiasi tähän...

# TODO: Kirjoita trading-logiikkasi tähän
```

## Käytettävissä olevat komennot

Aja koodisi komennolla:

```bash
# examples-hakemistosta
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Mitä on jo määritetty

+ **Yhteys** - MT5-terminaali yhdistetty gRPC:n kautta

+ **Konfiguraatio** - Ladattu tiedostosta `examples/0_common/settings.json`

+ **account** - Matalan tason gRPC-asiakas (MT5Account)

+ **service** - Keskitason wrapper (MT5Service)

+ **sugar** - Korkean tason Sugar API (MT5Sugar)

+ **async/await** - Kaikki metodit ovat asynkronisia

## 🧩 Voinko sekoittaa API-tasoja?

**Kyllä!** Voit käyttää kaikkia kolmea tasoa samassa tiedostossa:

```python
# Matala taso (suora gRPC-protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Keskitaso (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Korkea taso (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Kaikki kolme muuttujaa ovat käytettävissä samanaikaisesti:

- `account` - täyteen hallintaan (gRPC-protobuf)
- `service` - käteviin metodeihin (Service-kerros)
- `sugar` - yksinkertaisimpaan käyttöön (Sugar API)

## Pikaviite

### Hae tilin tiedot

```python
# Sugar API (helpoin)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (enemmän yksityiskohtia)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (täysi hallinta)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Hae nykyinen hinta

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Avaa markkinatoimeksianto

```python
# Sugar API (helpoin)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Toimeksianto avattu: #{ticket}")
except Exception as e:
    print(f"Toimeksianto epäonnistui: {e}")

# SL/TP pipeinä
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Laske position koko riskin perusteella (2 % ja 50 pipin SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Aseta odottava toimeksianto

```python
# Buy Limit absoluuttisella hinnalla ja SL/TP pipeinä
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop absoluuttisella hinnalla
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit absoluuttisella hinnalla ja SL/TP:llä
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Hae avoimet positiot

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Avoimet positiot: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Voitto: {pos.profit:.2f}")

# Service API suodattimilla
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Sulje positiot

```python
# Sulje tietty positio
await sugar.close_position(ticket)

# Sulje kaikki positiot symbolille
await sugar.close_all_positions("EURUSD")

# Sulje kaikki positiot (kaikki symbolit)
await sugar.close_all_positions()
```

### Muokkaa positiota

```python
# Muokkaa SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Muokkaa vain Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Muokkaa vain Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Laske position koko

```python
# Laske position koko riskin perusteella
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volyymi 2 %:n riskillä ja 20 pipin SL:llä: {volume:.2f} lot")

# Käytä sitten laskettua volyymiä
ticket = await sugar.buy_market("EURUSD", volume)
```

## Paluukoodit (RetCodet)

**Tarkista aina returned_code trading-operaatioiden jälkeen!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Rakenna pyyntö
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Markkinatoimeksianto (brokeri täyttää hinnan)
    # ... muut kentät
)

result = await service.place_order(request)

# Tarkista RetCode
if result.returned_code == 10009:  # Onnistui markkinatoimeksiannoille
    print(f"[OK] Toimeksianto avattu: #{result.order}")
elif result.returned_code == 10008:  # Onnistui odottaville toimeksiannoille
    print(f"[OK] Odottava toimeksianto asetettu: #{result.order}")
else:
    print(f"[X] Toimeksianto epäonnistui: {result.comment} (koodi {result.returned_code})")
```

**Yleiset RetCodet:**

- `10009` - Markkinatoimeksianto suoritettu onnistuneesti
- `10008` - Odottava toimeksianto asetettu onnistuneesti
- `10019` - Riittämättömät varat (riittämätön marginaali)
- `10016` - Virheelliset stopit (SL/TP liian lähellä hintaa)
- `10018` - Markkina suljettu

Täysi lista: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Virheenkäsittely

PyMT5 käyttää Python-poikkeuksia virheenkäsittelyyn:

### 1. Yhteys-/verkkovirheet

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Yhteys- tai verkkovirhe: {e}")
    return
```

### 2. Trading-operaatioiden virheet (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Kauppa hylätty: {result.comment}")
```

**Tarkista aina MOLEMMAT!**

### Suositeltu malli:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Onnistui: Toimeksianto #{result.order}")
    else:
        print(f"[X] Epäonnistui: {result.comment} (koodi: {result.returned_code})")

except Exception as e:
    print(f"[X] Virhe: {e}")
```

## 📝 Dokumentaatio

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Täydellinen API-viite (43 metodia)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Keskitason wrapper (37 metodia)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - Korkean tason Sugar API (62 metodia + 7 ominaisuutta)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Kaikki ENUMit yhdessä paikassa

## 🔑 Konfiguraatio

Konfiguraatio luetaan tiedostosta `examples/0_common/settings.json` `load_settings()`-funktiolla — se on ainoa konfiguraatio, jota esimerkit käyttävät (`.env`-kerrosta ei ole).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Pakolliset: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` on valinnainen — se putoaa takaisin `MRPC_API_KEY`-ympäristömuuttujaan, sitten arvoon `"TRIAL"`.

Katso lataaja tiedostosta [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py).

## Vinkkejä

1. **Aloita yksinkertaisesti** - Poista kommentointi yhdestä esimerkistä kerrallaan

2. **Käytä Sugar API:a** - Metodit kuten `buy_market_with_pips()` ja 
`calculate_position_size()` ovat helpompia kuin matala taso

3. **Tarkista returned_code** - Validoi aina trading-operaatiot (10009 = onnistui)

4. **Testaa demolla** - Varmista, että käytät ensin demotiliä!

5. **Lue dokumentaatio** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) selittää kaikki virhekoodit

6. **Käytä async/await** - Kaikki metodit ovat asynkronisia

7. **Tyyppivihjeet** - Käytä IDE:n automaattitäydennystä parempaan kehityskokemukseen

8. **Katso esimerkkejä** - Katso `examples/`-kansiosta 15+ toimivaa esimerkkiä

## Yleiset virheet

[X] **Unohdit käyttää awaitia**
```python
balance = sugar.get_balance()  # ÄLÄ unohda awaitia!
```

[+] **Käytä aina awaitia**
```python
balance = await sugar.get_balance()
```

[X] **Poikkeuksia ei tarkisteta**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Ei try/except!
```

[+] **Käsittele aina poikkeukset**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Toimeksianto avattu: #{ticket}")
except Exception as e:
    print(f"Virhe: {e}")
```

[X] **returned_codea ei tarkisteta**
```python
result = await service.place_order(request)
# Oletetaan, että onnistui!
```

[+] **Tarkista returned_code trading-operaatioille**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Kauppa epäonnistui: {result.comment}")
    return
```

## Avun saaminen

- **Protobuf-tyypit**: Katso kaikki protobuf-määritykset `package/MetaRpcMT5/`-kansiosta
- **Virhekoodit**: Katso [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Esimerkit**: Katso toimivaa koodia `examples/`-kansiosta
- **API-dokumentaatio**: Katso täydellinen viite docs-kansiosta

## Esimerkki: Täydellinen trading-strategia

Tässä on täydellinen esimerkki, joka demonstroi asianmukaista virheenkäsittelyä:

```python
async def run_user_code():
    """Sandbox-funktiosi - kirjoita koodisi tähän!"""

    try:
        # Lataa konfiguraatio
        config = load_settings()
    except Exception as e:
        print(f"Konfiguraatiovirhe: {e}")
        return

    try:
        # Yhdistä MT5:een
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Yhteysvirhe: {e}")
        return

    # Luo service- ja sugar-wrapperit
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Hae tilin tiedot
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Saldovirhe: {e}")
        return

    # Laske position koko riskin perusteella (1 % ja 50 pipin SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position koon virhe: {e}")
        return

    # Avaa positio lasketulla volyymillä
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Positio avattu: #{ticket}, {volume:.2f} lot")
    except Exception as e:
        print(f"Toimeksiantovirhe: {e}")
        return

    print("Strategian suoritus valmis!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Hyvää tradingiä!**
