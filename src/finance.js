function parseInput(value){
 const s=value.trim();
 if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))return Number(s.replaceAll('.','').replace(',','.'));
 return /^\d+([.,]\d+)?$/.test(s)?Number(s.replace(',','.')):NaN;
}
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function annuityFactor(rate, months) {
 return rate === 0 ? months : -Math.expm1(-months * Math.log1p(rate)) / rate;
}
function taxFraction(rate, months) {
 const factor = annuityFactor(rate, months);
 let fraction = 0.0038 + 365 * 0.000082;
 for (let month = 1; month <= Math.min(months, 12); month++) {
   const amortizedShare = Math.exp(-(months - month + 1) * Math.log1p(rate)) / factor;
   fraction -= amortizedShare * (365 - 30 * month) * 0.000082;
 }
 return fraction;
}
function impliedRate(principal, installment, months) {
 if (!(principal > 0 && installment > 0 && Number.isSafeInteger(months) && months > 0)) return NaN;
 const difference = installment - principal * (1 + taxFraction(0, months)) / months;
 if (difference < -0.005) return NaN;
 if (Math.abs(difference) <= 0.005) return 0;
 let lower = 0, upper = installment / principal;
 for (let step = 0; step < 100; step++) {
   const middle = (lower + upper) / 2;
   if (installment * annuityFactor(middle, months) > principal * (1 + taxFraction(middle, months))) lower = middle;
   else upper = middle;
 }
 return (lower + upper) / 2;
}
const percent = new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:4});
export function simulate(fields){
 const number = id => parseInput(fields[id]);
 const solveRate = fields.mode === 'rate';
 const inverse = fields.mode === 'inverse';
 const headline = solveRate ? 'Taxa de juros mensal' : inverse ? 'Valor financiado estimado' : 'Parcela mensal estimada';
 const n=number('term'),rate=number('rate')/100;
 const r=solveRate ? impliedRate(number('principal'),number('installment'),n) : fields.period==='a'?Math.expm1(Math.log1p(rate)/12):rate;
 const factor = annuityFactor(r,n);
 const fraction = taxFraction(r, n);
 const net = inverse ? number('installment') * factor / (1 + fraction) : number('principal');
 const tax = net * fraction;
 const balance = net + tax;
 const payment = inverse || solveRate ? number('installment') : balance / factor;
 const total = n * payment;
 const valid = Number.isFinite(r) && net > 0 && Number.isSafeInteger(n) && n > 0 && Number.isFinite(total + balance);
 const amounts = {payment: inverse ? balance : payment, net, capital: balance, interest: Math.max(0,total-balance), tax, total};
 const display = Object.fromEntries(Object.entries(amounts).map(([key,value]) =>
   [key, valid ? money.format(value) : '—']
 ));
 if (solveRate && valid) display.payment = percent.format(r);
 const annual = solveRate && valid ? percent.format(Math.expm1(12 * Math.log1p(r))) + ' ao ano (efetiva)' : '';
 const share = valid ? 100 * balance / total + '%' : '0';
 const error = valid?'':solveRate && number('installment') > 0 && number('installment') < net * (1 + taxFraction(0,n)) / n - 0.005?'A soma das parcelas é inferior ao saldo com IOF. Confira os valores para calcular uma taxa zero ou positiva.':solveRate?'Informe valor financiado, parcela e prazo válidos.':'Informe um valor positivo, uma taxa válida e um prazo inteiro em meses.';
 return { months: n, installment: payment, display, headline, annual, share, error, amounts, monthlyRate: r };
}
