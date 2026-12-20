# Fluxul evenimentelor de tranzacționare

> Abonează-te la evenimentele privind ordinele, execuțiile și pozițiile.

**Date despre API:**

* **API Python:** `MT5Account.on_trade(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.SubscriptionService`
* **Definiție Protobuf:** `OnTrade` (definit în `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviciu:** `mt5_term_api.SubscriptionService`
* **Metodă:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Client generat de nivel jos:** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Activează fluxul de evenimente privind ordinele, execuțiile și pozițiile.

        Valori furnizate:
            OnTradeData: Datele evenimentului de tranzacționare.
        """
```

**Mesajul cererii:**

```protobuf
message OnTradeRequest {
  // Cererea nu are parametri și activează abonamentul la toate evenimentele
}
```

## 💬 Pe scurt

* **Ce face.** Transmite în timp real activitatea de tranzacționare a contului.
* **De ce e utilă.** Poți urmări tranzacțiile, detecta schimbările pozițiilor și verifica execuția ordinelor.
* **Declanșare.** Actualizările sunt transmise când au loc evenimentele.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* monitoriza activitatea de tranzacționare în timp real;
* detecta deschiderea sau închiderea pozițiilor;
* urmări durata de viață a ordinelor în așteptare;
* înregistra evenimentele într-un jurnal;
* afișa notificări la tranzacționare;
* sincroniza starea locală cu terminalul MT5.


---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de oprire a fluxului (opțional)          |

---

## ⬆️ Rezultat - Generator asincron

Metoda returnează un generator asincron care furnizează obiecte `OnTradeData`.

**Câmpurile obiectului OnTradeData:**

| Câmp                          | Tip                       | Descriere                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipul evenimentului |
| `event_data`                  | `OnTradeEventData`        | Detaliile evenimentului |
| `account_info`                | `OnEventAccountInfo`      | Starea curentă a contului |
| `terminal_instance_guid_id`   | `str`                     | Identificatorul instanței terminalului |

**Câmpurile obiectului OnTradeEventData (toate sunt liste):**

| Câmp                          | Tip                               | Descriere                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Ordine noi în așteptare |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Ordine în așteptare eliminate |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordine a căror stare s-a schimbat |
| `new_positions`               | `repeated OnTradePositionInfo`    | Poziții nou deschise |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Poziții închise |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Poziții modificate |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Ordine adăugate în istoric |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Ordine eliminate din istoric |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Ordine actualizate în istoric |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Execuții adăugate în istoric |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Execuții eliminate din istoric |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Execuții actualizate în istoric |

**Structura mesajului și enumerările folosite:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE)— tipul grupului de evenimente
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Folosește: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Folosește: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Folosește: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Folosește: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Folosește: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Folosește: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Folosește: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Folosește: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enumerarea grupului de evenimente (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Se folosește în câmpul `OnTradeData.type`:

| Constantă            | Valoare  | Descriere                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Eveniment de profit |
| `OrderUpdate`  | 1     | Eveniment de actualizare a ordinului |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enumerări din structurile imbricate:**

Tabelul arată ce enumerări folosesc mesajele din `OnTradeEventData`.

| Structură imbricată              | Câmpuri în care apare                                    | Enumerări folosite                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enumerarea tipului poziției (SUB_ENUM_POSITION_TYPE):**

| Constantă                        | Valoare  | Descriere                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Poziție de cumpărare |
| `SUB_POSITION_TYPE_SELL`   | 1     | Poziție de vânzare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enumerarea motivului poziției (SUB_ENUM_POSITION_REASON):**

| Constantă                            | Valoare  | Descriere                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Poziție deschisă din terminalul desktop |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Poziție deschisă din aplicația mobilă |
| `SUB_POSITION_REASON_WEB`      | 2     | Poziție deschisă din terminalul web |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Poziție deschisă printr-un robot Expert Advisor |
| `SUB_POSITION_REASON_SL`       | 4     | Poziție închisă prin Stop Loss |
| `SUB_POSITION_REASON_TP`       | 5     | Poziție închisă prin Take Profit |
| `SUB_POSITION_REASON_SO`       | 6     | Poziție închisă prin Stop Out |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enumerarea tipului ordinului (SUB_ENUM_ORDER_TYPE):**

| Constantă                               | Valoare  | Descriere                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ordin de cumpărare la piață |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ordin de vânzare la piață |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ordin în așteptare Buy Limit |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ordin în așteptare Sell Limit |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ordin în așteptare Buy Stop |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ordin în așteptare Sell Stop |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ordin în așteptare Buy Stop Limit |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ordin în așteptare Sell Stop Limit |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enumerarea stării ordinului (SUB_ENUM_ORDER_STATE):**

| Constantă                               | Valoare  | Descriere                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordin verificat, în așteptarea acceptării |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordin acceptat |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordin anulat de client |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordin executat parțial |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordin executat integral |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordin respins |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordin expirat |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordin în curs de înregistrare |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordin în curs de modificare |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordin în curs de anulare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enumerarea tipului execuției (SUB_ENUM_DEAL_TYPE):**

| Constantă                                   | Valoare  | Descriere                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Execuție de cumpărare |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Execuție de vânzare |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operațiune de sold |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operațiune de credit |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Taxă suplimentară |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Corecție |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Comision |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enumerarea valabilității ordinului (SUB_ENUM_ORDER_TYPE_TIME):**

| Constantă                            | Valoare  | Descriere                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Valabil până la anulare |
| `SUB_ORDER_TIME_DAY`           | 1     | Valabil până la sfârșitul zilei de tranzacționare |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Valabil până la data și ora specificate |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Valabil până la sfârșitul zilei specificate |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enumerarea politicii de execuție (SUB_ENUM_ORDER_TYPE_FILLING):**

| Constantă                          | Valoare  | Descriere                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill: execută integral sau anulează |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel: execută imediat volumul disponibil, apoi anulează restul |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel: înscrie ordinul pasiv în registru |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return: păstrează pentru procesare volumul rămas |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enumerarea motivului ordinului (SUB_ENUM_ORDER_REASON):**

| Constantă                          | Valoare  | Descriere                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordin plasat din terminalul desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordin plasat din aplicația mobilă |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordin plasat din terminalul web |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordin plasat printr-un robot Expert Advisor |
| `SUB_ORDER_REASON_SL`        | 5     | Ordin declanșat de Stop Loss |
| `SUB_ORDER_REASON_TP`        | 6     | Ordin declanșat de Take Profit |
| `SUB_ORDER_REASON_SO`        | 7     | Ordin declanșat de Stop Out |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enumerarea efectului execuției asupra poziției (SUB_ENUM_DEAL_ENTRY):**

| Constantă                        | Valoare  | Descriere                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Intrare în piață |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Ieșire din piață |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Inversarea poziției |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enumerarea motivului execuției (SUB_ENUM_DEAL_REASON):**

| Constantă                                  | Valoare  | Descriere                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Execuție inițiată din terminalul desktop |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Execuție inițiată din aplicația mobilă |
| `SUB_DEAL_REASON_WEB`                | 2     | Execuție inițiată din terminalul web |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Execuție inițiată printr-un robot Expert Advisor |
| `SUB_DEAL_REASON_SL`                 | 4     | Execuție declanșată de Stop Loss |
| `SUB_DEAL_REASON_TP`                 | 5     | Execuție declanșată de Take Profit |
| `SUB_DEAL_REASON_SO`                 | 6     | Execuție declanșată de Stop Out |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Execuție rezultată din reportarea poziției |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Execuție determinată de marja de variație |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Execuție rezultată din divizarea acțiunilor |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Execuție determinată de o acțiune corporativă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OnTrade— cum funcționează](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_stream_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Generator asincron:** Parcurge datele cu `async for`.
* **Abonament complet:** Fluxul include automat toate evenimentele de tranzacționare.
* **Date disponibile:** Fluxul urmărește ordinele, pozițiile și execuțiile, atât cele active, cât și cele din istoric.
* **Actualizări la eveniment:** Datele sosesc când se produce un eveniment.
* **Liste multiple:** O actualizare poate conține mai multe tipuri de evenimente.
* **Resurse:** Oprește fluxul când ai terminat.

---

## 🔗 Exemple de utilizare

### 1) Urmărește toate evenimentele de tranzacționare

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Poziții noi
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[POZIȚIE NOUĂ] Nr. {pos.index}")

            # Poziții închise
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[POZIȚIE ÎNCHISĂ] Nr. {pos.index}")

            # Poziții actualizate
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[POZIȚIE ACTUALIZATĂ] Nr. {pos.index}")

            # Ordine noi în așteptare
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[ORDIN NOU] Nr. {order.index}")

            # Ordine eliminate din lista de așteptare
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ORDIN ELIMINAT] Nr. {order.index}")

            # Datele contului
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[CONT] Sold: ${acc.balance:.2f}, "
                      f"capital propriu: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Opresc monitorizarea tranzacțiilor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Înregistrează evenimentele de tranzacționare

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

            # Înregistrează pozițiile noi
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE NOUĂ | Index: {pos.index}")

            # Înregistrează pozițiile închise
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE ÎNCHISĂ | Index: {pos.index}")

            # Înregistrează pozițiile actualizate
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POZIȚIE ACTUALIZATĂ | Index: {pos.index}")

            # Înregistrează ordinele noi în așteptare
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ORDIN NOU | Index: {order.index}")

            # Înregistrează schimbările de stare ale ordinelor
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] STARE A ORDINULUI MODIFICATĂ | Index: {order.index}")

            # Înregistrează execuțiile noi
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] EXECUȚIE NOUĂ | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Evenimente înregistrate: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nOpresc înregistrarea. Număr total de evenimente: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Urmărește deschiderea și închiderea pozițiilor

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Urmărește pozițiile noi
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[DESCHISĂ] Poziția nr. {pos.index}")
                print(f"   Active: {len(active_positions)}, "
                      f"total deschise: {total_opened}")

            # Urmărește pozițiile închise
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[ÎNCHISĂ] Poziția nr. {pos.index}")
                print(f"   Active: {len(active_positions)}, "
                      f"total închise: {total_closed}")

            # Afișează starea curentă
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATISTICI] Stare curentă:")
                print(f"   Poziții active: {len(active_positions)}")
                print(f"   Total deschise: {total_opened}")
                print(f"   Total închise: {total_closed}")
                print(f"   Procent de poziții închise: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea pozițiilor...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Afișează notificări de tranzacționare în timp real

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Semnalează pozițiile noi
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICARE] S-au deschis {count} poziții")

                if trade_data.account_info:
                    print(f"   Sold curent: ${trade_data.account_info.balance:.2f}")
                    print(f"   Capital propriu curent: ${trade_data.account_info.equity:.2f}")

            # Semnalează pozițiile închise
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICARE] S-au închis {count} poziții")

                if trade_data.account_info:
                    print(f"   Sold curent: ${trade_data.account_info.balance:.2f}")
                    print(f"   Profit total: ${trade_data.account_info.profit:.2f}")

            # Semnalează ordinele noi în așteptare
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICARE] S-au creat {count} ordine în așteptare")

            # Semnalează ordinele executate sau anulate
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICARE] Ordine executate sau anulate: {count}")

    except KeyboardInterrupt:
        print("\nOpresc notificările...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Colectează statistici de tranzacționare

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Afișează statisticile finale
        print("\n" + "=" * 60)
        print("RAPORT DE TRANZACȚIONARE")
        print("=" * 60)
        print(f"Poziții deschise:   {stats['positions_opened']:>6,}")
        print(f"Poziții închise:    {stats['positions_closed']:>6,}")
        print(f"Poziții modificate: {stats['positions_modified']:>6,}")
        print(f"Ordine create:      {stats['orders_created']:>6,}")
        print(f"Ordine eliminate:   {stats['orders_removed']:>6,}")
        print(f"Execuții:          {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Colectează statistici timp de cinci minute
asyncio.run(collect_trade_statistics(300))
```

### 6) Sincronizează starea locală cu MT5

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index → datele poziției
        self.orders = {}     # index → datele ordinului

    async def sync_trades(self, account):
        """Sincronizează starea locală cu datele contului MT5."""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sincronizează pozițiile
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SINCRONIZARE] Poziție adăugată: nr. {pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SINCRONIZARE] Poziție eliminată: nr. {pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Actualizează datele poziției
                    print(f"[SINCRONIZARE] Poziție actualizată: nr. {pos.index}")

            # Sincronizează ordinele
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SINCRONIZARE] Ordin adăugat: nr. {order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SINCRONIZARE] Ordin eliminat: nr. {order.index}")

            # Afișează starea locală
            print(f"\n[STARE] Local: {len(self.positions)} poziții, "
                  f"{len(self.orders)} ordine\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nOpresc sincronizarea...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vezi și

* [OnTradeTransaction](./on_trade_transaction.md) — urmărește evenimentele detaliate ale tranzacțiilor.
* [OnPositionProfit](./on_position_profit.md) — urmărește profitul și pierderea pozițiilor.
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — consultă pozițiile curente.
* [OrderHistory](../3.%20Positions_Orders/order_history.md) — consultă istoricul ordinelor.
