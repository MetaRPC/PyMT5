# Fluxul evenimentelor detaliate de tranzacționare

> Abonează-te la evenimentele de tranzacționare în timp real pentru a păstra un jurnal detaliat de audit.

**Date despre API:**

* **API Python:** `MT5Account.on_trade_transaction(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.SubscriptionService`
* **Definiție Protobuf:** `OnTradeTransaction` (definit în `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviciu:** `mt5_term_api.SubscriptionService`
* **Metodă:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Client generat de nivel jos:** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Activează fluxul de evenimente detaliate de tranzacționare în timp real.

        Valori furnizate:
            OnTradeTransactionData: Datele tranzacției.
        """
```

**Mesajul cererii:**

```protobuf
message OnTradeTransactionRequest {
  // Cererea nu are parametri și activează abonamentul la toate tranzacțiile
}
```

## 💬 Pe scurt

* **Ce face.** Transmite în timp real detaliile evenimentelor de tranzacționare.
* **De ce e utilă.** Poți verifica execuțiile și păstra un jurnal detaliat pentru audit.
* **Declanșare.** Actualizările sunt transmise la fiecare eveniment de tranzacționare.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* construi jurnale de audit;
* urmări fiecare etapă a unei tranzacții;
* monitoriza schimbările de stare ale ordinelor;
* verifica execuția tranzacțiilor;
* depana operațiunile de tranzacționare;
* implementa reguli declanșate de tranzacții;
* crea jurnale detaliate de tranzacționare.

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de oprire a fluxului (opțional)          |

---

## ⬆️ Rezultat - Generator asincron

Metoda returnează un generator asincron care furnizează obiecte `OnTradeTransactionData`.

**Câmpurile obiectului OnTradeTransactionData:**

| Câmp                          | Tip                       | Descriere                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipul tranzacției |
| `trade_transaction`           | `MqlTradeTransaction`     | Detaliile tranzacției |
| `trade_request`               | `MqlTradeRequest`         | Cererea de tranzacționare inițială |
| `trade_result`                | `MqlTradeResult`          | Rezultatul operațiunii |
| `account_info`                | `OnEventAccountInfo`      | Starea curentă a contului |
| `terminal_instance_guid_id`   | `str`                     | Identificatorul instanței terminalului |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enumerarea tipului execuției (SUB_ENUM_DEAL_TYPE):**

| Constantă                                       | Valoare  | Descriere                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Execuție de cumpărare |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Execuție de vânzare |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operațiune de sold |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operațiune de credit |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Taxă suplimentară |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Corecție |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Comision |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Comision zilnic |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Comision lunar |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Comision zilnic al agentului |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Comision lunar al agentului |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Dobândă |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Execuție de cumpărare anulată |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Execuție de vânzare anulată |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

| Constantă                                   | Valoare  | Descriere                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Execuție inițiată din terminalul desktop |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Execuție inițiată din aplicația mobilă |
| `SUB_DEAL_REASON_WEB`                 | 2     | Execuție inițiată din terminalul web |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Execuție inițiată printr-un robot Expert Advisor |
| `SUB_DEAL_REASON_SL`                  | 4     | Execuție declanșată de Stop Loss |
| `SUB_DEAL_REASON_TP`                  | 5     | Execuție declanșată de Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Execuție declanșată de Stop Out |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Execuție rezultată din reportarea poziției |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Execuție determinată de marja de variație |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Execuție rezultată din divizarea acțiunilor |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Execuție determinată de o acțiune corporativă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_MOBILE`   | 2     | Poziție deschisă din aplicația mobilă |
| `SUB_POSITION_REASON_WEB`      | 3     | Poziție deschisă din terminalul web |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Poziție deschisă printr-un robot Expert Advisor |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Câmpurile obiectului MqlTradeTransaction (listă parțială):**

| Câmp                       | Tip      | Descriere                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Identificatorul execuției |
| `order_ticket`             | `uint64` | Identificatorul ordinului |
| `symbol`                   | `string` | Simbolul instrumentului |
| `type`                     | `enum`   | Tipul tranzacției |
| `order_type`               | `enum`   | Tipul ordinului (la piață, Limit, Stop etc.) |
| `order_state`              | `enum`   | Starea ordinului (inițiat, plasat etc.) |
| `deal_type`                | `enum`   | Tipul execuției (cumpărare sau vânzare) |
| `order_time_type`          | `enum`   | Regimul de valabilitate (GTC, DAY etc.) |
| `price`                    | `double` | Prețul |
| `price_stop_loss`          | `double` | Prețul Stop Loss |
| `price_take_profit`        | `double` | Prețul Take Profit |
| `volume`                   | `double` | Volumul |
| `position_ticket`          | `uint64` | Identificatorul poziției |

**Câmpurile obiectului MqlTradeRequest:**

| Câmp          | Tip      | Descriere                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Tipul operațiunii de tranzacționare |
| `magic`       | `uint64` | Identificatorul robotului Expert Advisor |
| `order`       | `uint64` | Identificatorul ordinului |
| `symbol`      | `string` | Simbolul instrumentului |
| `volume`      | `double` | Volumul cerut |
| `price`       | `double` | Prețul |

**Câmpurile obiectului MqlTradeResult:**

| Câmp                           | Tip      | Descriere                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Codul de rezultat intern |
| `trade_return_code`            | `uint32` | Codul de rezultat al operațiunii |
| `deal_ticket`                  | `uint64` | Identificatorul execuției |
| `order_ticket`                 | `uint64` | Identificatorul ordinului |
| `deal_volume`                  | `double` | Volumul executat |
| `deal_price`                   | `double` | Prețul de execuție |
| `current_bid`                  | `double` | Prețul Bid curent |
| `current_ask`                  | `double` | Prețul Ask curent |
| `broker_comment_to_operation`  | `string` | Comentariul brokerului |
| `terminal_dispatch_request_id` | `uint32` | Identificatorul cererii atribuit de terminal |
| `return_code_external`         | `int32`  | Codul de rezultat extern, furnizat de broker |

---


## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OnTradeTransaction— cum funcționează](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_stream_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Generator asincron:** Parcurge datele cu `async for`.
* **Detalii:** Fluxul include datele cererii și ale rezultatului.
* **Abonament complet:** Metoda include automat toate evenimentele de tranzacționare.
* **Actualizări la eveniment:** Datele sosesc pe măsură ce au loc tranzacțiile.
* **Etape urmărite:** Plasarea, modificarea, executarea și anularea ordinelor.
* **Rezultate:** Fluxul include atât operațiunile reușite, cât și pe cele eșuate.
* **Consum de resurse:** Dacă ai nevoie de mai puține detalii, folosește `on_trade`.

---

## 🔗 Exemple de utilizare

### 1) Monitorizează tranzacțiile

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[EVENIMENT DE TRANZACȚIONARE]")
            print(f"   Tip: {tx.type}")
            print(f"   Simbol: {tx.symbol}")
            print(f"   Ordin: nr. {tx.order_ticket}")
            print(f"   Execuție: nr. {tx.deal_ticket}")
            print(f"   Poziție: nr. {tx.position_ticket}")
            print(f"   Preț: {tx.price}")
            print(f"   Volum: {tx.volume}")
            print(f"   Starea ordinului: {tx.order_state}")

            # Afișează cererea dacă este disponibilă
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Cerere:")
                print(f"     Simbol: {req.symbol}")
                print(f"     Volum: {req.volume}")
                print(f"     Preț: {req.price}")

            # Afișează rezultatul dacă este disponibil
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Rezultat:")
                print(f"     Cod de rezultat: {res.trade_return_code}")
                print(f"     Comentariu: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea tranzacțiilor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Păstrează un jurnal de audit al tranzacțiilor

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Marcaj de timp,Tip,Simbol,Ordin,Execuție,Poziție,Preț,Volum,Stare\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Scrie evenimentul în jurnal
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Tranzacție înregistrată: "
                      f"ordinul nr. {tx.order_ticket}, execuția nr. {tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nOpresc jurnalul de audit...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Urmărește etapele unui ordin

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # identificatorul ordinului → lista stărilor

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Urmărește schimbările de stare ale ordinului
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[ISTORICUL ORDINULUI] Nr. {tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stare: {state['state']}, "
                          f"tip: {state['type']}, "
                          f"preț: {state['price']}")

    except KeyboardInterrupt:
        print("\nOpresc urmărirea ordinelor...")
        print(f"\nOrdine urmărite: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitorizează tranzacțiile eșuate

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Verifică dacă rezultatul indică finalizarea
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Cod diferit de DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[TRANZACȚIE EȘUATĂ NR. {failed_count}]")
                print(f"   Cod de rezultat: {res.trade_return_code}")
                print(f"   Comentariu: {res.broker_comment_to_operation}")
                print(f"   Simbol: {tx.symbol}")
                print(f"   Ordin: nr. {tx.order_ticket}")
                print(f"   Volum solicitat: {tx.volume}")
                print(f"   Preț: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Cerere inițială:")
                    print(f"     Acțiune: {req.action}")
                    print(f"     Simbol: {req.symbol}")
                    print(f"     Volum: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nOpresc monitorizarea. Număr total de eșecuri: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Colectează statistici despre tranzacții

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Verifică rezultatul tranzacției
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # Operațiune finalizată (DONE)
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Afișează statisticile
        print("\n" + "=" * 70)
        print("RAPORT STATISTIC AL TRANZACȚIILOR")
        print("=" * 70)
        print(f"Număr total de tranzacții: {stats['total_transactions']:>6,}")
        print(f"Reușite:                  {stats['successful']:>6,}")
        print(f"Eșuate:                    {stats['failed']:>6,}")

        print("\nDupă tip:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tipul {tx_type}: {count:>6,}")

        print("\nDupă stare:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Starea {state}: {count:>6,}")

        print("\nDupă instrument:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Colectează statistici timp de cinci minute
asyncio.run(collect_transaction_stats(300))
```

### 6) Înregistrează tranzacțiile în timp real

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Creează înregistrarea de jurnal
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Adaugă rezultatul dacă este disponibil
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Adaugă soldul contului
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Afișează înregistrarea
            print(f"\n{'=' * 70}")
            print(f"ÎNREGISTRAREA NR. {len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Ora:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Simbol:     {entry['symbol']}")
            print(f"Tip:        {entry['type']}")
            print(f"Ordin:      nr. {entry['order_ticket']}")
            print(f"Execuție:   nr. {entry['deal_ticket']}")
            print(f"Poziție:    nr. {entry['position_ticket']}")
            print(f"Preț:       {entry['price']}")
            print(f"Volum:      {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Stare:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Sold:               ${entry['balance']:.2f}")
                print(f"Capital propriu:    ${entry['equity']:.2f}")

            # Afișează periodic numărul de înregistrări
            if len(journal_entries) % 10 == 0:
                print(f"\n[JURNAL] Înregistrări colectate: {len(journal_entries)}")

    except KeyboardInterrupt:
        print(f"\n\nOpresc jurnalul. Număr total de înregistrări: {len(journal_entries)}")

        # Exportă jurnalul
        with open('trade_journal.txt', 'w') as f:
            f.write("JURNAL DE TRANZACȚIONARE\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Înregistrarea nr. {i}\n")
                f.write(f"  Ora: {entry['timestamp']}\n")
                f.write(f"  Simbol: {entry['symbol']}\n")
                f.write(f"  Ordinul nr. {entry['order_ticket']}\n")
                f.write(f"  Preț: {entry['price']}\n")
                f.write("\n")

        print(f"Jurnalul a fost exportat în trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Vezi și

* [OnTrade](./on_trade.md) — urmărește evenimentele generale de tranzacționare.
* [OrderSend](../5.%20Trading_Operations/order_send.md) — trimite ordine de tranzacționare.
* [OrderCheck](../5.%20Trading_Operations/order_check.md) — verifică un ordin înainte de trimitere.
* [OrderHistory](../3.%20Positions_Orders/order_history.md) — consultă istoricul ordinelor.
