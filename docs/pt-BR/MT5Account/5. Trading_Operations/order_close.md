# Fechar posição ou ordem

> **Solicitação:** Fechar uma posição a mercado ou excluir uma ordem pendente.

**Informações da API:**

* **API Python:** `MT5Account.order_close(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradingHelper`
* **Definição proto:** `OrderClose` (definido em `mt5-term-api-trading-helper.proto`)
* **Enums neste método:** 1 enum com 3 constantes (1 de saída)

### RPC

* **Serviço:** `mt5_term_api.TradingHelper`
* **Método:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Cliente de baixo nível (gerado):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Só o essencial

* **O que é.** Fecha posições a mercado ou exclui ordens pendentes.
* **Por que você precisa.** Sair de posições ou cancelar ordens pendentes.
* **Fechamento parcial.** Defina volume < volume da posição para fechar parcialmente, ou 0 para fechar tudo.

---

## 🎯 Finalidade

Use-o para:

* Fechar posições a mercado completa ou parcialmente
* Excluir ordens pendentes
* Sair rapidamente de posições perdedoras
* Realizar lucros em posições vencedoras
* Cancelar ordens pendentes não executadas


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Fecha uma ordem a mercado ou pendente de forma assíncrona.

        Returns:
            OrderCloseData: O resultado do fechamento e os códigos de retorno.
        """
```

**Mensagem de solicitação:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Solicitação de fechamento (veja os campos acima) |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

---

## ⬆️ Saída

Retorna o objeto `OrderCloseData`.

**Campos de OrderCloseData:**

| Campo                         | Tipo      | Descrição                            |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Código de retorno (10009 = sucesso)  |
| `returned_string_code`        | `string`  | Código de retorno em string          |
| `returned_code_description`   | `string`  | Descrição do código de retorno       |
| `close_mode`                  | `int32`   | Modo de fechamento usado             |

---

## 🧱 Enums relacionados (do proto)

### `MRPC_ORDER_CLOSE_MODE`

Usado em `OrderCloseData` para indicar o modo de fechamento.

| Constant Name                      | Value | Descrição                            |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Fechamento total da posição          |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Fechamento parcial da posição        |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Remoção de ordem pendente            |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Acessar os valores do enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderClose - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Código de retorno:** Sempre verifique `returned_code == 10009` para confirmar o sucesso.
* **Fechar tudo:** Defina `volume = 0` para fechar a posição inteira.
* **Fechamento parcial:** Defina `volume` com um valor específico para fechar parcialmente.
* **Slippage:** Defina um slippage apropriado para posições a mercado para permitir movimento de preço.
* **Ordens pendentes:** O slippage é ignorado ao fechar ordens pendentes.
* **Número do ticket:** Para fechar uma **posição**, use o ticket da posição (`opened_orders().position_infos`); para excluir uma **ordem pendente**, o ticket da ordem (`opened_orders().opened_orders`). Não é o `deal` de `order_send`.
  
---

## 🔗 Exemplos de uso

### 1) Fechar a posição inteira

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Fechar a posição com ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = fechar tudo
            slippage=20  # 20 points de slippage máximo
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Posição fechada!")
            print(f"  Modo: {result.close_mode}")
        else:
            print(f"[FALHOU] Código: {result.returned_code}")
            print(f"  Descrição: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Fechar todas as posições abertas

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Obter todas as posições abertas
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Fechar cada posição
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Fechar tudo
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[FECHADA] Posição #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FALHOU] Posição #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[RESUMO] Fechadas: {closed_count}, Falharam: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Fechamento parcial de posição

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Fechar metade de uma posição de 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Fechar 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Fechamento parcial executado!")
            print(f"  Volume fechado: 0.05 lots")
            print(f"  Restante: 0.05 lots")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Excluir ordem pendente

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Excluir a ordem pendente
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage não é usado para ordens pendentes
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCESSO] Ordem pendente excluída!")
        else:
            print(f"[FALHOU] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Fechar posições por símbolo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Obter todas as posições abertas
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Fechar as posições do símbolo específico
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[FECHADA] Posição {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FALHOU] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Fechadas: {len(closed)}, Falharam: {len(failed)}")

    finally:
        await account.channel.close()

# Fechar todas as posições de EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Fechar com retry e tratamento de erro

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[TENTATIVA {attempt}/{max_retries}]")
            # Antes de (re)enviar o fechamento, confirme que a posição ainda está aberta
            # (protege contra um ticket já fechado ou obsoleto).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] A posição #{ticket} não está mais aberta; nada a fechar.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Permitir slippage maior nas tentativas
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCESSO] Posição fechada na tentativa {attempt}!")
                    return True
                else:
                    print(f"[FALHOU] Código: {result.returned_code}")
                    print(f"  Descrição: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Tentando novamente em 1 segundo...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERRO] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[DESISTINDO] Não foi possível fechar a posição após {max_retries} tentativas")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Veja também

* [OrderSend](./order_send.md) - Abrir posições
* [OrderModify](./order_modify.md) - Modificar posições/ordens
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obter posições abertas
