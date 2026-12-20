# Ordin de vânzare la piață (`sell_market`)

> **Metodă MT5Sugar:** trimite un ordin de vânzare la piață într-un singur apel.

**Informații despre API**

* **Method:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Simbolul tranzacționat. Dacă lipsește, se folosește simbolul implicit. |
| `volume` | `float` | Nu | `0.01` | Volumul în loturi. |
| `comment` | `str` | Nu | `""` | Comentariul ordinului, vizibil în terminal. |
| `magic` | `int` | Nu | `0` | Identificatorul numeric al strategiei sau al robotului. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `int` | Identificatorul ordinului din `result.order`. |

**Excepții:**

- `ValueError` dacă nu ai transmis simbolul și nu există unul implicit.
- `RuntimeError` dacă serverul returnează un cod diferit de `10009`.

---

## 🏛️ Comportament

**Ce face metoda:**

- Citește ultima cotație Bid disponibilă.
- Construiește cererea pentru un ordin de vânzare la piață.
- Transmite o abatere admisă de zece puncte în cerere.
- Returnează identificatorul ordinului dacă execuția este confirmată.

**Caracteristici:**

- Ordinul solicită o tranzacție în sensul de vânzare.
- Prețul Bid este reperul din cerere. Prețul executării poate diferi.
- Parametrul `slippage` este stabilit la 10 puncte.
- Un cod diferit de `10009` este raportat ca excepție de metodă.
- Efectul asupra poziției depinde de modul contului și de pozițiile existente.

---

## ⚡ Implementare

```
MT5Sugar.sell_market()
    ↓ citește cotația
MT5Service.get_symbol_tick()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar citește tickul curent prin MT5Service.
2. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_SELL`.
3. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
4. MT5Service transmite cererea către `MT5Account.order_send()`.
5. MT5Account trimite cererea gRPC către terminal.
6. MT5Sugar verifică dacă `returned_code == 10009` (`TRADE_RETCODE_DONE`).
7. Metoda returnează identificatorul din `result.order`.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:613`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `sell_market()` când:**

- Vrei să trimiți un ordin de vânzare.
- Vrei să soliciți executarea la piață.
- Cererea nu include niveluri Stop Loss sau Take Profit.
- Folosești parametrii de bază ai ordinului, precum volumul și comentariul.

**Metode și condiții conexe:**

- Pentru SL și TP la intrare, folosește `sell_market_with_sltp()`.
- Pentru un ordin în așteptare la un prag ales, folosește `sell_limit()` sau `sell_stop()`.
- Executarea depinde de programul pieței și de condițiile brokerului.
- Cotația se poate modifica între citire și executare.

---

## 🔗 Exemple

### Exemplul 1. Ordin de vânzare la piață

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite ordinul cu volumul implicit de 0,01 loturi
    ticket = await sugar.sell_market()
    print(f"Identificatorul ordinului: {ticket}")

# Exemplu de rezultat:
# Identificatorul ordinului: 123456790
```

### Exemplul 2. Ordin cu parametri specificați

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite un ordin de vânzare de 0,1 loturi pentru GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Intrare la vânzare",
        magic=12345
    )

    print(f"Ordin de vânzare GBPUSD, nr. {ticket}")
```

### Exemplul 3. Ordine în sensuri opuse pe un cont de tip hedging

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Trimite ordine opuse pe un cont care permite poziții separate
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Identificatorii ordinelor: cumpărare nr. {buy_ticket}, vânzare nr. {sell_ticket}")

        # Citește soldul după executarea cererilor
        balance = await sugar.get_balance()
        print(f"Sold: ${balance}")

    except RuntimeError as e:
        print(f"Una dintre cereri a eșuat: {e}")
```

---

## Greșeli frecvente

**1. Confundarea ordinului de vânzare cu închiderea unei poziții**
```python
# Un ordin de vânzare poate avea efecte diferite în funcție de modul contului
# Pe un cont de tip hedging poate deschide o poziție separată
ticket = await sugar.sell_market()  # Identificatorul ordinului trimis

# Pentru a viza o poziție anume, folosește identificatorul poziției
await sugar.close_position(position_ticket)
```

Verifică modul contului și folosește `close_position()` pentru o poziție identificată explicit.
```python
# Trimite un ordin de vânzare
sell_ticket = await sugar.sell_market()  # Identificatorul ordinului

# Închide poziția identificată în lista de poziții deschise
await sugar.close_position(sell_position_ticket)
```

**2. Folosirea cotației Ask ca reper de intrare la vânzare**
```python
# Vânzarea folosește Bid ca preț de referință
# Exemplu de cotație: Bid 1,08430 și Ask 1,08445
# Ordinul trimite Bid ca preț de referință
# Rezultatul poziției de vânzare depinde de prețul de răscumpărare și de costuri
```

Pentru vânzare folosește Bid, iar pentru cumpărare, Ask.
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# Trimite ordinul cu Bid ca reper
sell_ticket = await sugar.sell_market()  # Prețul de executare este confirmat de server
```

**3. Interpretarea sensului rezultatului**
```python
# Pentru o poziție de vânzare, o creștere a prețului este nefavorabilă
ticket = await sugar.sell_market()
# Exemplu: prețul crește de la 1,0843 la 1,0850
# Rezultatul estimat este o pierdere

# O scădere a prețului este favorabilă unei poziții de vânzare
ticket = await sugar.sell_market()
# Exemplu: prețul scade de la 1,0843 la 1,0835
# Rezultatul estimat înainte de costuri este un profit
```

---

## Recomandări de utilizare

**Compară prețul cu un prag al strategiei**
```python
# Citește prețul Bid pentru a-l compara cu media mobilă
current_price = await sugar.get_bid()

# În acest exemplu, condiția de vânzare este un preț sub media mobilă
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Urmărește poziția după executare**
```python
import asyncio

# Trimite ordinul de vânzare și identifică separat poziția rezultată
ticket = await sugar.sell_market(volume=0.1)

# Urmărește profitul pentru identificatorul confirmat al poziției
while True:
    pos = await sugar.get_position_by_ticket(position_ticket)
    if pos is None:
        break  # Poziția nu mai este deschisă
    print(f"Rezultatul curent al poziției: ${pos.profit:.2f}")

    # Solicită închiderea dacă rezultatul atinge pragul
    if pos.profit >= 50.0:
        await sugar.close_position(position_ticket)
        break

    await asyncio.sleep(1)
```

**Verifică spreadul înainte de trimitere**
```python
# Compară spreadul cu pragul configurat
spread = await sugar.get_spread()

if spread < 0.0002:  # Doi pips pentru EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread peste pragul de vânzare: {spread}")
```

---

## 📚 Vezi și

- [buy_market](buy_market.md) — trimite un ordin de cumpărare la piață.
- [sell_limit](sell_limit.md) — plasează un Sell Limit în așteptare.
- [sell_stop](sell_stop.md) — plasează un Sell Stop în așteptare.
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — vânzare cu SL și TP.
- [close_position](../6.%20Position_Management/close_position.md) — închide o poziție după identificator.
