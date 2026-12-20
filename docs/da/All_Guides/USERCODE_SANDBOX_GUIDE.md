# Guide til brugerkode-sandbox

## Hvad er dette?

Dette er **din sandbox** til at skrive din egen MT5-handelskode i Python. Opsætningen af forbindelsen er allerede klaret - du skal kun tilføje din handelslogik!

## 🏁 Hurtig start

1. **Case er allerede aktiv i main.py**
   - Åbn `examples/main.py`
   - Case "17" til brugerkode-sandbox er klar til brug

2. **Åbn `examples/5_usercode/17_usercode.py`**
   - Skriv din kode, eller fjern kommentartegn fra eksemplerne

3. **Kør:**
   ```bash
   cd examples
   python main.py usercode
   ```

Så er det gjort! Din kode køres med fuld MT5-forbindelse.

## Sådan bruger du det

### Mulighed 1: Fjern kommentartegn fra eksemplerne

Filen indeholder 5 færdige eksempler:

```python
# Eksempel 1: Hent kontoens saldo (Sugar - nemmest)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Fjern blot `#` for at aktivere!

### Mulighed 2: Skriv din egen kode

Tilføj din logik mellem markørerne:

```python
# =================================================================
# DIN KODE HER
# =================================================================

# Din handelsstrategi her...

# TODO: Skriv din handelslogik her
```

## Tilgængelige kommandoer

Kør din kode med:

```bash
# Fra examples-mappen
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Hvad der allerede er konfigureret

+ **Forbindelse** - MT5-terminal forbundet via gRPC

+ **Konfiguration** - Indlæst fra `examples/0_common/settings.json`

+ **account** - Lavniveau-gRPC-klient (MT5Account)

+ **service** - Mellemniveau-wrapper (MT5Service)

+ **sugar** - Højniveau-Sugar-API (MT5Sugar)

+ **async/await** - Alle metoder er asynkrone

## 🧩 Kan jeg blande API-niveauer?

**Ja!** Du kan bruge alle tre niveauer i den samme fil:

```python
# Lavniveau (direkte gRPC-protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mellemniveau (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Højniveau (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Alle tre variabler er tilgængelige samtidig:

- `account` - til fuld kontrol (gRPC-protobuf)
- `service` - til praktiske metoder (Service-laget)
- `sugar` - til den enkleste brug (Sugar-API)

## Hurtig reference

### Hent kontooplysninger

```python
# Sugar-API (nemmest)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service-API (flere detaljer)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Egenkapital: {account_info.equity:.2f}")

# Account-API (fuld kontrol)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Hent aktuel kurs

```python
# Sugar-API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service-API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Åbn markedsordre

```python
# Sugar-API (nemmest)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre åbnet: #{ticket}")
except Exception as e:
    print(f"Ordre mislykkedes: {e}")

# Med SL/TP i pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Beregn positionsstørrelse ud fra risiko (2% med 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Placer afventende ordre

```python
# Buy Limit med absolut pris og SL/TP i pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop med absolut pris
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit med absolut pris og SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Hent åbne positioner

```python
# Sugar-API
positions = await sugar.get_open_positions()
print(f"Åbne positioner: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service-API med filtre
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Luk positioner

```python
# Luk en bestemt position
await sugar.close_position(ticket)

# Luk alle positioner for symbolet
await sugar.close_all_positions("EURUSD")

# Luk alle positioner (alle symboler)
await sugar.close_all_positions()
```

### Rediger position

```python
# Rediger SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Rediger kun Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Rediger kun Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Beregn positionsstørrelse

```python
# Beregn positionsstørrelse ud fra risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volumen ved 2% risiko med 20 pip SL: {volume:.2f} lot")

# Brug derefter den beregnede volumen
ticket = await sugar.buy_market("EURUSD", volume)
```

## Returkoder (RetCodes)

**Tjek altid returned_code efter handelsoperationer!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Opbyg anmodning
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Markedsordre (prisen udfyldes af broker)
    # ... andre felter
)

result = await service.place_order(request)

# Tjek RetCode
if result.returned_code == 10009:  # Succes for markedsordrer
    print(f"[OK] Ordre åbnet: #{result.order}")
elif result.returned_code == 10008:  # Succes for afventende ordrer
    print(f"[OK] Afventende ordre placeret: #{result.order}")
