# User Code Sandbox-gids

## Wat is dit?

Dit is **jouw sandbox** om aangepaste MT5-trading-code in Python te schrijven. De verbindingsconfiguratie is al gedaan - je hoeft alleen je trading-logica toe te voegen!

## 🏁 Snelstart

1. **Case al actief in main.py**
   - Open `examples/main.py`
   - Case "17" voor de user code sandbox is klaar voor gebruik

2. **Open `examples/5_usercode/17_usercode.py`**
   - Schrijf je code of haal het commentaarteken van voorbeelden weg

3. **Draai:**
   ```bash
   cd examples
   python main.py usercode
   ```

Dat is alles! Je code wordt uitgevoerd met een volledige MT5-verbinding.

## Hoe te gebruiken

### Optie 1: haal het commentaarteken van voorbeelden weg

Het bestand bevat 5 kant-en-klare voorbeelden:

```python
# Voorbeeld 1: haal het accountsaldo op (Sugar - het eenvoudigst)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Verwijder gewoon `#` om te activeren!

### Optie 2: schrijf je eigen code

Voeg je logica toe tussen de markers:

```python
# =================================================================
# JOUW CODE HIER
# =================================================================

# Jouw trading-strategie hier...

# TODO: schrijf hier je trading-logica
```

## Beschikbare commando's

Draai je code met:

```bash
# Vanuit de examples-map
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Wat er al is geconfigureerd

+ **Verbinding** - MT5-terminal verbonden via gRPC

+ **Configuratie** - geladen uit `examples/0_common/settings.json`

+ **account** - low-level gRPC-client (MT5Account)

+ **service** - mid-level wrapper (MT5Service)

+ **sugar** - high-level Sugar API (MT5Sugar)

+ **async/await** - alle methoden zijn asynchroon

## 🧩 Kan ik API-niveaus combineren?

**Ja!** Je kunt alle drie de niveaus in hetzelfde bestand gebruiken:

```python
# Low-level (directe gRPC-protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Alle drie de variabelen zijn tegelijkertijd beschikbaar:

- `account` - voor volledige controle (gRPC-protobuf)
- `service` - voor handige methoden (Service-laag)
- `sugar` - voor het eenvoudigste gebruik (Sugar API)

## Snelle referentie

### Haal accountinformatie op

```python
# Sugar API (het eenvoudigst)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (meer details)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (volledige controle)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Haal de huidige prijs op

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Open een market order

```python
# Sugar API (het eenvoudigst)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order geopend: #{ticket}")
except Exception as e:
    print(f"Order mislukt: {e}")

# Met SL/TP in pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Bereken de positiegrootte op basis van risico (2% met SL van 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Plaats een pending order

```python
# Buy Limit met absolute prijs en SL/TP in pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop met absolute prijs
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit met absolute prijs en SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Haal open posities op

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open posities: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Winst: {pos.profit:.2f}")

# Service API met filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Sluit posities

```python
# Sluit een specifieke positie
await sugar.close_position(ticket)

# Sluit alle posities voor een symbool
await sugar.close_all_positions("EURUSD")

# Sluit alle posities (alle symbolen)
await sugar.close_all_positions()
```

### Wijzig een positie

```python
# Wijzig SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Wijzig alleen Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Wijzig alleen Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Bereken de positiegrootte

```python
# Bereken de positiegrootte op basis van risico
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume voor 2% risico met SL van 20 pip: {volume:.2f} lot")

# Gebruik vervolgens het berekende volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return codes (RetCodes)

**Controleer altijd returned_code na trading-operaties!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Bouw het verzoek
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (prijs wordt door de broker ingevuld)
    # ... andere velden
)

result = await service.place_order(request)

# Controleer RetCode
if result.returned_code == 10009:  # Succes voor market orders
    print(f"[OK] Order geopend: #{result.order}")
elif result.returned_code == 10008:  # Succes voor pending orders
    print(f"[OK] Pending order geplaatst: #{result.order}")
else:
    print(f"[X] Order mislukt: {result.comment} (code {result.returned_code})")
```

