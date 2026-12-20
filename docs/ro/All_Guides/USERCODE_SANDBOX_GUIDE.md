# Ghid pentru rularea codului propriu

## La ce folosește?

Acest exemplu îți oferă un loc în care să scrii și să încerci propriul cod de tranzacționare MT5 în Python. Conexiunea este deja configurată. Tu adaugi logica strategiei.

## 🏁 Primii pași

1. **Verifică opțiunea din main.py**
   - Deschide `examples/main.py`.
   - Opțiunea „17” pentru rularea codului propriu este gata de folosit.

2. **Deschide `examples/5_usercode/17_usercode.py`**
   - Scrie propriul cod sau decomentează unul dintre exemple.

3. **Rulează exemplul**
   ```bash
   cd examples
   python main.py usercode
   ```

Codul tău se execută folosind conexiunea la MT5.

## Cum folosești exemplul

### Varianta 1: Decomentează un exemplu

Fișierul conține cinci exemple pe care le poți rula direct.

```python
# Exemplul 1: Citește soldul contului prin MT5Sugar
# balance = await sugar.get_balance()
# print(f"Sold: {balance:.2f}")
```

Șterge semnul `#` de la începutul liniilor de cod pe care vrei să le rulezi.

### Varianta 2: Scrie propriul cod

Adaugă logica strategiei în zona marcată:

```python
# =================================================================
# SCRIE CODUL AICI
# =================================================================

# Adaugă aici strategia ta de tranzacționare

# De făcut: implementează logica de tranzacționare
```

## Comenzi disponibile

Poți rula codul cu oricare dintre comenzile de mai jos:

```bash
# Din directorul examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Ce este deja configurat

+ **Conexiunea** la terminalul MT5 prin gRPC.

+ **Configurația**, încărcată din `examples/0_common/settings.json`.

+ **`account`**, clientul gRPC de nivel jos (MT5Account).

+ **`service`**, interfața simplificată de nivel intermediar (MT5Service).

+ **`sugar`**, interfața de nivel înalt (MT5Sugar).

+ **`async`/`await`** pentru apelarea metodelor asincrone.

## 🧩 Pot combina nivelurile API?

Da. Poți folosi toate cele trei niveluri în același fișier.

```python
# Nivel jos: apel gRPC direct, cu Protobuf
summary = await account.account_summary()
balance_pb = summary.account_balance

# Nivel intermediar: MT5Service
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Nivel înalt: MT5Sugar
balance_sugar = await sugar.get_balance()
```

Cele trei obiecte sunt disponibile în același timp:

- `account` îți oferă control direct asupra apelurilor (gRPC și Protobuf).
- `service` îți pune la dispoziție metode mai ușor de folosit.
- `sugar` oferă cele mai concise metode pentru operațiuni uzuale.

## Referință rapidă

### Citește datele contului

```python
# MT5Sugar: acces simplu la sold
balance = await sugar.get_balance()
print(f"Sold: {balance:.2f}")

# MT5Service: detalii suplimentare
account_info = await service.get_account_summary()
print(f"Sold: {account_info.balance:.2f} {account_info.currency}")
print(f"Capital propriu: {account_info.equity:.2f}")

# MT5Account: acces direct la răspuns
summary = await account.account_summary()
print(f"Sold: {summary.account_balance:.2f}")
```

### Citește prețul curent

```python
# Cu MT5Sugar
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: preț de vânzare (Bid)={bid:.5f}, preț de cumpărare (Ask)={ask:.5f}")

# Cu MT5Service
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD: preț de vânzare (Bid)={tick.bid:.5f}, preț de cumpărare (Ask)={tick.ask:.5f}")
```

### Plasează un ordin la piață

```python
# Cu MT5Sugar, în forma cea mai simplă
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordin executat: nr. {ticket}")
except Exception as e:
    print(f"Ordinul a eșuat: {e}")

# Cu SL și TP exprimate în pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calculează volumul pentru un risc de 2% și un SL la 50 de pips
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Plasează un ordin în așteptare

```python
# Buy Limit cu preț absolut și SL și TP exprimate în pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop cu preț absolut
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit cu preț absolut și niveluri SL și TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Listează pozițiile deschise

```python
# Cu MT5Sugar
positions = await sugar.get_open_positions()
print(f"Poziții deschise: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol}, volum: {pos.volume:.2f} loturi, "
          f"profit: {pos.profit:.2f}")

# Cu MT5Service și filtre
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Închide pozițiile

```python
# Închide poziția indicată
await sugar.close_position(ticket)

# Închide toate pozițiile pe un instrument
await sugar.close_all_positions("EURUSD")

# Închide toate pozițiile, indiferent de instrument
await sugar.close_all_positions()
```

### Modifică o poziție

```python
# Modifică SL și TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modifică doar Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modifică doar Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Calculează volumul unei poziții

```python
# Calculează volumul în funcție de riscul ales
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volum pentru un risc de 2% și un SL la 20 de pips: {volume:.2f} loturi")

# Folosește apoi volumul calculat
ticket = await sugar.buy_market("EURUSD", volume)
```

## Coduri de rezultat (RetCodes)

**Verifică întotdeauna `returned_code` după o operațiune de tranzacționare.**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Construiește cererea
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Ordin la piață: brokerul stabilește prețul de execuție
    # ... celelalte câmpuri
)

result = await service.place_order(request)

# Verifică rezultatul tranzacției
if result.returned_code == 10009:  # Ordin la piață executat
    print(f"[OK] Ordin executat: nr. {result.order}")
elif result.returned_code == 10008:  # Ordin în așteptare plasat
    print(f"[OK] Ordin în așteptare plasat: nr. {result.order}")
else:
    print(f"[X] Ordinul a eșuat: {result.comment} (cod {result.returned_code})")
```

