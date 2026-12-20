# Primul tău proiect Python în 10 minute

> **Ghid practic** — Scrie un program PyMT5 care se conectează la MT5, citește o cotație, calculează volumul în funcție de risc și afișează un raport.

---

## Pasul 0: Obține cheia API

Pentru a te conecta la MetaRPC (`mt5.mrpc.pro:443)), ai nevoie de o cheie API:

1. Înregistrează-te gratuit pe [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Generează un token API în contul tău de la [https://mrpc.pro/my](https://mrpc.pro/my).
3. Furnizează tokenul prin variabila de mediu `MRPC_API_KEY`. Pentru o primă încercare fără cheie proprie, folosește valoarea literală `TRIAL`.

Setează variabila în terminal înainte de a porni programul:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Îți trebuie și un **cont demonstrativ MT5** cu număr de cont, parolă și server, de exemplu `MetaQuotes-Demo`. Pentru a-l crea, urmează ghidul [MT5 pentru începători](MT5_For_Beginners.md).

---

## Pasul 1: Configurează proiectul

Depozitul conține toate cele trei straturi (`MT5Account` → `MT5Service` → `MT5Sugar`). Clonează-l și instalează clientul de bază:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Creează fișierul `main.py` în directorul rădăcină al proiectului. Adaugă fragmentele Python de mai jos în ordinea în care apar. Programul pornește funcția asincronă `main()` prin `asyncio.run(...)`.

---

## Pasul 2: Conectează-te

`MT5Account` oferă acces direct prin gRPC, `MT5Service` oferă obiecte cu tipuri explicite, iar `MT5Sugar` simplifică operațiile uzuale. În acest proiect folosești **Sugar**, care apelează celelalte două straturi:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Creează clientul de bază. ID-ul sesiunii se atribuie automat.
    account = MT5Account(
        user=591129415,                  # Înlocuiește cu numărul contului tău MT5.
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # Adresa gateway-ului MetaRPC.
    )

    # Configurează straturile Service și Sugar cu un simbol implicit.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Conectează-te la serverul brokerului cu datele de mai sus.
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("Conectat?", sugar.is_connected())
```

> Poți citi `user` și `password` din variabile de mediu. Furnizează cheia API prin `MRPC_API_KEY` sau folosește `TRIAL` pentru prima încercare. Vezi [Primii pași → Cheia API](GETTING_STARTED.md).

---

## Pasul 3: Citește cotația

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Diferență {price.spread:.5f}")
```

`get_price_info()` returnează un obiect `PriceInfo` cu câmpurile `.bid`, `.ask`, `.spread` (diferența Ask − Bid exprimată în unități de preț) și `.time`.

---

## Pasul 4: Calculează volumul și plasează ordinul

Lasă SDK-ul să estimeze volumul poziției. Exemplul folosește un buget de risc de 1% din sold, un Stop Loss la 20 de pips și un Take Profit la 40 de pips:

```python
    # Calculează volumul pentru un risc de 1% din sold și un Stop Loss la 20 de pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Verifică dacă ordinul poate fi trimis brokerului.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Tranzacția nu poate fi deschisă: {reason}")

    # Plasează un ordin BUY la piață, cu distanțele SL și TP în pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"Poziția #{ticket} a fost deschisă cu {lots} loturi")
```

`can_open_position()` returnează perechea `(can_open, reason)`. `buy_market_with_pips()` returnează **ticketul poziției**.

---

## Pasul 5: Închide pozițiile și afișează raportul

```python
    print("Poziții deschise:", await sugar.count_open_positions())
    print("Profit sau pierdere nerealizată:", await sugar.get_total_profit())

    # La finalul testului, încearcă să închizi toate pozițiile deschise din cont.
    await sugar.close_all_positions()

    # Preia rezumatul zilei din istoricul pozițiilor.
    stats = await sugar.get_daily_stats()
    print(f"Astăzi: {stats.deals_count} înregistrări, rezultat înainte de comision și swap {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` încearcă să închidă toate pozițiile deschise din cont și returnează numărul celor închise cu succes. `get_daily_stats()` returnează un obiect `DailyStats` cu câmpurile `.deals_count`, `.profit`, `.volume`, `.commission` și `.swap`.

---

## Pasul 6: Rulează programul

```bash
python main.py
```

Programul afișează starea conexiunii, cotația, ticketul poziției și rezumatul zilei. De exemplu:

```
Conectat? True
EURUSD  Bid 1.08542  Ask 1.08559  Diferență 0.00017
Poziția #123456789 a fost deschisă cu 0.5 loturi
Poziții deschise: 1
Profit sau pierdere nerealizată: -0.17
Astăzi: 1 înregistrări, rezultat înainte de comision și swap -0.02
```

---

## 🚀 Ce poți face în continuare?

Acum ai un program care se conectează, citește o cotație, plasează un ordin și afișează un raport.

- Primește cotații în timp real prin **[fluxuri gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Explorează exemplele din **[prezentarea strategiilor](../Strategies/Strategies.Master.Overview.md)**.
- Consultă **[API-ul MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** pentru cele 62 de metode și 7 proprietăți.
- Vezi API-ul complet al terminalului în **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)**, cu 43 de metode.
