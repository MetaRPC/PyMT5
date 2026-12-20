# Verificar a validade da ordem

> **Solicitação:** Validar se uma solicitação de trade pode ser executada nas condições de mercado atuais.

**Informações da API:**

* **API Python:** `MT5Account.order_check(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradeFunctions`
* **Definição proto:** `OrderCheck` (definido em `mt5-term-api-trade-functions.proto`)
* **Enums neste método:** 4 enums com 23 constantes (4 de entrada)

### RPC

* **Serviço:** `mt5_term_api.TradeFunctions`
* **Método:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Cliente de baixo nível (gerado):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Valida solicitações de trade antes da execução.
* **Por que você precisa.** Verificar se a conta tem margem suficiente e validar os parâmetros da ordem.
* **Use antes de enviar.** Sempre verifique as ordens antes de enviar para evitar rejeições.

---

## 🎯 Finalidade

Use-o para:

* Verificar se há margem suficiente antes de abrir posições
* Validar os parâmetros da ordem (preço, volume, SL/TP)
* Verificar as restrições do broker
* Calcular os requisitos de margem
* Estimar as variações de saldo/patrimônio líquido
* Prevenir ordens rejeitadas


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Verifica se uma solicitação de trade pode ser executada com sucesso.

        Returns:
            OrderCheckData: Resultado da verificação da solicitação de trade.
        """
```

**Mensagem de solicitação:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Solicitação de trade a validar                |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

---

## ⬆️ Saída

Retorna o objeto `OrderCheckData` com os resultados da validação.

**Campos de OrderCheckData:**

| Campo                    | Tipo                          | Descrição                            |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Estrutura do resultado da validação  |

**Campos de MrpcMqlTradeCheckResult:**

| Campo                | Tipo      | Descrição                            |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Código de retorno (0 = sucesso)      |
| `balance_after_deal` | `double`  | Saldo após a execução da ordem       |
| `equity_after_deal`  | `double`  | Patrimônio líquido após a execução da ordem |
| `profit`             | `double`  | Lucro/prejuízo estimado              |
| `margin`             | `double`  | Margem necessária                    |
| `free_margin`        | `double`  | Margem livre após a ordem            |
| `margin_level`       | `double`  | Percentual do nível de margem        |
| `comment`            | `string`  | Comentário ou descrição do erro      |

---

## 🧱 Enums relacionados (do proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Usado em `MrpcMqlTradeRequest` para especificar o tipo de operação de trade.

| Constant Name           | Value | Descrição                            |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Colocar ordem a mercado              |
| `TRADE_ACTION_PENDING`  | 1     | Colocar ordem pendente               |
| `TRADE_ACTION_SLTP`     | 2     | Modificar SL/TP                      |
| `TRADE_ACTION_MODIFY`   | 3     | Modificar ordem                      |
| `TRADE_ACTION_REMOVE`   | 4     | Remover ordem                        |
| `TRADE_ACTION_CLOSE_BY` | 5     | Fechamento por posição oposta        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Usado em `MrpcMqlTradeRequest` para especificar o tipo da ordem.

| Constant Name                  | Value | Descrição                            |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Ordem buy a mercado                  |
| `ORDER_TYPE_TF_SELL`           | 1     | Ordem sell a mercado                 |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Ordem pendente buy limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Ordem pendente sell limit            |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Ordem pendente buy stop              |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Ordem pendente sell stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Ordem pendente buy stop limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Ordem pendente sell stop limit       |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Fechamento por posição oposta        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Usado em `MrpcMqlTradeRequest` para especificar o modo de filling da ordem.

| Constant Name           | Value | Descrição                            |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Executar o volume disponível, deixar o restante no sistema                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Usado em `MrpcMqlTradeRequest` para especificar o tempo de vida da ordem.

| Constant Name              | Value | Descrição                            |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Válida até ser cancelada             |
| `ORDER_TIME_DAY`           | 1     | Válida até o fim do dia de trading atual |
| `ORDER_TIME_SPECIFIED`     | 2     | Válida até a data e hora especificadas             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Válida até o dia especificado        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderCheck - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Sem execução:** Este método NÃO executa a ordem, apenas a valida.
* **Estrutura aninhada:** A solicitação usa `OrderCheckRequest`, que contém `MrpcMqlTradeRequest`.
* **Verificação de margem:** Retorna a margem necessária e a margem livre após a ordem.
* **Código de retorno:** Verifique o campo `returned_code` (0 = sucesso).
* **Boa prática:** Sempre verifique antes de enviar, especialmente para volumes grandes.
* **Não é garantia de execução:** uma verificação bem-sucedida não garante o fill; as condições de mercado (preço, spread, margem) podem mudar antes de `order_send`.

---

## 🔗 Exemplos de uso

### 1) Validação básica de ordem

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Criar a solicitação de verificação de ordem
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Verificar a validade da ordem
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = válida
            print(f"[VÁLIDA] A ordem pode ser executada!")
            print(f"  Margem necessária: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Margem livre depois: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo depois: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVÁLIDA] A ordem não pode ser executada!")
            print(f"  Código: {result.mql_trade_check_result.returned_code}")
            print(f"  Comentário: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Padrão de verificar e enviar

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # Criar a solicitação de verificação de ordem
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Primeiro, verificar a ordem
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VERIFICAÇÃO APROVADA] A ordem é válida")
            print(f"  Margem: ${check_result.mql_trade_check_result.margin:.2f}")

            # Agora enviar a ordem como ordem a mercado.
            # OrderSendRequest é plano (sem mql_trade_request) e fica em trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCESSO] Ordem executada!")
                print(f"  Negócio: #{send_result.deal}")
                print(f"  Preço: {send_result.price}")
            else:
                print(f"[FALHOU] {send_result.returned_code_description}")
        else:
            print(f"[VERIFICAÇÃO FALHOU] Não é possível enviar a ordem")
            print(f"  Motivo: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Verificar múltiplos volumes

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Verificando volumes para BUY de EURUSD:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margem: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Livre: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FALHA] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Encontrar o volume máximo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Busca binária pelo volume máximo
        current = 0.01

        while current <= 10.0:  # Verificar no máximo até 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULTADO] Volume máximo: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calculadora de uso de margem

> **Nota:** a margem necessária não é a perda máxima do trade. Isto mede o **uso de margem**, não o risco; para o risco real (perda até o SL), use `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Obter o saldo atual
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Verificar a ordem
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[USO DE MARGEM]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Saldo atual: ${current_balance:,.2f}")
            print(f"  Margem necessária: ${margin_required:,.2f}")
            print(f"  Uso de margem: {margin_use_percent:.2f}% do saldo")
            print(f"  Margem livre depois: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERRO] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Validar a ordem antes do trading automatizado

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validar a ordem antes da execução"""

        # Verificar a ordem
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Verificar o limite de margem livre (por exemplo, 30% no mínimo)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Executar a ordem. OrderSendRequest é plano (sem mql_trade_request) e fica
        # em trading_helper; mapeie os campos validados (os tipos de ordem TF e TMT5
        # compartilham os mesmos valores numéricos, então order_type -> operation é seguro).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Criar a solicitação de trade
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCESSO] Negócio: #{result['deal']}, Preço: {result['price']}")
        else:
            print(f"[FALHOU] Etapa: {result['stage']}, Erro: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Veja também

* [OrderSend](./order_send.md) - Enviar ordens após a validação
* [OrderCalcMargin](./order_calc_margin.md) - Calcular apenas a margem
* [OrderCalcProfit](./order_calc_profit.md) - Calcular o lucro/prejuízo potencial
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obter o saldo/margem da conta