**Veelvoorkomende RetCodes:**

- `10009` - Market order succesvol uitgevoerd
- `10008` - Pending order succesvol geplaatst
- `10019` - Onvoldoende geld (onvoldoende marge)
- `10016` - Ongeldige stops (SL/TP te dicht bij de prijs)
- `10018` - Markt gesloten

Volledige lijst: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Error-afhandeling

PyMT5 gebruikt Python-exceptions voor error-afhandeling:

### 1. Verbindings-/netwerk-errors

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Verbindings- of netwerkfout: {e}")
    return
```

### 2. Errors bij trading-operaties (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade afgewezen: {result.comment}")
```

**Controleer ALTIJD BEIDE!**

### Aanbevolen patroon:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Succes: Order #{result.order}")
    else:
        print(f"[X] Mislukt: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] Fout: {e}")
```

## 📝 Documentatie

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Volledige API-referentie (43 methoden)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - mid-level wrapper (37 methoden)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - high-level Sugar API (62 methoden + 7 properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Alle ENUMs op één plek

## 🔑 Configuratie

De configuratie wordt gelezen uit `examples/0_common/settings.json` door `load_settings()` — dat is de enige config die de voorbeelden gebruiken (er is geen `.env`-laag).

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

Vereist: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` is optioneel — het valt terug op de omgevingsvariabele `MRPC_API_KEY`, en daarna op `"TRIAL"`.

Zie [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) voor de loader.

## Tips

1. **Begin eenvoudig** - haal het commentaarteken van één voorbeeld tegelijk weg

2. **Gebruik de Sugar API** - methoden zoals `buy_market_with_pips()` en 
`calculate_position_size()` zijn eenvoudiger dan low-level

3. **Controleer returned_code** - valideer trading-operaties altijd (10009 = succes)

4. **Test op demo** - zorg dat je eerst een demo-account gebruikt!

5. **Lees de documentatie** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) legt alle error-codes uit

6. **Gebruik async/await** - alle methoden zijn asynchroon

7. **Type hints** - gebruik IDE-autocomplete voor een betere ontwikkelervaring

8. **Bekijk voorbeelden** - zie de map `examples/` voor 15+ werkende voorbeelden

## Veelgemaakte fouten

[X] **Vergat await te gebruiken**
```python
balance = sugar.get_balance()  # VERGEET await NIET!
```

[+] **Gebruik altijd await**
```python
balance = await sugar.get_balance()
```

[X] **Exceptions niet controleren**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Geen try/except!
```

[+] **Handel exceptions altijd af**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order geopend: #{ticket}")
except Exception as e:
    print(f"Fout: {e}")
```

[X] **returned_code niet controleren**
```python
result = await service.place_order(request)
# Ervan uitgaand dat het gelukt is!
```

[+] **Controleer returned_code bij trading-operaties**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade mislukt: {result.comment}")
    return
```

## Hulp krijgen

- **Protobuf-types**: bekijk de map `package/MetaRpcMT5/` voor alle protobuf-definities
- **Error-codes**: zie [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Voorbeelden**: bekijk de map `examples/` voor werkende code
- **API-documentatie**: zie de docs-map voor de volledige referentie

## Voorbeeld: complete trading-strategie

Hier is een compleet voorbeeld dat correcte error-afhandeling demonstreert:

```python
async def run_user_code():
    """Je sandbox-functie - schrijf hier je code!"""

    try:
        # Laad de configuratie
        config = load_settings()
    except Exception as e:
        print(f"Config-fout: {e}")
        return

    try:
        # Verbind met MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Verbindingsfout: {e}")
        return

    # Maak de service- en sugar-wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Haal accountinformatie op
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Saldo-fout: {e}")
        return

    # Bereken de positiegrootte op basis van risico (1% met SL van 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Fout bij positiegrootte: {e}")
        return

    # Open een positie met het berekende volume
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Positie geopend: #{ticket} met {volume:.2f} lot")
    except Exception as e:
        print(f"Order-fout: {e}")
        return

    print("Uitvoering van de strategie voltooid!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Veel plezier met traden!**
