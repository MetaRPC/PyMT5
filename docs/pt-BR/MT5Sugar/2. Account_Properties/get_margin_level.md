# Obter nível de margem (`get_margin_level`)

> **Método Sugar:** Retorna o percentual do nível de margem (Patrimônio líquido/Margem × 100) em uma linha.

**Informações da API:**

* **Método:** `sugar.get_margin_level()`
* **Retorna:** Nível de margem como `float` (percentual)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `margin_level` | `float` | Percentual do nível de margem |

---

## 🏛️ Fundamentos

* **O que é:** Razão entre o patrimônio líquido e a margem usada, expressa como percentual.
* **Por que você precisa:** Monitorar a saúde da conta e evitar margin calls.
* **Fórmula:** Nível de margem = (Patrimônio líquido / Margem usada) × 100

---

## ⚡ Nos bastidores

```
MT5Sugar.get_margin_level()
    ↓ chama
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ chama
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Chama o service com a constante ACCOUNT_MARGIN_LEVEL
2. **Camada Service:** Solicita a propriedade do nível de margem
3. **Camada Account:** Chamada gRPC ao terminal
4. **Resultado:** Nível de margem pré-calculado pelo MT5

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usar

**Monitoramento de risco** - Verificar a segurança da conta continuamente

**Prevenção de stop-out** - Evitar o fechamento forçado de posições

**Gestão de posições** - Decidir quando fechar ou reduzir posições

**Limites de trading** - Definir limites mínimos de nível de margem

**Sistemas automatizados** - Disparar alertas ou ações com base no nível

---

## 🔗 Exemplos de uso

### 1) Verificação básica do nível de margem

```python
margin_level = await sugar.get_margin_level()
print(f"Nível de margem: {margin_level:.2f}%")

if margin_level < 200:
    print("AVISO: Nível de margem baixo")
# Saída: Nível de margem: 450.00%
```

---

### 2) Gestão de posições baseada em risco

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRÍTICO: Stop-out iminente!")
    # Fechar posições no prejuízo
    await sugar.close_all_positions()
elif margin_level < 200:
    print("AVISO: Reduza a exposição")
    # Fechar 50% das posições
elif margin_level > 500:
    print("Seguro para operar")
```

---

### 3) Painel completo de margem

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PAINEL DE SAÚDE DA MARGEM")
print("=" * 40)
print(f"Patrimônio líquido: ${equity:>10,.2f}")
print(f"Margem usada:  ${margin:>10,.2f}")
print(f"Margem livre:  ${free_margin:>10,.2f}")
print(f"Nível de margem: {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "PERIGO"
elif margin_level < 200:
    status = "AVISO"
else:
    status = "SAUDÁVEL"

print(f"Status: {status}")
```

---

## Métodos relacionados

**Métodos de análise de margem:**

* `get_equity()` - Valor total da conta
* `get_margin()` - Margem usada
* `get_free_margin()` - Margem disponível
* `get_balance()` - Saldo da conta
* `get_account_info()` - Todos os dados da conta de uma vez

**Entendendo os níveis de margem:**
```python
# Cálculo manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Ou obtenha diretamente do MT5
margin_level = await sugar.get_margin_level()

# Ambos devem coincidir
```

---

## Armadilhas comuns

### 1) Não entender os limiares de nível de margem

```python
# ERRADO - não conhecer os limites do broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Preciso fechar posições")  # Tarde demais!

# CORRETO - aja cedo
if margin_level < 200:
    print("Reduza a exposição agora")
elif margin_level < 100:
    print("CRÍTICO: Feche as posições imediatamente")
```

### 2) Ignorar o caso de margem zero

```python
# ERRADO - divisão por zero quando não há posições
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Erro se margin = 0!

# CORRETO - use get_margin_level() ou verifique primeiro
margin_level = await sugar.get_margin_level()
# Ou manual com verificação:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Dicas profissionais

1. **Limiares do broker** - Níveis típicos de stop-out: 20-50%, margin call: 80-100%

2. **Monitore continuamente** - Em trading ao vivo, verifique a cada poucos minutos

3. **Defina alertas** - Dispare avisos em 200%, 150%, 100%

4. **Aja cedo** - Não espere o margin call - reduza posições em 200%

5. **Zero = Sem posições** - O nível de margem é 0 quando você não tem posições abertas

---

## 📚 Veja também

- [get_margin](get_margin.md) - Obtém a margem usada
- [get_free_margin](get_free_margin.md) - Obtém a margem disponível para operar
- [get_equity](get_equity.md) - Obtém o patrimônio líquido (saldo + P/L flutuante)
