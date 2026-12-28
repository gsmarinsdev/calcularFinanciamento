export const headers = ['Nº','Prestação','Amortização','Juros','Saldo devedor','Amort. acum.','Juros acum.','Quitado']
const decimal = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})
export function format(value,index) {
  if (typeof value === 'string' || !index) return String(value)
  return index === 7 ? decimal.format(value*100)+'%' : decimal.format(value)
}

export function schedule({months, installment, amounts, monthlyRate}) {
  const rows = []
  const capital = Math.round(amounts.capital * 100)
  let paid = 0, principal = 0
  // Arredondar acumulados evita carregar diferenças de centavos até a última prestação.
  for (let i=1; i<=months; i++) {
    const remaining = monthlyRate === 0 ? months-i :
      -Math.expm1(-(months-i)*Math.log1p(monthlyRate))/monthlyRate
    const nextPaid = Math.round(installment*i*100)
    const nextPrincipal = monthlyRate === 0 ? nextPaid : Math.min(capital, Math.max(principal,
      capital - Math.round(remaining*installment*100)))
    const payment = nextPaid-paid
    const amort = nextPrincipal-principal
    paid = nextPaid
    principal = nextPrincipal
    rows.push([i,payment/100,amort/100,(payment-amort)/100,(capital-principal)/100,
      principal/100,(paid-principal)/100,principal/capital])
  }
  return {rows,total:['Total',paid/100,capital/100,(paid-capital)/100,0,'','',1]}
}
