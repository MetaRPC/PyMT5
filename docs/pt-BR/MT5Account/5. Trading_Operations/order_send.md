# Enviar ordem a mercado ou pendente

> **Solicitação:** Enviar uma ordem a mercado ou pendente ao servidor de trading.

**Informações da API:**

* **API Python:** `MT5Account.order_send(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradingHelper`
* **Definição proto:** `OrderSend` (definido em `mt5-term-api-trading-helper.proto`)
* **Enums neste método:** 2 enums com 13 constantes (2 de entrada)

### RPC

* **Serviço:** `mt5_term_api.TradingHelper`
* **Método:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Cliente de baixo nível (gerado):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Envia ordens a mercado ou pendentes ao servidor de trading do MT5.
* **Por que você precisa.** Método principal para abrir posições e colocar ordens pendentes.
* **Código de sucesso.** O código de retorno 10009 significa sucesso.

---

## 🎯 Finalidade

Use-o para:

* Abrir posições a mercado (BUY ou SELL)
* Colocar ordens pendentes (LIMIT, STOP, STOP_LIMIT)
* Definir os níveis de Stop Loss e Take Profit
* Especificar a expiração da ordem
* Adicionar comentários e magic numbers às ordens

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderSend - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Envia uma ordem a mercado ou pendente ao servidor de trading de forma assíncrona.

        Returns:
            OrderSendData: Resposta com os dados de confirmação do negócio/ordem.
        """
```

**Mensagem de solicitação:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Solicitação de ordem (veja os campos acima)   |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

---

## ⬆️ Saída

Retorna o objeto `OrderSendData`.

**Campos de OrderSendData:**

| Campo                         | Tipo      | Descrição                            |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Código de retorno (10009 = sucesso)  |
| `deal`                        | `uint32`  | Ticket do negócio (para ordens a mercado) |
| `order`                       | `uint32`  | Ticket da ordem (para ordens pendentes) |
| `volume`                      | `double`  | Volume executado                     |
| `price`                       | `double`  | Preço de execução                    |
| `bid`                         | `double`  | Preço Bid atual                      |
| `ask`                         | `double`  | Preço Ask atual                      |
| `comment`                     | `string`  | Comentário do broker                 |
| `request_id`                  | `uint32`  | ID da solicitação                    |
| `ret_code_external`           | `uint64`  | Código de retorno externo            |
| `returned_string_code`        | `string`  | Código de retorno em string          |
| `returned_code_description`   | `string`  | Descrição do código de retorno       |

---

## 🧱 Enums relacionados (do proto)

### `TMT5_ENUM_ORDER_TYPE`

Usado em `OrderSendRequest` para especificar o tipo da ordem.

| Constant Name                     | Value | Descrição                            |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Ordem buy a mercado                  |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Ordem sell a mercado                 |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Ordem pendente buy limit             |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Ordem pendente sell limit            |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Ordem pendente buy stop              |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Ordem pendente sell stop             |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Ordem pendente buy stop limit        |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Ordem pendente sell stop limit       |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Fechamento por posição oposta        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Acessar os valores do enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Usado em `OrderSendRequest` para especificar o tempo de vida da ordem.

| Constant Name                   | Value | Descrição                            |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Válida até ser cancelada             |
| `TMT5_ORDER_TIME_DAY`           | 1     | Válida até o fim do dia de trading atual |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Válida até a data especificada       |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Válida até o dia especificado        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Acessar os valores do enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Código de retorno:** Sempre verifique `returned_code == 10009` para confirmar o sucesso.
* **A mercado vs Pendente:** Use operation 0 (BUY) ou 1 (SELL) para ordens a mercado, outros códigos para ordens pendentes.
* **Slippage:** Defina um slippage apropriado para ordens a mercado para permitir movimento de preço.
* **Volume:** O volume é especificado em lots (por exemplo, 0.01 = 1 micro lot).
* **SL/TP:** Podem ser definidos durante a colocação da ordem ou modificados depois.
* **Magic number:** Use `expert_id` para identificar as ordens do seu EA.
* **Resultado (deal/order):** `order_send` retorna `deal` (ID do negócio) e `order` (ticket de ordem pendente). Para modificar ou fechar a **posição** resultante, não use `deal` como ticket de posição: obtenha o ticket em `opened_orders().position_infos`.
* **Validação:** Use `order_check` antes de enviar para validar a ordem.

---

## 🔗 Exemplos de uso

### 1) Enviar ordem BUY a mercado

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # Criar a solicitação de ordem BUY a mercado
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 para ordens a mercado
            slippage=20,  # 20 points de slippage máximo
            stop_loss=0,  # Sem SL
            take_profit=0,  # Sem TP
            comment="Market BUY",
            expert_id=12345
        )

        # Enviar a ordem
        result = await account.order_send(request)

        # Verificar o resultado
        if result.returned_code == 10009:
            print(f"[SUCESSO] Ordem executada!")
            print(f"  Negócio: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Preço: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FALHOU] Código: {result.returned_code}")
            print(f"  Descrição: {result.returned_code_description}")
            print(f"  Comentário: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Enviar ordem a mercado com SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Obter o preço atual primeiro
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calcular os níveis de SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips abaixo
        tp_price = current_ask + (50 * pip_size)  # 50 pips acima

        # Criar a ordem BUY com SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Ordem com SL/TP executada!")
            print(f"  Entrada: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Colocar ordem pendente BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Obter o preço atual
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Colocar BUY LIMIT 20 pips abaixo do preço atual
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Criar a ordem BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Não usado para ordens pendentes
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Ordem BUY LIMIT colocada!")
            print(f"  Ordem: #{result.order}")
            print(f"  Preço: {limit_price:.5f}")
            print(f"  Atual: {current_bid:.5f}")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Colocar ordem BUY STOP com expiração

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Obter o preço atual
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Colocar BUY STOP 20 pips acima do preço atual
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Definir a expiração para 1 hora a partir de agora
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Criar a ordem BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Ordem BUY STOP colocada!")
            print(f"  Ordem: #{result.order}")
            print(f"  Preço: {stop_price:.5f}")
            print(f"  Expira: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Múltiplas ordens com tratamento de erro

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Negócio #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FALHA] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERRO] {symbol}: {e}")

        print(f"\n[RESUMO] Bem-sucedidas: {successful}, Falharam: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ordem com lógica de retry

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # segundos

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[TENTATIVA {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCESSO] Ordem executada na tentativa {attempt}!")
                print(f"  Negócio: #{result.deal}")
                print(f"  Preço: {result.price}")
                break
            else:
                print(f"[FALHOU] Código: {result.returned_code}")
                print(f"  Descrição: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Tentando novamente em {retry_delay} segundos...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Máximo de tentativas atingido. Desistindo.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Veja também

* [OrderCheck](./order_check.md) - Validar a ordem antes de enviar
* [OrderModify](./order_modify.md) - Modificar ordens existentes
* [OrderClose](./order_close.md) - Fechar posições
* [OrderCalcMargin](./order_calc_margin.md) - Calcular a margem necessária
* [OrderCalcProfit](./order_calc_profit.md) - Calcular o lucro/prejuízo potencial