**Coduri frecvente:**

- `10009` — ordinul la piață a fost executat.
- `10008` — ordinul în așteptare a fost plasat.
- `10019` — fonduri sau marjă insuficiente.
- `10016` — SL sau TP prea aproape de preț.
- `10018` — piața este închisă.

Consultă [lista completă a codurilor de rezultat](RETURN_CODES_REFERENCE.md).

## ℹ️ Tratarea erorilor

PyMT5 semnalează erorile de apel prin excepții Python. Pentru rezultatul tranzacției, verifică și codul de rezultat.

### 1. Erori de conexiune sau de rețea

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Eroare de conexiune sau de rețea: {e}")
    return
```

### 2. Erori ale operațiunilor de tranzacționare (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Tranzacție respinsă: {result.comment}")
```

Tratează ambele situații.

### Exemplu care tratează excepțiile și codurile de rezultat

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Operațiune reușită. Ordinul nr. {result.order}")
    else:
        print(f"[X] Operațiunea a eșuat: {result.comment} (cod {result.returned_code})")

except Exception as e:
    print(f"[X] Eroare: {e}")
```

## 📝 Documentație

- [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md) — referința completă a API-ului (43 de metode).
- [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md) — interfața de nivel intermediar (37 de metode).
- [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) — interfața de nivel înalt (62 de metode și 7 proprietăți).
- [Referință pentru enumerări](ENUMS_USAGE_REFERENCE.md) — enumerările folosite în API.

## 🔑 Configurare

Funcția `load_settings()` încarcă setările exemplelor din `examples/0_common/settings.json`, fără un fișier `.env`.

```json
{
  "user": 591129415,
  "password": "ParolaTa",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Câmpurile obligatorii sunt `user`, `password`, `grpc_server`, `mt_cluster` și `test_symbol`. Dacă lipsește câmpul opțional `api_key`, se folosește variabila de mediu `MRPC_API_KEY`, apoi valoarea `"TRIAL"`.

Funcția de încărcare se găsește în [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py).

## Sfaturi

1. **Începe cu un singur exemplu.** Decomentează-l și verifică rezultatul înainte să treci la următorul.

2. **Folosește MT5Sugar.** Metode ca `buy_market_with_pips()` și
`calculate_position_size()` simplifică operațiunile uzuale.

3. **Verifică `returned_code`.** Un ordin la piață executat cu succes are codul 10009.

4. **Testează pe un cont demo.** Verifică tipul contului înainte de a rula codul.

5. **Consultă referința.** [Documentația codurilor de rezultat](RETURN_CODES_REFERENCE.md) explică fiecare cod.

6. **Folosește `async`/`await`.** Apelurile API din exemple sunt asincrone.

7. **Adaugă adnotări de tip.** Te ajută să folosești completarea automată oferită de IDE.

8. **Studiază exemplele.** În directorul `examples/` găsești peste 15 exemple de lucru.

## Greșeli frecvente

[X] **Apel asincron fără `await`**
```python
balance = sugar.get_balance()  # Lipsește await
```

[+] **Folosește `await` pentru a obține rezultatul**
```python
balance = await sugar.get_balance()
```

[X] **Excepții netratate**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Lipsește blocul try/except
```

[+] **Tratează excepțiile**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordin executat: nr. {ticket}")
except Exception as e:
    print(f"Eroare: {e}")
```

[X] **Cod de rezultat neverificat**
```python
result = await service.place_order(request)
# Codul presupune că operațiunea a reușit
```

[+] **Verifică `returned_code` după operațiunile de tranzacționare**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Tranzacția a eșuat: {result.comment}")
    return
```

## Unde găsești ajutor

- **Tipuri Protobuf.** Definițiile sunt în `package/MetaRpcMT5/`.
- **Coduri de eroare.** Consultă [referința codurilor de rezultat](RETURN_CODES_REFERENCE.md).
- **Exemple.** Codul de lucru se află în `examples/`.
- **Documentația API.** Referința completă se află în directorul `docs/`.

## Exemplu: Strategie de tranzacționare completă

Exemplul arată cum să tratezi erorile la configurare, conectare, calcularea volumului și plasarea ordinului.

```python
async def run_user_code():
    """Adaugă aici codul pe care vrei să-l încerci."""

    try:
        # Încarcă setările
        config = load_settings()
    except Exception as e:
        print(f"Eroare la încărcarea setărilor: {e}")
        return

    try:
        # Conectează-te la MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Eroare de conexiune: {e}")
        return

    # Inițializează MT5Service și MT5Sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Citește datele contului
    try:
        balance = await sugar.get_balance()
        print(f"Sold: {balance:.2f}")
    except Exception as e:
        print(f"Soldul nu a putut fi citit: {e}")
        return

    # Calculează volumul pentru un risc de 1% și un SL la 50 de pips
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Volumul poziției nu a putut fi calculat: {e}")
        return

    # Deschide poziția cu volumul calculat
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Poziția nr. {ticket} a fost deschisă cu un volum de {volume:.2f} loturi")
    except Exception as e:
        print(f"Eroare la plasarea ordinului: {e}")
        return

    print("Strategia a terminat de rulat")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Spor la testare!**