else:
    print(f"[X] Ordre mislykkedes: {result.comment} (kode {result.returned_code})")
```

**Almindelige RetCodes:**

- `10009` - Markedsordre udført korrekt
- `10008` - Afventende ordre placeret korrekt
- `10019` - Utilstrækkelige midler (utilstrækkelig margin)
- `10016` - Ugyldige stops (SL/TP for tæt på prisen)
- `10018` - Markedet er lukket

Fuld liste: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Fejlhåndtering

PyMT5 bruger Python-exceptions til fejlhåndtering:

### 1. Forbindelses-/netværksfejl

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Forbindelses- eller netværksfejl: {e}")
    return
```

### 2. Fejl i handelsoperationer (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Handel afvist: {result.comment}")
```

**Tjek altid BEGGE!**

### Anbefalet mønster:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Succes: Ordre #{result.order}")
    else:
        print(f"[X] Mislykkedes: {result.comment} (kode: {result.returned_code})")

except Exception as e:
    print(f"[X] Fejl: {e}")
```

## 📝 Dokumentation

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Komplet API-reference (43 metoder)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Mellemniveau-wrapper (37 metoder)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - Højniveau-Sugar-API (62 metoder + 7 egenskaber)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Alle ENUMs ét sted

## 🔑 Konfiguration

Konfigurationen læses fra `examples/0_common/settings.json` af `load_settings()` — det er den eneste konfiguration, eksemplerne bruger (der er intet `.env`-lag).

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

Påkrævet: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` er valgfri — den falder tilbage til miljøvariablen `MRPC_API_KEY` og derefter til `"TRIAL"`.

Se [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) for loaderen.

## Tips

1. **Start enkelt** - Fjern kommentartegn fra ét eksempel ad gangen

2. **Brug Sugar-API** - Metoder som `buy_market_with_pips()` og 
`calculate_position_size()` er nemmere end lavniveau

3. **Tjek returned_code** - Validér altid handelsoperationer (10009 = succes)

4. **Test på demo** - Sørg for, at du først bruger en demokonto!

5. **Læs dokumentationen** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) forklarer alle fejlkoder

6. **Brug async/await** - Alle metoder er asynkrone

7. **Type hints** - Brug IDE-autofuldførelse for en bedre udviklingsoplevelse

8. **Se eksempler** - Se mappen `examples/` for 15+ fungerende eksempler

## Almindelige fejl

[X] **Glemte at bruge await**
```python
balance = sugar.get_balance()  # GLEM IKKE await!
```

[+] **Brug altid await**
```python
balance = await sugar.get_balance()
```

[X] **Tjekker ikke exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Ingen try/except!
```

[+] **Håndtér altid exceptions**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre åbnet: #{ticket}")
except Exception as e:
    print(f"Fejl: {e}")
```

[X] **Tjekker ikke returned_code**
```python
result = await service.place_order(request)
# Antager, at det lykkedes!
```

[+] **Tjek returned_code for handelsoperationer**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Handel mislykkedes: {result.comment}")
    return
```

## Få hjælp

- **Protobuf-typer**: Se mappen `package/MetaRpcMT5/` for alle protobuf-definitioner
- **Fejlkoder**: Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Eksempler**: Se mappen `examples/` for fungerende kode
- **API-dokumentation**: Se docs-mappen for den komplette reference

## Eksempel: Komplet handelsstrategi

Her er et komplet eksempel, der demonstrerer korrekt fejlhåndtering:

```python
async def run_user_code():
    """Din sandbox-funktion - skriv din kode her!"""

    try:
        # Indlæs konfiguration
        config = load_settings()
    except Exception as e:
        print(f"Konfigurationsfejl: {e}")
        return

    try:
        # Opret forbindelse til MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Forbindelsesfejl: {e}")
        return

    # Opret service- og sugar-wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Hent kontooplysninger
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Saldofejl: {e}")
        return

    # Beregn positionsstørrelse ud fra risiko (1% med 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Fejl ved positionsstørrelse: {e}")
        return

    # Åbn position med den beregnede volumen
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position åbnet: #{ticket} med {volume:.2f} lot")
    except Exception as e:
        print(f"Ordrefejl: {e}")
        return

    print("Udførelse af strategien er gennemført!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**God handel!**
