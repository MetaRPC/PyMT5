# MT5Account - Visão geral mestra

> Uma página para se **orientar rápido**: o que mora onde, como escolher a API certa e links diretos para cada **visão geral** e **especificação de método** deste conjunto de documentação.

---

## 🚦 Comece aqui - Visões gerais das seções

* **[1. Account Information - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  Saldo/patrimônio líquido/margem/alavancagem da conta, snapshot completo ou propriedades individuais.

* **[2. Symbol Information - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Cotações, propriedades de símbolo, regras de trading, gerenciamento do Market Watch.

* **[3. Positions & Orders - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Posições abertas, ordens pendentes, negócios históricos, histórico de ordens.

* **[4. Market Depth (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Cotações Level II, dados do livro de ofertas, assinatura de profundidade de mercado.

* **[5. Trading Operations - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Execução de ordens, gerenciamento de posições, cálculos de margem, validação de trade.

* **[6. Streaming Methods - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Streams em tempo real: ticks, trades, atualizações de lucro, log de transações.

---

## 🧭 Como escolher uma API

| Se você precisa de...            | Vá para...                    | Métodos típicos                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Snapshot da conta                | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Cotações e propriedades de símbolo | Symbol Information           | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Posições e ordens atuais         | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Trades históricos                | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Valores de tick para cálculo de P/L | Positions & Orders         | `tick_value_with_size()`                                                     |
| Level II / Livro de ofertas      | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Operações de trading             | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Cálculos pré-trade               | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Atualizações em tempo real       | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Padrão de uso (async/await em Python)

Todo método segue o padrão async com gRPC por baixo dos panos:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Cria a instância de MT5Account usando create() - RECOMENDADO
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Conecta ao terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Chama o método async - usando account_summary() (RECOMENDADO)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Patrimônio líquido:  ${summary.account_equity:.2f}")

    finally:
        # Sempre feche a conexão
        await account.channel.close()

asyncio.run(main())
```

---

Todo método segue o mesmo formato:

* **Async/Await:** Os métodos de requisição-resposta são `async` - chame-os com `await`. Os métodos de streaming retornam async generators e são consumidos com `async for` (não `await`)
* **Reconexão automática:** Chamadas RPC comuns usam o wrapper `execute_with_reconnect`; métodos de streaming usam `execute_stream_with_reconnect`
* **Mensagens protobuf:** Request/Response usam estruturas protobuf por baixo dos panos
* **Return codes:** Operações de trading retornam códigos de status (10009 = sucesso)
* **Métodos de streaming:** Use `async for` para consumir fluxos de dados em tempo real

**Timestamps:** Unix timestamps (segundos desde a epoch) ou objetos `datetime`.

**Métodos de streaming:** Retornam async generators - use o laço `async for` para receber atualizações.

---

# 📚 Índice completo - Todas as especificações de métodos

---

## 📄 1. Account Information

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Snapshot completo

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Todas as informações da conta de uma vez (saldo, patrimônio líquido, margem, etc.)

### Propriedades individuais

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Valor double individual (saldo, patrimônio líquido, margem, lucro, etc.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Valor integer individual (login, alavancagem, limite de ordens, etc.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Valor string individual (nome, servidor, moeda, empresa)

---

## 📊 2. Symbol Information

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Gerenciamento de símbolos

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Contagem de símbolos disponíveis
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Verifica se um símbolo existe na plataforma
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Obtém o nome do símbolo pela posição do índice
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Adiciona/remove símbolo do Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Verifica se os dados do símbolo estão sincronizados

### Propriedades de símbolo

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Propriedade double individual (BID, ASK, POINT, etc.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Propriedade integer individual (DIGITS, SPREAD, etc.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Propriedade string individual (DESCRIPTION, CURRENCY_BASE, etc.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Dados de tick atuais (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Todos os parâmetros do símbolo de uma vez (RECOMENDADO)

### Condições de trading

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Taxas de margem para símbolo e tipo de ordem
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Horários da sessão de cotações por dia da semana
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Horários da sessão de trade por dia da semana

---

## 📦 3. Positions & Orders

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Posições e ordens atuais

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Contagem de posições abertas (leve)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Detalhes completos de todas as ordens/posições abertas
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Apenas os IDs de ticket (payload mais leve)

### Dados históricos

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Ordens/negócios históricos dentro de um intervalo de tempo
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Posições fechadas históricas

### Cálculos

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Valores de tick e tamanhos de contrato para cálculo de P/L

---

## 📈 4. Market Depth (DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Cotações Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Assina a profundidade de mercado (Market Depth) de um símbolo
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Obtém os dados atuais do livro de ofertas
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Cancela a assinatura da profundidade de mercado

---

## 🛠 5. Trading Operations

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Execução e gerenciamento de ordens

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Envia ordens a mercado ou pendentes
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Modifica SL/TP ou parâmetros da ordem
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Fecha posições (total ou parcial)

### Cálculos pré-trade

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Calcula a margem necessária para o trade
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Valida a solicitação de trade antes da execução

---

## 📡 6. Streaming Methods

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Atualizações de preço em tempo real

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Stream de ticks em tempo real para símbolos

### Eventos de trading

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Mudanças de posição/ordem (aberta, fechada, modificada)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Log detalhado de transações (trilha de auditoria completa)

### Monitoramento de posições

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Atualizações periódicas de lucro/perda
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Listas periódicas de tickets (leve)

---

## 🎯 Navegação rápida por caso de uso

| Eu quero...                           | Use este método                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| Obter o snapshot completo da conta    | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Obter o saldo da conta                | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Obter o patrimônio líquido da conta   | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Obter a alavancagem da conta          | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Obter a moeda da conta                | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| Obter a contagem de posições abertas  | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Obter todas as ordens/posições abertas | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                   |
| Obter apenas os IDs de ticket         | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Obter o histórico de ordens           | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Obter o histórico de posições fechadas | [positions_history](./3.%20Positions_Orders/positions_history.md)           |
| Obter valores de tick para cálculo de P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)  |
| **MARKET DEPTH**                      |                                                                              |
| Assinar cotações Level II             | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Obter os dados do livro de ofertas    | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Cancelar a assinatura de Level II     | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| Abrir posição a mercado BUY           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Abrir posição a mercado SELL          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Enviar ordem BUY LIMIT                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Enviar ordem SELL LIMIT               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Enviar ordem BUY STOP                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Enviar ordem SELL STOP                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Modificar SL/TP de uma posição        | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Fechar uma posição                    | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Calcular a margem antes do trade      | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validar o trade antes da execução     | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| Transmitir preços ao vivo             | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Monitorar eventos de trade            | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Acompanhar mudanças de lucro          | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Monitorar mudanças de ticket          | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Log detalhado de transações           | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Conceitos-chave

### Return Codes (Operações de trading)

* **10009** = Sucesso / DONE
* **10004** = Requote
* **10006** = Solicitação rejeitada
* **10013** = Solicitação inválida
* **10014** = Volume inválido
* **10015** = Preço inválido
* **10016** = Stops inválidos
* **10018** = Mercado fechado
* **10019** = Dinheiro insuficiente
* **10031** = Sem conexão com o servidor de trade

Sempre verifique o campo `returned_code` nos resultados de operações de trading.

---

## Notas importantes

* **Verifique os return codes:** Toda operação de trading retorna um código de status (10009 = sucesso)
* **Valide os parâmetros:** Use `order_check()` antes de `order_send()`
* **Trate exceções:** Erros de rede/protocolo podem ocorrer
* **Contexto async:** Todos os métodos devem ser chamados dentro de um contexto async
* **Limpeza de streams:** Cancele os streams corretamente usando `cancellation_event`
* **Timestamps:** Nem todos os horários estão em UTC. Os campos `*_utc` (por exemplo, `time_utc`, `time_msc_utc`) estão em UTC; `time`/`time_msc` usam o fuso horário do servidor do broker, e os horários de sessão de trading são por sessão. Verifique o tipo de cada campo.
* **Limitações do broker:** Nem todos os brokers suportam todos os recursos (DOM, hedging, etc.)
* **Reconexão automática:** Todos os métodos têm lógica de reconexão embutida

---

"Negocie com segurança, mantenha o código limpo, e que seus async streams sempre fluam tranquilamente."
