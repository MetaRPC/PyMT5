# MT5Account - Operações de Trading - Visão geral

> Execute, modifique e gerencie trades: envie ordens, feche posições, valide solicitações, calcule margem.

## 📁 O que há aqui

### Execução de ordens

* **[order_send](./order_send.md)** - envia ordens a mercado ou pendentes.
* **[order_close](./order_close.md)** - fecha posições ou exclui ordens pendentes.
* **[order_modify](./order_modify.md)** - modifica SL/TP, preço ou expiração.

### Validação e cálculo de ordens

* **[order_check](./order_check.md)** - valida ordens antes da execução.
* **[order_calc_margin](./order_calc_margin.md)** - calcula a margem necessária.
* **[order_calc_profit](./order_calc_profit.md)** - calcula o lucro/prejuízo potencial.

---

## 📚 Tutoriais passo a passo

**Nota:** Todas as operações de trading são métodos async. Consulte as páginas de cada método para exemplos detalhados.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Exemplos de execução de ordens
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Padrões de fechamento de posições
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Exemplos de modificação de SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Padrões de validação de ordens
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Exemplos de cálculo de margem
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Exemplos de cálculo de lucro/prejuízo

---

## 🧭 Em português claro

* **order_send** -> **abrir posições** ou colocar ordens pendentes (BUY, SELL, LIMIT, STOP).
* **order_close** -> **fechar posições** total ou parcialmente, ou excluir ordens pendentes.
* **order_modify** -> **alterar SL/TP** ou modificar parâmetros de ordem pendente.
* **order_check** -> **validar ordens** antes de enviar (verificar margem, parâmetros).
* **order_calc_margin** -> **calcular a margem** necessária para trades planejados.
* **order_calc_profit** -> **calcular o lucro/prejuízo** para trades planejados (análise de risco/retorno).

> Regra prática: **abrir** -> `order_send`; **fechar** -> `order_close`; **ajustar** -> `order_modify`; **validar** -> `order_check`; **planejar margem** -> `order_calc_margin`; **planejar lucro** -> `order_calc_profit`.

---

## Escolha rápida

| Se você precisa...                               | Use                 | Retorna                    | Entradas principais                 |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Abrir posição a mercado (BUY/SELL)               | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Colocar ordem pendente (LIMIT/STOP)              | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Fechar posição completamente                     | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Fechar posição parcialmente                      | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Excluir ordem pendente                           | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Adicionar/modificar Stop Loss ou Take Profit     | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Alterar preço de ordem pendente                  | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validar ordem antes de enviar                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (em OrderCheckRequest)                    |
| Calcular margem para trade planejado             | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Calcular lucro/prejuízo para trade planejado     | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Nota: todo método recebe um objeto `request`; os valores da última coluna são **campos dentro dessa solicitação**, não argumentos soltos do método.

---

## ℹ️ Referências cruzadas e pegadinhas

* **Códigos de retorno:** Sempre verifique `returned_code == 10009` para sucesso (order_send/close), `== 0` para os métodos de validação.
* **Métodos async:** Todas as operações de trading são async - use `await`.
* **Reconexão automática:** Todos os métodos têm reconexão embutida via `execute_with_reconnect`.
* **Volume = 0:** Em `order_close`, volume=0 significa fechar a posição inteira.
* **Tickets:** `order_send` retorna `deal` (ID do negócio) e `order` (ticket da ordem); **nenhum deles é automaticamente um ticket de posição**. Para modificar ou fechar uma posição, obtenha seu `ticket` em `opened_orders().position_infos`.
* **Slippage:** Defina um slippage apropriado para ordens a mercado (por exemplo, 20 points).
* **SL/TP = 0:** Em `order_modify`, use 0 para remover o SL ou o TP.
* **Verifique antes de enviar:** Sempre use `order_check` antes de `order_send` para ordens grandes.
* **Cálculo de margem:** `order_check` inclui a margem, `order_calc_margin` apenas calcula a margem.
* **Cálculo de lucro:** `order_calc_profit` calcula o lucro/prejuízo potencial para análise de risco/retorno.
* **Freeze level:** Não é possível modificar ordens próximas demais do preço de mercado (configuração do broker).
* **Distância mínima:** O broker impõe uma distância mínima do preço atual para SL/TP.

---

## 🟢 Snippets mínimos

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enviar ordem BUY a mercado
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Negócio: #{result.deal}, Preço: {result.price}")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Fechar posição
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Fechar tudo
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Posição fechada")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modificar o Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 remove o TP; para mantê-lo, passe seu valor atual
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCESSO] SL modificado para {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Verificar a ordem antes de enviar
async def check_and_send():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Criar a solicitação de trade
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Verificar primeiro
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VÁLIDA] Margem: ${check_result.mql_trade_check_result.margin:.2f}")

            # Enviar a ordem
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCESSO] Negócio: #{send_result.deal}")
        else:
            print(f"[INVÁLIDA] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Calcular a margem
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Margem necessária: ${result.margin:,.2f}")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Fluxo de trading completo
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Calcular a margem
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margem: ${margin_result.margin:.2f}")

        # 2. Verificar a ordem
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Verificação falhou: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ordem válida, margem livre depois: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Enviar a ordem
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Envio falhou: {send_result.returned_code_description}")
            return

        print(f"[3] Ordem enviada! Negócio: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modificar para adicionar SL/TP
        await asyncio.sleep(1)  # Aguardar um instante


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP adicionados: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Mais tarde... fechar a posição
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Posição fechada")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Operações em lote
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Abrir múltiplas posições

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[ABERTA] {symbol}: #{result.deal}")

        # Aguardar...
        await asyncio.sleep(10)

        # Fechar todas as posições
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[FECHADA] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Veja também

* **Posições:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - obter posições atuais
* **Histórico:** [order_history](../3.%20Positions_Orders/order_history.md) - obter histórico de ordens
* **Conta:** [account_summary](../1.%20Account_Information/account_summary.md) - obter o estado da conta
* **Preços:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obter preços atuais
