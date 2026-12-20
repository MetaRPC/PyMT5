# Obter o Número Total de Posições Abertas

> **Solicitação:** contagem total de posições atualmente abertas na conta de trading.

**Informações da API:**

* **API de baixo nível:** `MT5Account.positions_total(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradeFunctions`
* **Definição proto:** `PositionsTotal` (definida em `mt5-term-api-trade-functions.proto`)
* **Enums neste método:** 0 enums (apenas contagem simples)

### RPC

* **Serviço:** `mt5_term_api.TradeFunctions`
* **Método:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Cliente de baixo nível (gerado):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém a contagem total de posições abertas sem buscar dados detalhados das posições.
* **Por que você precisa.** Verificação rápida das posições abertas. Útil para gestão de risco e lógica de trading.
* **Quando usar.** Use isto quando você precisar apenas da contagem. Use `opened_orders()` para obter os detalhes completos das posições.

---

## 🎯 Propósito

Use-o para obter uma contagem simples das posições abertas:

* Verificar se há alguma posição aberta
* Monitorar a contagem de posições antes de enviar novos trades
* Implementar limites de posições (máximo de posições simultâneas)
* Verificação rápida de status sem carregar os dados completos das posições
* Eficiente - transferência mínima de dados

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Assinatura do método

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Mensagem de solicitação:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Mensagem de resposta:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                 |

**Sem parâmetros adicionais** - este método retorna apenas a contagem total.

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Com deadline (recomendado)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Com cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Sem deadline (usa o timeout padrão se configurado)
result = await account.positions_total()
```

---

## ⬆️ Saída - `PositionsTotalData`

| Campo             | Tipo    | Tipo Python | Descrição                                        |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Número total de posições atualmente abertas      |

**Valor de retorno:** O método retorna o objeto `PositionsTotalData` com o campo `total_positions` acessível como atributo.

**Acessar a contagem:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Posições abertas: {count}")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Leve:** Este método retorna apenas uma contagem - use `opened_orders()` para obter os detalhes completos das posições.
* **Conexão obrigatória:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` antes de usar este método.
* **Contagem em tempo real:** A contagem reflete o estado atual no momento da chamada.
* **Segurança de threads:** Todos os métodos async são seguros para chamar concorrentemente a partir de múltiplas tasks asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido. Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter o total de posições abertas

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Cria a instância da conta
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Conecte primeiro
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Define o deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Obtém o total de posições
        data = await account.positions_total(deadline=deadline)

        print(f"Total de posições abertas: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verificar se há alguma posição aberta

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Verifica se há alguma posição aberta.

    Returns:
        True se houver posições abertas
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} posição(ões) aberta(s)")
    else:
        print("[OK] Nenhuma posição aberta")

    return has_positions

# Uso:
if await has_open_positions(account):
    print("A conta tem posições ativas")
else:
    print("A conta está zerada")
```

### 3) Verificador de limite de posições

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Verifica se a contagem atual de posições está abaixo do limite.

    Args:
        account: instância de MT5Account
        max_positions: máximo de posições abertas permitido

    Returns:
        True se puder abrir mais posições
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Limite de posições atingido: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Pode abrir mais {remaining} posição(ões)")
    return True

# Uso:
if await check_position_limit(account, max_positions=5):
    # Enviar nova ordem
    pass
else:
    print("Não é possível abrir nova posição - limite atingido")
```

### 4) Monitorar a contagem de posições

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Monitora a contagem de posições a cada N segundos.

    Args:
        account: instância de MT5Account
        interval: intervalo de atualização em segundos
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Posição aberta: {count} no total")
                else:
                    print(f"[-] Posição fechada: {count} no total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posições: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_positions(account, interval=5.0)  # Atualiza a cada 5 segundos
```

### 5) Validação pré-trade

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Valida se a conta pode aceitar novas posições.

    Args:
        account: instância de MT5Account
        max_positions: máximo de posições simultâneas permitido

    Returns:
        True se o trading for permitido
    """
    # Obtém a contagem de posições
    data = await account.positions_total()
    count = data.total_positions

    # Verifica o limite de posições
    if count >= max_positions:
        print(f"[ERROR] Limite de posições excedido: {count}/{max_positions}")
        return False

    print(f"[OK] Posições atuais: {count}/{max_positions}")
    return True

# Uso:
if await validate_can_trade(account, max_positions=10):
    # Enviar ordem
    pass
else:
    print("Trading bloqueado - posições demais")
```

### 6) Aguardar o fechamento das posições

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Aguarda até que todas as posições estejam fechadas.

    Args:
        account: instância de MT5Account
        timeout_seconds: tempo máximo de espera
        check_interval: com que frequência verificar

    Raises:
        TimeoutError: se as posições não fecharem dentro do timeout
    """
    import time
    start_time = time.time()

    print("Aguardando o fechamento de todas as posições...")

    while True:
        # Verifica o timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} posição(ões) ainda aberta(s) após {timeout_seconds}s"
            )

        # Obtém a contagem de posições
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Todas as posições fechadas")
            return

        print(f"[INFO] Aguardando... {count} posição(ões) ainda aberta(s)")
        await asyncio.sleep(check_interval)

# Uso:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Sistema de alerta por contagem de posições

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alerta quando a contagem de posições atinge os limiares.

    Args:
        account: instância de MT5Account
        warning_threshold: avisa nesta contagem
        critical_threshold: crítico nesta contagem
        interval: intervalo de verificação em segundos
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posições - no limite!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posições - aproximando-se do limite")
            else:
                print(f"[OK] {count} posições")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Uso:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Comparar a contagem de posições com uma meta

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Compara as posições atuais com a meta.

    Args:
        account: instância de MT5Account
        target_positions: número-alvo de posições

    Returns:
        Dicionário com os dados da comparação
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exatamente na meta: {current} posições")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} acima da meta ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} abaixo da meta ({current}/{target_positions})")

    return result

# Uso:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Padrões comuns

### Verificação rápida de posições

```python
async def is_flat(account: MT5Account) -> bool:
    """Verifica se a conta não tem posições abertas"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Guarda de limite de posições

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Verifica se é possível abrir outra posição"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Verificação de risco antes de operar

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Verificação de risco abrangente antes de operar"""
    data = await account.positions_total()

    # No máximo 10 posições simultâneas
    if data.total_positions >= 10:
        print("[ERROR] Posições abertas demais")
        return False

    print(f"[OK] Verificação de risco aprovada ({data.total_positions} posições)")
    return True
```

---

## 📚 Veja também

* [opened_orders](./opened_orders.md) - Obtém os detalhes completos de todas as ordens e posições abertas
* [opened_orders_tickets](./opened_orders_tickets.md) - Obtém apenas os ticket IDs (mais leve que opened_orders)
* [positions_history](./positions_history.md) - Obtém as posições fechadas históricas
