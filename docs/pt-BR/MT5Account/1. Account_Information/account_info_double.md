# Obtendo propriedades double da conta

> **Solicitação:** propriedade da conta do tipo double específica do terminal **MT5** usando um identificador de propriedade.

**Informações da API:**

* **API de baixo nível:** `MT5Account.account_info_double(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountInformation`
* **Definição proto:** `AccountInfoDouble` (definida em `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Cliente de baixo nível (gerado):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera uma propriedade da conta do tipo double específica por ID (saldo, patrimônio líquido, margem, etc.).
* **Por que você precisa.** Obtém métricas individuais da conta sem buscar todos os dados. Útil para verificações pontuais.
* **Quando usar.** Use `account_summary()` para várias propriedades. Use este método para consultas de propriedade individual.

---

## 🎯 Propósito

Use-o para consultar propriedades numéricas específicas da conta:

* Verificar o saldo da conta antes de negociar
* Monitorar o uso de margem e o nível de margem
* Verificar a disponibilidade de margem livre
* Acompanhar o lucro/perda flutuante
* Monitorar os níveis de margin call e stop out

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Assinatura do método

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Mensagem de solicitação (Request):**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Mensagem de resposta (Reply):**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                              | Descrição                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identificador de propriedade que especifica qual propriedade recuperar |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                          |

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Com deadline (recomendado)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Com cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Depois: cancel_event.set()

# 3. Sem deadline (usa o timeout padrão se configurado)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Saída

| Campo             | Tipo      | Tipo Python | Descrição                                        |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | O valor da propriedade da conta solicitada       |

**Valor de retorno:** O método retorna diretamente `float` (extraído de `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enums relacionados (do proto)

> **💡 Nota:** As tabelas mostram nomes de constantes simplificados para legibilidade.
> No código Python, você pode usar tanto a forma completa quanto a abreviada:
>
> **Formato completo:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Formato abreviado:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Ambas as formas são válidas no protobuf de Python. Recomendamos o **formato abreviado** pela simplicidade.

### `AccountInfoDoublePropertyType`

Definido em `mt5-term-api-account-information.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Saldo da conta na moeda de depósito |
| `ACCOUNT_CREDIT` | 1 | Crédito da conta na moeda de depósito |
| `ACCOUNT_PROFIT` | 2 | Lucro atual de uma conta na moeda de depósito |
| `ACCOUNT_EQUITY` | 3 | Patrimônio líquido da conta na moeda de depósito |
| `ACCOUNT_MARGIN` | 4 | Margem da conta usada na moeda de depósito |
| `ACCOUNT_MARGIN_FREE` | 5 | Margem livre de uma conta na moeda de depósito |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Nível de margem da conta em porcentagem |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Nível de margin call (em % ou moeda de depósito) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Nível de margin stop out (em % ou moeda de depósito) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Margem inicial (reservada para ordens pendentes) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Margem de manutenção (patrimônio líquido mínimo reservado) |
| `ACCOUNT_ASSETS` | 11 | Ativos atuais de uma conta |
| `ACCOUNT_LIABILITIES` | 12 | Passivos atuais de uma conta |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Valor de comissão bloqueado atual |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Acessa as constantes diretamente
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# ou use o nome completo do enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método esperará indefinidamente (ou até o timeout do servidor).
* **Tipos de propriedade:** Os níveis de margin call e stop out podem estar em porcentagem ou na moeda de depósito, dependendo das configurações da conta.
* **Thread safety:** Todos os métodos async são seguros para chamar concorrentemente a partir de várias tasks do asyncio.

---

## 🔗 Exemplos de uso

### 1) Obter o saldo da conta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Cria a instância da conta
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Conecta primeiro
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Define o deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Obtém o saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Saldo da conta: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obter o patrimônio líquido atual

```python
async def get_equity(account: MT5Account) -> float:
    """Obtém o patrimônio líquido atual da conta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Uso:
equity = await get_equity(account)
print(f"Patrimônio líquido atual: ${equity:.2f}")
```

### 3) Verificar o nível de margem antes de negociar

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Verifica se o nível de margem está acima do limite mínimo.

    Args:
        account: Instância de MT5Account
        min_level: Nível de margem mínimo exigido (%)

    Returns:
        True se o nível de margem for suficiente

    Raises:
        ValueError: Se o nível de margem estiver abaixo do mínimo
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Nível de margem: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"O nível de margem {margin_level:.2f}% está abaixo do mínimo {min_level:.2f}%"
        )

    return True

# Uso:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Seguro para negociar")
except ValueError as e:
    print(f"[ERROR] Não é possível negociar: {e}")
```

### 4) Obter a margem livre

```python
async def get_free_margin(account: MT5Account) -> float:
    """Obtém a margem livre disponível"""
    # Sem deadline - usa o timeout padrão
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Uso:
free_margin = await get_free_margin(account)
print(f"Margem livre: ${free_margin:.2f}")
```

### 5) Monitorar o lucro/perda flutuante

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitora o P/L flutuante a cada N segundos"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L flutuante: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Erro: {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_profit(account, interval=5.0)  # Atualiza a cada 5 segundos
```

### 6) Verificar várias propriedades sequencialmente

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Obtém informações abrangentes de margem"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtém a margem usada
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Obtém a margem livre
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Obtém o nível de margem
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Uso:
info = await get_margin_info(account)
print(f"Informações de margem:")
print(f"  Usada: ${info.used_margin:.2f}")
print(f"  Livre: ${info.free_margin:.2f}")
print(f"  Nível: {info.margin_level:.2f}%")

# Nota: Para melhor desempenho, use account_summary()
# para obter todas as propriedades em uma chamada
```

### 7) Com cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Obtém o saldo com suporte a cancelamento"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operação cancelada")
        raise

# Uso:
cancel_event = asyncio.Event()

# Inicia a operação
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Cancela após 1 segundo
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Cancelado pelo usuário")
```

---

## 🔧 Padrões comuns

### Verificação segura para trading

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Verifica se a conta tem margem livre suficiente para negociar.

    Args:
        account: Instância de MT5Account
        required_margin: Margem necessária para o trade

    Returns:
        True se houver margem suficiente disponível
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margem insuficiente: precisa de ${required_margin:.2f}, tem ${free_margin:.2f}")
        return False

    print(f"[OK] Margem suficiente: ${free_margin:.2f} disponível")
    return True
```

### Sistema de alerta de nível de margem

```python
async def check_margin_warning(account: MT5Account):
    """Verifica o nível de margem e alerta se estiver baixo demais"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Nível de margem {level:.2f}% - Stop out iminente!")
    elif level < 200:
        print(f"[WARNING] Nível de margem {level:.2f}% - Zona de margin call")
    elif level < 500:
        print(f"[CAUTION] Nível de margem {level:.2f}% - Monitore de perto")
    else:
        print(f"[OK] Nível de margem {level:.2f}%")
```

### Verificação de saúde da conta

```python
async def check_account_health(account: MT5Account):
    """Verificação abrangente da saúde da conta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Obtém todas as métricas críticas
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Relatório de saúde da conta:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Patrimônio líquido: ${equity:.2f}")
    print(f"  P/L flutuante: ${profit:+.2f}")
    print(f"  Nível de margem: {margin_level:.2f}%")

    # Pontuação de saúde
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Veja também

* [account_summary](./account_summary.md) - Obtém todas as propriedades da conta em uma chamada (RECOMENDADO)
* [account_info_integer](./account_info_integer.md) - Obtém propriedades integer específicas da conta
* [account_info_string](./account_info_string.md) - Obtém propriedades string específicas da conta
