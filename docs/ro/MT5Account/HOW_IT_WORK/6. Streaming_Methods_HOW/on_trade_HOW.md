## on_trade — Cum funcționează

---

## 📌 Prezentare generală

`on_trade()` este o metodă de streaming de nivel jos pentru urmărirea **evenimentelor de tranzacționare ale contului** în timp real.

Fluxul reunește modificările legate de:

* poziții
* ordine
* tranzacții executate

Metoda transmite schimbările stării contului într-un singur flux. Aplicația decide cum să le interpreteze și cum să reacționeze.

În exemplu, `on_trade()` alimentează un jurnal care afișează evenimentele din toate cele trei categorii.

---

## Semnătura metodei

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Caracteristici:

* fluxul este asincron și se parcurge cu `async for`
* transmite evenimentele de tranzacționare din cont
* reunește pozițiile, ordinele și tranzacțiile executate
* rulează fără o durată prestabilită
* poate fi oprit prin `cancellation_event` sau printr-o întrerupere externă

---

## 🧩 Exemplu de cod — Jurnalul evenimentelor de tranzacționare

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE NOUĂ | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE ÎNCHISĂ | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE ACTUALIZATĂ | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ORDIN NOU | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] STARE ORDIN MODIFICATĂ | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] TRANZACȚIE NOUĂ | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total evenimente înregistrate: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nJurnalul se oprește. Total evenimente: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Abonarea la evenimentele de tranzacționare

```python
async for trade_data in account.on_trade():
```

Aplicația deschide fluxul pentru contul conectat:

* serverul trimite actualizările de tranzacționare
* fluxul rămâne activ până la oprire
* fiecare iterație primește **un lot de modificări**

---

### 2️⃣ Structura `event_data`

```python
event = trade_data.event_data
```

`event_data` grupează modificările în liste, după tip:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Fiecare listă poate fi goală sau poate conține mai multe elemente.

---

### 3️⃣ Parcurgerea listelor de evenimente

```python
for pos in event.new_positions:
```

O singură actualizare poate conține **mai multe evenimente de același tip**.

Din acest motiv:

* codul parcurge fiecare listă într-o buclă
* actualizările sunt procesate indiferent de numărul lor de elemente
* fiecare element primește propria intrare în jurnal

---

### 4️⃣ Afișarea evenimentelor în jurnal

Pentru fiecare eveniment:

* se folosește ora locală la care a fost preluată actualizarea
* se incrementează contorul
* se afișează tipul evenimentului și indexul obiectului

Exemplu de ieșire:

```
[2026-02-05 12:01:22] POZIȚIE NOUĂ | Index: 123456
```

---

### 5️⃣ Numărarea evenimentelor

```python
event_count += 1
```

Contorul servește la:

* urmărirea activității din flux
* obținerea unor statistici pentru depanare
* afișarea totalului acumulat în jurnal

```python
if event_count % 10 == 0:
```

Rezumatul se afișează dacă totalul este divizibil cu 10 la sfârșitul prelucrării unui lot.

---

### 6️⃣ Oprirea fluxului

Exemplul rulează până la întrerupere:

* utilizatorul poate opri rularea cu `Ctrl+C`
* ramura `except` afișează totalul dacă primește un `KeyboardInterrupt`
* conexiunea este închisă în `finally`

---

## Rolul metodei și al aplicației

**`on_trade()`**:

* furnizează evenimente de tranzacționare
* reunește poziții, ordine și tranzacții executate
* grupează modificările în liste
* lasă reacția la evenimente în sarcina aplicației

**Codul clientului**:

* alege ce evenimente prelucrează
* stabilește cum le înregistrează sau cum reacționează
* gestionează durata fluxului

---

## Rezumat

Exemplul folosește un singur flux pentru evenimentele contului:

**abonează-te → primește actualizările → parcurge listele pe tipuri → prelucrează evenimentele**

De reținut:

* `on_trade()` furnizează modificări privind pozițiile, ordinele și tranzacțiile executate
* o actualizare poate conține simultan mai multe tipuri de evenimente
* codul clientului se ocupă de:
  * parcurgerea listelor (`new_positions`, `disappeared_positions` etc.)
  * identificarea categoriei fiecărei modificări
  * aplicarea regulilor proprii pentru fiecare categorie
  * jurnalizarea schimbărilor sau declanșarea unei reacții

Aplicația poate folosi aceleași actualizări pentru jurnalizare și pentru reacții specifice fiecărui tip de eveniment.
