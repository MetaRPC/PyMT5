# MT5Account - Positions & Orders - Visão geral

> Gerencie posições abertas, ordens pendentes e dados históricos de trading. Consulte valores de tick e analise o desempenho do trading.

## 📁 O que mora aqui

* **[positions_total](./positions_total.md)** - **apenas a contagem** de posições abertas (verificação leve).
* **[opened_orders](./opened_orders.md)** - **detalhes completos** de todas as ordens pendentes e posições abertas.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **apenas os ticket IDs** das ordens/posições abertas (mais leve que os detalhes completos).
* **[order_history](./order_history.md)** - **ordens e negócios históricos** dentro de um intervalo de tempo, com paginação.
* **[positions_history](./positions_history.md)** - **posições fechadas históricas** filtradas por horário de abertura.
* **[tick_value_with_size](./tick_value_with_size.md)** - **valores de tick e tamanhos de contrato** para múltiplos símbolos (para cálculo de P/L).

---

## 📚 Tutoriais passo a passo

Quer explicações detalhadas com análise do código linha a linha? Confira estes guias:

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Em português claro

* **positions_total** - **contagem** rápida de quantas posições estão abertas (sem detalhes).
* **opened_orders** - obtenha um **snapshot completo** de todas as ordens pendentes e posições abertas.
* **opened_orders_tickets** - obtenha **apenas os ticket IDs** (mais eficiente que os detalhes completos).
* **order_history** - obtenha **ordens/negócios passados** dentro de um intervalo de datas.
* **positions_history** - obtenha **posições fechadas** com dados de lucro/prejuízo.
* **tick_value_with_size** - obtenha **valores de tick** para calcular o lucro por pip.

> Regra prática: precisa **apenas da contagem** - `positions_total()`; precisa dos **ticket IDs** - `opened_orders_tickets()`; precisa dos **detalhes completos** - `opened_orders()`; precisa do **histórico** - `order_history()` ou `positions_history()`.

---

## Escolha rápida

| Se você precisa de                                   | Use                       | Retorna                    | Entradas principais                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Contagem de posições abertas                         | `positions_total`         | PositionsTotalData (contagem) | *(nenhuma)*                      |
| Detalhes completos de ordens/posições abertas        | `opened_orders`           | OpenedOrdersData (listas)  | Modo de ordenação (opcional)        |
| Apenas os ticket IDs dos itens abertos               | `opened_orders_tickets`   | Listas de ticket IDs       | *(nenhuma)*                         |
| Ordens históricas dentro de um intervalo de tempo    | `order_history`           | OrdersHistoryData          | from_dt, to_dt, modo de ordenação, página |
| Posições fechadas históricas                         | `positions_history`       | PositionsHistoryData       | sort_type, intervalo de abertura, página |
| Valores de tick e tamanhos de contrato               | `tick_value_with_size`    | TickValueWithSizeData      | Lista de nomes de símbolos          |

---

## ℹ️ Referências cruzadas e pegadinhas

* **positions_total** - forma mais rápida de verificar se existem posições (apenas contagem, sem detalhes).
* **opened_orders vs opened_orders_tickets** - use a versão de tickets para um payload mais leve quando você só precisa dos IDs.
* **order_history vs positions_history** - order_history traz ordens/negócios; positions_history traz posições fechadas.
* **Paginação** - order_history e positions_history suportam paginação para grandes conjuntos de dados (use os parâmetros de página e tamanho).
* **Filtros de tempo** - order_history usa o horário de fechamento; positions_history usa o horário de abertura.
* **Valor de tick** - necessário para calcular o P/L por pip/tick; multiplique pelo movimento em pips e pelo tamanho do lote.
* **Tamanho do contrato** - geralmente 100.000 para os principais pares de forex, 100 para metais (varia conforme o símbolo).

---

## 🟢 Trechos mínimos

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Obtém a contagem de posições abertas
data = await account.positions_total()
print(f"Posições abertas: {data.total_positions}")
```

```python
# Obtém todas as ordens e posições abertas
data = await account.opened_orders()

print(f"Ordens pendentes: {len(data.opened_orders)}")
print(f"Posições abertas: {len(data.position_infos)}")

# Mostra as posições
for pos in data.position_infos:
    print(f"Posição #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Obtém apenas os ticket IDs (leve)
data = await account.opened_orders_tickets()

print(f"Tickets de ordens: {data.opened_orders_tickets}")
print(f"Tickets de posições: {data.opened_position_tickets}")
```

```python
# Obtém o histórico de ordens dos últimos 7 dias
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Total de ordens: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Negócio: ${item.history_deal.profit:.2f}")
```

```python
# Obtém as posições fechadas dos últimos 30 dias
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Posições fechadas: {len(data.history_positions)}")
print(f"Lucro total: ${total_profit:+.2f}")
```

```python
# Obtém os valores de tick para os símbolos
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"Tamanho do Contrato={info.TradeContractSize:.0f}")
```

```python
# Verifica se é possível abrir nova posição (limite de posições)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Limite de posições atingido!")
else:
    print(f"[OK] Pode abrir mais {max_positions - data.total_positions} posição(ões)")
```

```python
# Calcula o P/L flutuante total
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"P/L flutuante total: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Conta em drawdown")
```

```python
# Monitora novas posições
async def monitor_positions(interval: float = 5.0):
    """Monitora mudanças nas posições"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nova posição: #{ticket}")
        for ticket in closed:
            print(f"[-] Posição fechada: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analisa o desempenho do trading
async def analyze_performance(days: int = 30):
    """Analisa o desempenho do trading dos últimos N dias"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nDesempenho (últimos {days} dias):")
    print(f"  Total de trades: {total}")
    print(f"  Ganhos: {wins} ({win_rate:.1f}%)")
    print(f"  Perdas: {losses}")
    print(f"  Lucro líquido: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Calcula o lucro por pip para dimensionamento de posição
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calcula o tamanho da posição com base no risco"""
    # Obtém o valor de tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Assumindo 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks por pip

    # Calcula o tamanho do lote
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Dimensionamento de posição para {symbol}:")
    print(f"  Risco: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Tamanho do lote: {lots:.2f}")

    return lots

# Uso:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Veja também

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - obtenha saldo, patrimônio líquido e alavancagem da conta
* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - obtenha preços e parâmetros dos símbolos
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - envie e gerencie trades
