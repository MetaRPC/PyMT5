# Obtendo propriedades string da conta

> **Solicitação:** propriedade da conta do tipo string específica do terminal **MT5** usando um identificador de propriedade.

**Informações da API:**

* **API de baixo nível:** `MT5Account.account_info_string(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountInformation`
* **Definição proto:** `AccountInfoString` (definida em `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Cliente de baixo nível (gerado):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera uma propriedade da conta do tipo string específica por ID (nome, servidor, moeda, empresa).
* **Por que você precisa.** Obtém propriedades de texto individuais da conta sem buscar todos os dados. Útil para logging e configuração.
* **Quando usar.** Use `account_summary()` para várias propriedades. Use este método para consultas de propriedade individual.

---

## 🎯 Propósito

Use-o para consultar propriedades string específicas da conta:

* Obter o nome do titular da conta
* Obter o nome do servidor de trade
* Obter a moeda da conta (USD, EUR, etc.)
* Obter o nome do broker/empresa
* Verificar a conexão com o servidor
* Registrar os detalhes da conta

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Assinatura do método

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Mensagem de solicitação (Request):**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Mensagem de resposta (Reply):**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                              | Descrição                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identificador de propriedade que especifica qual propriedade recuperar |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                          |

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Com deadline (recomendado)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Com cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Sem deadline (usa o timeout padrão se configurado)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Saída

| Campo             | Tipo     | Tipo Python | Descrição                                        |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | O valor da propriedade da conta solicitada       |

**Valor de retorno:** O método retorna diretamente `str` (extraído de `AccountInfoStringData.requested_value`).

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, você deve usar o caminho completo da classe do enum para type safety e clareza:
>
> **Recomendado:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Também válido:** `account_info_pb2.ACCOUNT_CURRENCY` (acesso direto)
>
> Recomendamos o **formato completo** para melhor suporte da IDE e para evitar confusão entre diferentes tipos de propriedade.

### `AccountInfoStringPropertyType`

Definido em `mt5-term-api-account-information.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nome do cliente |
| `ACCOUNT_SERVER` | 1 | Nome do servidor de trade |
| `ACCOUNT_CURRENCY` | 2 | Moeda da conta (USD, EUR, etc.) |
| `ACCOUNT_COMPANY` | 3 | Nome da empresa que atende a conta |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Recomendado: use o caminho completo da classe do enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Também válido: acesso direto (mas menos claro)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Notas e dicas

* **Prefira account_summary:** Para várias propriedades, use `account_summary()` em vez disso para evitar vários round-trips.
* **Conexão necessária:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` antes de usar este método.
* **Formato da moeda:** A moeda é retornada como um código de 3 letras (USD, EUR, GBP, etc.).

---

## 🔗 Exemplos de uso

### 1) Obter a moeda da conta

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

        # Obtém a moeda
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Moeda da conta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obter o nome do titular da conta

```python
async def get_account_name(account: MT5Account) -> str:
    """Obtém o nome do titular da conta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Uso:
name = await get_account_name(account)
print(f"Nome da conta: {name}")
```

### 3) Obter o nome do servidor de trade

```python
async def get_server_name(account: MT5Account) -> str:
    """Obtém o nome do servidor de trade"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Uso:
server = await get_server_name(account)
print(f"Servidor de trade: {server}")
```

### 4) Obter o nome da empresa do broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Obtém o nome do broker/empresa"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Uso:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Registrar os detalhes da conta

```python
async def log_account_details(account: MT5Account):
    """Registra todas as propriedades string da conta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtém todas as propriedades string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Registra os detalhes
    print(f"=" * 50)
    print(f"Detalhes da conta:")
    print(f"  Titular: {name}")
    print(f"  Servidor: {server}")
    print(f"  Moeda: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Uso:
await log_account_details(account)
```

### 6) Verificar a conexão com o servidor

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifica se estamos conectados ao servidor esperado.

    Args:
        account: Instância de MT5Account
        expected_server: Nome do servidor esperado

    Returns:
        True se estiver conectado ao servidor correto
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Conectado a {server}, esperado {expected_server}")
        return False

    print(f"[OK] Confirmado: Conectado a {server}")
    return True

# Uso:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Servidor errado!")
```

### 7) Formatação baseada na moeda

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formata o saldo com o símbolo da moeda da conta.

    Args:
        account: Instância de MT5Account
        balance: Valor do saldo

    Returns:
        String de saldo formatada
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Mapeia os códigos de moeda para símbolos
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formata com base na moeda
    if currency == "JPY":
        # JPY não usa casas decimais
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Uso:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Saída: Saldo: $10000.50
```

### 8) Gerar o cabeçalho da sessão

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Obtém informações abrangentes da sessão para logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtém todas as propriedades string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Uso:
session = await get_session_info(account)
print(f"Sessão iniciada: {session.timestamp}")
print(f"Conta: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Moeda: {session.currency}")
```

---

## Padrões comuns

### Identificação da conta

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Gera um identificador único de conta para logging.

    Returns:
        String identificadora: "nome@servidor (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Uso:
account_id = await get_account_identifier(account)
print(f"Negociando como: {account_id}")
# Saída: Negociando como: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validador de moeda

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Valida se a moeda da conta está na lista permitida.

    Args:
        account: Instância de MT5Account
        allowed_currencies: Lista de códigos de moeda permitidos (ex.: ["USD", "EUR"])

    Returns:
        True se a moeda for permitida
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Moeda {currency} não permitida. Permitidas: {allowed_currencies}")
        return False

    print(f"[OK] Moeda {currency} é válida")
    return True

# Uso:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Moeda da conta não suportada")
```

### Verificador de ambiente do servidor

```python
async def get_environment(account: MT5Account) -> str:
    """
    Determina o ambiente (produção/demo) com base no nome do servidor.

    Returns:
        "PRODUCTION", "DEMO" ou "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Uso:
env = await get_environment(account)
print(f"Ambiente: {env}")

if env == "PRODUCTION":
    print("[WARNING] Negociando no servidor de PRODUÇÃO!")
```

---

## 📚 Veja também

* [account_summary](./account_summary.md) - Obtém todas as propriedades da conta em uma chamada (RECOMENDADO)
* [account_info_double](./account_info_double.md) - Obtém propriedades double específicas da conta
* [account_info_integer](./account_info_integer.md) - Obtém propriedades integer específicas da conta
