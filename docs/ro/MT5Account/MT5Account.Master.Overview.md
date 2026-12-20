# MT5Account: prezentare generală

> Alege metoda MT5Account potrivită și găsește documentația fiecărui grup de operațiuni.

---

## 🚦 Prezentarea secțiunilor

* **[1. Informații despre cont](./1.%20Account_Information/Account_Information.Overview.md)**
  Sold, capital propriu, marjă și levier, printr-un rezumat al contului sau interogări individuale.

* **[2. Informații despre instrumente](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Cotații, proprietățile instrumentelor, condiții de tranzacționare și gestionarea listei Market Watch.

* **[3. Poziții și ordine](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Poziții deschise, ordine în așteptare și istoricul ordinelor și al execuțiilor.

* **[4. Adâncimea pieței (DOM)](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Date de nivel 2, registrul de ordine și abonamente la actualizările lui.

* **[5. Operațiuni de tranzacționare](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Plasarea ordinelor, gestionarea pozițiilor, calculul marjei și validarea cererilor.

* **[6. Fluxuri de date](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Cotații, evenimente de tranzacționare, actualizări ale profitului și jurnalul tranzacțiilor.

---

## 🧭 Alegerea metodei

| Dacă ai nevoie de | Secțiune | Metode uzuale |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Rezumatul contului | Informații despre cont | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| Cotații și proprietăți ale instrumentelor | Informații despre instrumente | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| Poziții și ordine active | Poziții și ordine | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| Istoricul tranzacțiilor | Poziții și ordine | `order_history()`, `positions_history()` |
| Valoarea unui pas de preț pentru calculul profitului și pierderii | Poziții și ordine | `tick_value_with_size()` |
| Date de nivel 2 și registrul de ordine | Adâncimea pieței (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| Plasarea, modificarea și închiderea ordinelor sau pozițiilor | Operațiuni de tranzacționare | `order_send()`, `order_modify()`, `order_close()` |
| Calcule și verificări înainte de tranzacționare | Operațiuni de tranzacționare | `order_calc_margin()`, `order_check()` |
| Actualizări în timp real | Fluxuri de date | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 Utilizare în Python cu async și await

Metodele fac apeluri gRPC asincrone. Exemplul deschide conexiunea, citește rezumatul contului și închide canalul la final. Completează numărul contului, parola și numele serverului cu datele tale de conectare.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Creează instanța MT5Account cu metoda recomandată create()
    account = MT5Account.create(
        user=591129415,
        password="ParolaTa",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Conectează-te la terminalul MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Citește rezumatul contului printr-un apel asincron
        summary = await account.account_summary()
        print(f"Sold: ${summary.account_balance:.2f}")
        print(f"Capital propriu: ${summary.account_equity:.2f}")

    finally:
        # Închide conexiunea și dacă apelul ridică o excepție
        await account.channel.close()

asyncio.run(main())
```

---

Convenții ale API-ului:

* **Apeluri asincrone:** Folosește `await` pentru metodele care trimit o cerere și primesc un răspuns.
* **Reconectare automată:** Apelurile RPC folosesc `execute_with_reconnect`, iar fluxurile folosesc `execute_stream_with_reconnect`.
* **Mesaje Protobuf:** Cererile și răspunsurile sunt definite ca structuri Protobuf.
* **Coduri de rezultat:** Operațiunile de tranzacționare returnează un cod de stare. De exemplu, 10009 indică finalizarea cu succes.
* **Fluxuri:** Metodele de streaming returnează generatoare asincrone. Parcurge actualizările cu `async for`.

**Marcaje de timp:** În funcție de metodă, lucrezi cu marcaje Unix, exprimate în secunde de la epocă, sau cu obiecte `datetime`.

**Anularea unui flux:** Transmite un `cancellation_event` dacă vrei să semnalezi oprirea din cod.

---

# 📚 Indexul metodelor

---

## 📄 1. Informații despre cont

* **Prezentare:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Rezumatul contului

* [account_summary.md](./1.%20Account_Information/account_summary.md) — citește datele principale ale contului, inclusiv soldul, capitalul propriu și marja.

### Proprietăți individuale

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) — citește o valoare de tip `double`, cum ar fi soldul, capitalul propriu, marja sau profitul.
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) — citește o valoare întreagă, cum ar fi numărul contului, levierul sau limita de ordine.
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) — citește o valoare text, cum ar fi numele titularului, serverul, moneda sau numele brokerului.

---

## 📊 2. Informații despre instrumente

* **Prezentare:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Gestionarea instrumentelor

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) — numără instrumentele disponibile.
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) — verifică dacă instrumentul există în platformă.
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) — citește numele instrumentului după index.
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) — adaugă sau scoate instrumentul din Market Watch.
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) — verifică dacă datele instrumentului sunt sincronizate.

### Proprietățile instrumentelor

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) — citește o proprietate de tip `double`, de exemplu BID, ASK sau POINT.
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) — citește o proprietate întreagă, de exemplu DIGITS sau SPREAD.
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) — citește o proprietate text, de exemplu DESCRIPTION sau CURRENCY_BASE.
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) — citește ultima cotație, cu BID, ASK, volum și oră.
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) — citește mai mulți parametri într-un singur apel.

### Condiții de tranzacționare

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) — citește coeficienții de marjă pentru instrumentul și tipul de ordin specificate.
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) — citește programul de cotare pentru ziua aleasă.
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) — citește programul de tranzacționare pentru ziua aleasă.

---

## 📦 3. Poziții și ordine

* **Prezentare:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Poziții și ordine active

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) — numără pozițiile deschise.
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) — citește detaliile ordinelor în așteptare și ale pozițiilor deschise.
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) — citește doar identificatorii, într-un răspuns mai mic.

### Istoric

* [order_history.md](./3.%20Positions_Orders/order_history.md) — consultă ordinele și execuțiile dintr-un interval.
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) — consultă istoricul pozițiilor închise.

### Calcule

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) — citește valoarea pasului de preț și mărimea contractului pentru calculul profitului sau pierderii.

---

## 📈 4. Adâncimea pieței (DOM)

* **Prezentare:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Date de nivel 2

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) — activează abonamentul la registrul unui instrument.
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) — citește starea curentă a registrului de ordine.
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) — închide abonamentul.

---

## 🛠 5. Operațiuni de tranzacționare

* **Prezentare:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Plasarea și gestionarea ordinelor

* [order_send.md](./5.%20Trading_Operations/order_send.md) — plasează ordine la piață sau în așteptare.
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) — modifică nivelurile SL și TP sau parametrii ordinului.
* [order_close.md](./5.%20Trading_Operations/order_close.md) — închide poziții integral sau parțial ori anulează ordine în așteptare.

### Calcule și verificări înainte de tranzacționare

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) — calculează marja necesară.
* [order_check.md](./5.%20Trading_Operations/order_check.md) — validează cererea înainte de trimitere.
* [order_calc_profit.md](./5.%20Trading_Operations/order_calc_profit.md) — estimează profitul sau pierderea.
---

## 📡 6. Fluxuri de date

* **Prezentare:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Cotații în timp real

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) — urmărește cotațiile instrumentelor în timp real.

### Evenimente de tranzacționare

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) — urmărește deschiderea, închiderea și modificarea pozițiilor și a ordinelor.
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) — urmărește evenimentele detaliate pentru jurnal și audit.

### Monitorizarea pozițiilor

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) — urmărește actualizările periodice ale profitului și pierderii.
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) — urmărește periodic liste compacte de identificatori.

---

## 🎯 Navigare după operațiune

| Vreau să | Metoda de folosit |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **INFORMAȚII DESPRE CONT** |  |
| Citesc rezumatul contului | [account_summary](./1.%20Account_Information/account_summary.md) |
| Citesc soldul | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Citesc capitalul propriu | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Citesc efectul de levier | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Aflu moneda contului | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POZIȚII ȘI ORDINE** |  |
| Număr pozițiile deschise | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| Consult ordinele și pozițiile active | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| Citesc doar identificatorii | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| Consult istoricul ordinelor | [order_history](./3.%20Positions_Orders/order_history.md) |
| Consult istoricul pozițiilor închise | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| Aflu valoarea pasului de preț pentru calculul profitului și pierderii | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **ADÂNCIMEA PIEȚEI** |  |
| Mă abonez la datele de nivel 2 | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| Citesc registrul de ordine | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| Închid abonamentul la datele de nivel 2 | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **OPERAȚIUNI DE TRANZACȚIONARE** |  |
| Deschid o poziție BUY la piață | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| Deschid o poziție SELL la piață | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| Plasez un ordin BUY LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| Plasez un ordin SELL LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| Plasez un ordin BUY STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| Plasez un ordin SELL STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| Modific SL și TP pentru o poziție | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| Închid o poziție | [order_close](./5.%20Trading_Operations/order_close.md) |
| Calculez marja înainte de tranzacționare | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| Verific ordinul înainte de trimitere | [order_check](./5.%20Trading_Operations/order_check.md) |
| **ABONAMENTE ÎN TIMP REAL** |  |
| Urmăresc cotațiile | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| Urmăresc evenimentele de tranzacționare | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| Urmăresc modificările profitului | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| Urmăresc modificările listelor de identificatori | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Consult un jurnal detaliat de tranzacții | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 Concepte de bază

### Coduri de rezultat pentru tranzacții

* **10009** — operațiune finalizată (`DONE`).
* **10004** — recotare.
* **10006** — cerere respinsă.
* **10013** — cerere nevalidă.
* **10014** — volum nevalid.
* **10015** — preț nevalid.
* **10016** — niveluri Stop Loss sau Take Profit nevalide.
* **10018** — piață închisă.
* **10019** — fonduri insuficiente.
* **10031** — conexiune indisponibilă la serverul de tranzacționare.

Verifică întotdeauna câmpul `returned_code` după o operațiune de tranzacționare.

---

## Detalii de utilizare

* **Coduri de rezultat:** Verifică rezultatul fiecărei operațiuni. De exemplu, 10009 indică finalizarea, iar 10008 indică plasarea unui ordin în așteptare.
* **Validare:** Verifică parametrii cu `order_check()` înainte de a trimite ordinul cu `order_send()`.
* **Excepții:** Tratează erorile de rețea și de protocol.
* **Context asincron:** Apelează metodele din cod asincron.
* **Oprirea fluxurilor:** Folosește `cancellation_event` pentru o oprire controlată.
* **Fusuri orare:** Câmpurile cu sufixul `_utc`, precum `time_utc` și `time_msc_utc`, folosesc UTC. Câmpurile `time` și `time_msc` folosesc fusul serverului brokerului, iar orele sesiunilor se interpretează în contextul sesiunii. Verifică tipul fiecărui câmp.
* **Disponibilitate:** Funcționalități precum DOM și hedging depind de broker.
* **Reconectare:** Metodele includ mecanisme de restabilire a conexiunii.

---

„Tranzacționează prudent și păstrează codul ușor de urmărit, inclusiv când lucrezi cu fluxuri asincrone.”
