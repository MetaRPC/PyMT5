# User Code Sandbox-guide

## Vad är detta?

Detta är **din sandbox** för att skriva egen MT5-handelskod i Python. Anslutningen är redan konfigurerad – du behöver bara lägga till din handelslogik!

## 🏁 Snabbstart

1. **Caset är redan aktivt i main.py**
   - Öppna `examples/main.py`
   - Case "17" för user code-sandbox är redo att användas

2. **Öppna `examples/5_usercode/17_usercode.py`**
   - Skriv din kod eller avkommentera exempel

3. **Kör:**
   ```bash
   cd examples
   python main.py usercode
   ```

Det är allt! Din kod körs med full MT5-anslutning.

## Så här använder du det

### Alternativ 1: Avkommentera exempel

Filen innehåller 5 färdiga exempel:

```python
# Exempel 1: Hämta kontosaldo (Sugar – enklast)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Ta bara bort `#` för att aktivera!

### Alternativ 2: Skriv din egen kod

Lägg till din logik mellan markörerna:

```python
# =================================================================
# DIN KOD HÄR
# =================================================================

# Din handelsstrategi här...

# TODO: Skriv din handelslogik här
```

## Tillgängliga kommandon

Kör din kod med:

```bash
# Från examples-katalogen
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Vad som redan är konfigurerat

+ **Anslutning** – MT5-terminalen ansluten via gRPC

+ **Konfiguration** – Laddas från `examples/0_common/settings.json`

+ **account** – Lågnivå-gRPC-klient (MT5Account)

+ **service** – Wrapper på mellannivå (MT5Service)

+ **sugar** – Sugar API på hög nivå (MT5Sugar)

+ **async/await** – Alla metoder är asynkrona

## 🧩 Kan jag blanda API-nivåer?

**Ja!** Du kan använda alla tre nivåerna i samma fil:

```python
# Lågnivå (direkt gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mellannivå (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Hög nivå (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Alla tre variablerna är tillgängliga samtidigt:

- `account` – för full kontroll (gRPC protobuf)
- `service` – för bekväma metoder (Service-lagret)
- `sugar` – för enklaste användning (Sugar API)

## Snabbreferens

### Hämta kontoinformation

```python
# Sugar API (enklast)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (fler detaljer)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (full kontroll)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Hämta aktuellt pris

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Öppna en marknadsorder

```python
# Sugar API (enklast)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order öppnad: #{ticket}")
except Exception as e:
    print(f"Order misslyckades: {e}")

# Med SL/TP i pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Beräkna positionsstorlek utifrån risk (2 % med 50-pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Placera en pending order

```python
# Buy Limit med absolut pris och SL/TP i pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop med absolut pris
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit med absolut pris och SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Hämta öppna positioner

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Öppna positioner: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Vinst: {pos.profit:.2f}")

# Service API med filter
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Stäng positioner

```python
# Stäng en specifik position
await sugar.close_position(ticket)

# Stäng alla positioner för symbolen
await sugar.close_all_positions("EURUSD")

# Stäng alla positioner (alla symboler)
await sugar.close_all_positions()
```

### Modifiera position

```python
# Modifiera SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modifiera endast Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modifiera endast Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Beräkna positionsstorlek

```python
# Beräkna positionsstorlek utifrån risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volym för 2 % risk med 20-pip SL: {volume:.2f} lot")

# Använd sedan den beräknade volymen
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return codes (RetCodes)

**Kontrollera alltid returned_code efter handelsoperationer!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Bygg begäran
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Marknadsorder (priset fylls i av brokern)
    # ... andra fält
)

result = await service.place_order(request)

# Kontrollera RetCode
if result.returned_code == 10009:  # Lyckat för marknadsorder
    print(f"[OK] Order öppnad: #{result.order}")
elif result.returned_code == 10008:  # Lyckat för pending orders
    print(f"[OK] Pending order placerad: #{result.order}")
else:
    print(f"[X] Order misslyckades: {result.comment} (kod {result.returned_code})")
```

**Vanliga RetCodes:**

