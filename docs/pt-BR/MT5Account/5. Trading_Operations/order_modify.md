# Modificar ordem ou posição

> **Solicitação:** Modificar o Stop Loss, o Take Profit, o preço ou a expiração de uma ordem/posição.

**Informações da API:**

* **API Python:** `MT5Account.order_modify(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradingHelper`
* **Definição proto:** `OrderModify` (definido em `mt5-term-api-trading-helper.proto`)
* **Enums neste método:** 1 enum com 4 constantes (1 de entrada)

### RPC

* **Serviço:** `mt5_term_api.TradingHelper`
* **Método:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Cliente de baixo nível (gerado):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Só o essencial

* **O que é.** Modifica o SL/TP, o preço ou a expiração de ordens/posições existentes.
* **Por que você precisa.** Ajustar os níveis de gestão de risco ou os parâmetros de ordens pendentes.
* **Defina como zero.** Use 0 para remover o SL ou o TP.

---

## 🎯 Finalidade

Use-o para:

* Adicionar ou modificar níveis de Stop Loss
* Adicionar ou modificar níveis de Take Profit
* Alterar os preços de ordens pendentes
* Atualizar os horários de expiração de ordens
* Ajustar trailing stops
* Remover o SL/TP (defina como 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifica uma ordem ou posição existente de forma assíncrona.

        Returns:
            OrderModifyData: Resposta contendo as informações atualizadas da ordem/negócio.
        """
```

**Mensagem de solicitação:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Solicitação de modificação (veja os campos acima) |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

---

## ⬆️ Saída

Retorna o objeto `OrderModifyData`.

**Campos de OrderModifyData:**

| Campo                         | Tipo      | Descrição                            |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Código de retorno (10009 = sucesso)  |
| `returned_string_code`        | `string`  | Código de retorno em string          |
| `returned_code_description`   | `string`  | Descrição do código de retorno       |
| `deal`                        | `uint64`  | Ticket do negócio (se executado)     |
| `order`                       | `uint64`  | Ticket da ordem                      |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Preço de execução                    |
| `bid`                         | `double`  | Preço bid atual                      |
| `ask`                         | `double`  | Preço ask atual                      |
| `comment`                     | `string`  | Comentário do broker                 |
| `request_id`                  | `uint64`  | ID da solicitação                    |
| `ret_code_external`           | `uint32`  | Código de retorno externo            |

---

## 🧱 Enums relacionados (do proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Usado em `OrderModifyRequest` para especificar o tipo de tempo de expiração.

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


## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderModify - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Zero para remover:** Defina `stop_loss=0` ou `take_profit=0` para removê-los.
* **Manter um nível:** Como 0 remove o nível, para alterar um e manter o outro, reenvie o valor atual daquele que você quer manter (leia-o em `opened_orders().position_infos`).
* **Tickets:** Para uma posição, use o ticket da posição; para uma ordem pendente, o ticket da ordem. O `deal` de `order_send` não é, por si só, um ticket de posição.
* **Ordens pendentes:** É possível modificar o preço e a expiração de ordens pendentes.
* **Posições a mercado:** É possível modificar apenas o SL/TP de posições a mercado.
* **Distância mínima:** O broker impõe uma distância mínima do preço atual para SL/TP.
* **Freeze level:** Não é possível modificar ordens próximas demais do preço de mercado (configuração do broker).

---

## 🔗 Exemplos de uso

### 1) Adicionar Stop Loss à posição

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Definir o SL 50 pips abaixo do preço atual
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modificar a posição para adicionar o SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 remove o TP (para mantê-lo, passe seu valor atual)
            price=0         # Não usado para posições a mercado
        )

        result = await account.order_modify(request)
        print(f"[SUCESSO] Stop Loss adicionado em {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modificar SL e TP juntos

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL de 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP de 60 pips (R:R de 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCESSO] SL/TP modificados!")
        print(f"  Novo SL: {new_sl:.5f}")
        print(f"  Novo TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Remover o Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Definir o SL como 0 para removê-lo
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remover o SL
            take_profit=0,   # 0 remove o TP (para mantê-lo, passe seu valor atual)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCESSO] Stop Loss removido!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modificar o preço de ordem pendente

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Novo preço de BUY LIMIT (15 pips abaixo do atual)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket da ordem pendente
            stop_loss=0,
            take_profit=0,
            price=new_price  # Novo preço de entrada
        )

        result = await account.order_modify(request)
        print(f"[SUCESSO] Preço da ordem pendente atualizado para {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementação de trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Obter o preço atual
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calcular o novo SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Atualizar apenas se o novo SL for maior (para BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL atualizado para {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Verificar a cada segundo

    except KeyboardInterrupt:
        print("\nTrailing stop interrompido")

    finally:
        await account.channel.close()

# Trailing stop 30 pips atrás do preço
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop loss no ponto de equilíbrio (break-even)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Obter os detalhes da posição
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERRO] Posição #{ticket} não encontrada")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # O lucro em pips depende da direção da posição
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Mover o SL para o ponto de equilíbrio
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Definir o SL no preço de entrada
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAK-EVEN] SL movido para o preço de entrada {entry_price:.5f}")
            print(f"  Lucro atual: {profit_pips:.1f} pips")
        else:
            print(f"[AGUARDANDO] Lucro de {profit_pips:.1f} pips < gatilho de {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Mover para o ponto de equilíbrio quando o lucro atingir 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Veja também

* [OrderSend](./order_send.md) - Abrir posições
* [OrderClose](./order_close.md) - Fechar posições
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obter os detalhes da posição
