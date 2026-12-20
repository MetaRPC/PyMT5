# Calcular a margem necessária

> **Solicitação:** Calcular a margem necessária para uma operação de trade planejada.

**Informações da API:**

* **API Python:** `MT5Account.order_calc_margin(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradeFunctions`
* **Definição proto:** `OrderCalcMargin` (definido em `mt5-term-api-trade-functions.proto`)
* **Enums neste método:** 1 enum com 9 constantes (1 de entrada)

### RPC

* **Serviço:** `mt5_term_api.TradeFunctions`
* **Método:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Cliente de baixo nível (gerado):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Calcula a margem necessária para um trade sem executá-lo.
* **Por que você precisa.** Planejar o dimensionamento de posições e a gestão de risco.
* **Moeda da conta.** Retorna a margem na moeda da sua conta (USD, EUR, etc.).

---

## 🎯 Finalidade

Use-o para:

* Calcular os requisitos de margem antes de operar
* Determinar o tamanho máximo de posição para a margem disponível
* Planejar múltiplas posições
* Cálculos de gestão de risco
* Análise de margem de portfólio
* Comparar requisitos de margem entre símbolos

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderCalcMargin - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Calcula a margem necessária para uma operação de trade planejada.

        Returns:
            OrderCalcMarginData: A margem necessária na moeda da conta.
        """
```

**Mensagem de solicitação:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Solicitação de cálculo de margem              |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

**Campos de OrderCalcMarginRequest:**

| Campo        | Tipo                    | Descrição                            |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Nome do símbolo (por exemplo, "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Tipo da ordem (enum)                 |
| `volume`     | `double`                | Volume do trade em lots              |
| `open_price` | `double`                | Preço de abertura da ordem           |

---

## ⬆️ Saída

Retorna o objeto `OrderCalcMarginData` com o cálculo de margem.

**Campos de OrderCalcMarginData:**

| Campo    | Tipo     | Descrição                            |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Margem necessária na moeda da conta  |

---

## 🧱 Enums relacionados (do proto)

### `ENUM_ORDER_TYPE_TF`

Usado em `OrderCalcMarginRequest` para especificar o tipo da ordem no cálculo de margem.

| Constant Name                 | Value | Descrição                            |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Ordem buy a mercado                  |
| `ORDER_TYPE_TF_SELL`          | 1     | Ordem sell a mercado                 |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Ordem pendente buy limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Ordem pendente sell limit            |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Ordem pendente buy stop              |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Ordem pendente sell stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Ordem pendente buy stop limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Ordem pendente sell stop limit       |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Fechamento por posição oposta        |

**Uso:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Sem execução:** Este método apenas calcula a margem, NÃO executa ordens.
* **Mesma solicitação:** Usa a mesma estrutura de solicitação que `order_send`.
* **Impacto da alavancagem:** O resultado depende da alavancagem do símbolo e das configurações da conta.
* **Cálculo em tempo real:** Usa os preços de mercado atuais para o cálculo.
* **Diferente de order_check:** Este retorna apenas a margem, `order_check` valida a ordem completa.

---

## 🔗 Exemplos de uso

### 1) Calcular a margem para um único trade

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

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
        # Calcular a margem para 0.10 lots de EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCESSO] Cálculo de margem:")
        print(f"  Símbolo: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Margem necessária: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Comparar a margem entre símbolos

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Requisitos de margem para {volume} lots:\n")
        print(f"{'Símbolo':<10} {'Margem':<15}")
        print("-" * 30)

        for symbol in symbols:
            # A margem depende do preço real e da especificação do símbolo:
            # use a cotação atual, não um preço fixo.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Calcular o tamanho máximo de posição

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calcula o tamanho máximo de posição usando X% da margem livre"""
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
        # Obter a margem disponível
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Calculando a posição máxima para {symbol}:")
        print(f"  Margem livre: ${summary.account_margin_free:,.2f}")
        print(f"  Usando {margin_percent}% = ${available_margin:,.2f}\n")

        # A margem depende do preço real do símbolo; use a cotação atual.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Busca binária pelo volume máximo
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULTADO] Tamanho máximo de posição: {best_volume:.2f} lots")

        # Verificar o cálculo final
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Margem necessária: ${final_result.margin:,.2f}")
        print(f"  Uso de margem: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Cálculo de margem de portfólio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Portfólio planejado
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Obter o estado atual da conta
        summary = await account.account_summary()

        print(f"Análise de Margem de Portfólio\n")
        print(f"Estado atual:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Margem livre: ${summary.account_margin_free:,.2f}\n")

        print(f"Trades planejados:")
        print(f"{'Símbolo':<10} {'Volume':<10} {'Margem':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Verificar se o portfólio cabe
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] O portfólio cabe!")
            print(f"  Uso de margem: {usage_percent:.1f}%")
            print(f"  Margem livre restante: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[AVISO] Margem insuficiente!")
            print(f"  Necessária: ${total_margin:,.2f}")
            print(f"  Disponível: ${summary.account_margin_free:,.2f}")
            print(f"  Déficit: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Dimensionamento de posição por uso de margem

> **Nota:** a margem necessária **não** é a perda máxima do trade. Este exemplo limita o **uso de margem** como percentual do saldo; para dimensionar pelo risco real (perda potencial até o Stop Loss), use `order_calc_profit` com o preço do seu SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimensiona a posição limitando o uso de margem a X% do saldo"""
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
        # Obter o saldo da conta
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # A margem depende do preço real do símbolo; use a cotação atual.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Dimensionamento de posição por uso de margem para {symbol}:")
        print(f"  Saldo da conta: ${summary.account_balance:,.2f}")
        print(f"  Uso máximo de margem: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Testar diferentes volumes
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margem':<15} {'% do Saldo':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[ACIMA]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Classe auxiliar calculadora de margem

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Armazenar os cálculos em cache

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Obtém a margem com cache"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # A margem depende do preço real do símbolo; use a cotação atual.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Calcula a alavancagem efetiva do símbolo.

        contract_size é o tamanho de contrato do símbolo (100000 apenas para
        pares de FX padrão); para outros instrumentos passe o tamanho de
        contrato real do símbolo.
        """
        # Preço atual (symbol_info_tick retorna o tick diretamente)
        tick = await self.account.symbol_info_tick(symbol)

        # Calcular a margem para o volume informado
        margin = await self.get_margin(symbol, volume)

        # Valor do contrato = preço * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # Calcular a margem
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margem para 0.10 lots de EURUSD: ${margin:,.2f}")

        # Calcular a alavancagem
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Alavancagem efetiva: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Veja também

* [OrderCheck](./order_check.md) - Validação completa da ordem (inclui margem)
* [OrderCalcProfit](./order_calc_profit.md) - Calcular o lucro/prejuízo potencial
* [OrderSend](./order_send.md) - Executar ordens
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obter informações de margem da conta