- `10009` – Marknadsorder exekveras framgångsrikt
- `10008` – Pending order placerad framgångsrikt
- `10019` – Otillräckliga medel (otillräcklig marginal)
- `10016` – Ogiltiga stops (SL/TP för nära priset)
- `10018` – Marknaden stängd

Fullständig lista: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Felhantering

PyMT5 använder Python-exceptions för felhantering:

### 1. Anslutnings-/nätverksfel

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Anslutnings- eller nätverksfel: {e}")
    return
```

### 2. Fel vid handelsoperationer (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Affär avvisad: {result.comment}")
```

**Kontrollera alltid BÅDA!**

### Rekommenderat mönster:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Lyckades: Order #{result.order}")
    else:
        print(f"[X] Misslyckades: {result.comment} (kod: {result.returned_code})")

except Exception as e:
    print(f"[X] Fel: {e}")
```

## 📝 Dokumentation

- [MT5Account huvudöversikt](../MT5Account/MT5Account.Master.Overview.md) – Fullständig API-referens (43 metoder)
- [MT5Service-översikt](../MT5Service/MT5Service.Overview.md) – Wrapper på mellannivå (37 metoder)
- [MT5Sugar huvudöversikt](../MT5Sugar/MT5Sugar.Master.Overview.md) – Sugar API på hög nivå (62 metoder + 7 properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) – Alla ENUMs på ett ställe

## 🔑 Konfiguration

Konfigurationen läses från `examples/0_common/settings.json` av `load_settings()` — det är den enda konfiguration som exemplen använder (det finns inget `.env`-lager).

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

Obligatoriska: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` är valfri — den faller tillbaka på miljövariabeln `MRPC_API_KEY`, sedan på `"TRIAL"`.

Se [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) för laddaren.

## Tips

1. **Börja enkelt** – Avkommentera ett exempel i taget

2. **Använd Sugar API** – Metoder som `buy_market_with_pips()` och 
`calculate_position_size()` är enklare än lågnivå

3. **Kontrollera returned_code** – Validera alltid handelsoperationer (10009 = lyckat)

4. **Testa på demo** – Se till att du använder ett demokonto först!

5. **Läs dokumentationen** – [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) förklarar alla felkoder

6. **Använd async/await** – Alla metoder är asynkrona

7. **Type hints** – Använd IDE-autokomplettering för en bättre utvecklingsupplevelse

8. **Kolla exempel** – Se mappen `examples/` för 15+ fungerande exempel

## Vanliga misstag

[X] **Glömde att använda await**
```python
balance = sugar.get_balance()  # GLÖM INTE await!
```

[+] **Använd alltid await**
```python
balance = await sugar.get_balance()
```

[X] **Kontrollerar inte exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Inget try/except!
```

[+] **Hantera alltid exceptions**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order öppnad: #{ticket}")
except Exception as e:
    print(f"Fel: {e}")
```

[X] **Kontrollerar inte returned_code**
```python
result = await service.place_order(request)
# Antar att det lyckades!
```

[+] **Kontrollera returned_code för handelsoperationer**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Affär misslyckades: {result.comment}")
    return
```

## Få hjälp

- **Protobuf-typer**: Kolla mappen `package/MetaRpcMT5/` för alla protobuf-definitioner
- **Felkoder**: Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Exempel**: Kolla mappen `examples/` för fungerande kod
- **API-dokumentation**: Se docs-mappen för fullständig referens

## Exempel: Komplett handelsstrategi

Här är ett komplett exempel som visar korrekt felhantering:

```python
async def run_user_code():
    """Din sandbox-funktion – skriv din kod här!"""

    try:
        # Ladda konfigurationen
        config = load_settings()
    except Exception as e:
        print(f"Konfigurationsfel: {e}")
        return

    try:
        # Anslut till MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Anslutningsfel: {e}")
        return

    # Skapa service- och sugar-wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Hämta kontoinformation
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Saldofel: {e}")
        return

    # Beräkna positionsstorlek utifrån risk (1 % med 50-pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Fel vid positionsstorlek: {e}")
        return

    # Öppna position med beräknad volym
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position öppnad: #{ticket} med {volume:.2f} lot")
    except Exception as e:
        print(f"Orderfel: {e}")
        return

    print("Strategikörning slutförd!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Lycka till med handeln!**
