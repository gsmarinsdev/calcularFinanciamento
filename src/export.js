import {headers, format} from './price.js'

export async function download(type,{rows,total},result) {
  const date = new Date()
  const file = 'Price-'+rows.length+'x-'+date.toISOString().slice(0,19).replaceAll(':','-')
  const rate = result.monthlyRate.toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:4})
  const {net, tax, capital} = result.display
  const info = [
    'Crédito '+net+'   |   IOF estimado '+tax+'   |   Saldo inicial '+capital,
    rows.length+' meses   |   '+rate+' ao mês   |   Valores em R$   |   '+date.toLocaleDateString('pt-BR')
  ]
  if(type==='PDF') {
    const [{jsPDF},{autoTable}] = await Promise.all([import('jspdf'),import('jspdf-autotable')])
    const doc = new jsPDF({orientation:'landscape'})
    autoTable(doc,{
      head:[headers],body:rows.map(row=>row.map(format)),foot:[total.map(format)],
      showFoot:'lastPage',margin:{top:34,bottom:16},
      styles:{halign:'right',fontSize:10,cellPadding:2},
      headStyles:{fillColor:'#154a38'},footStyles:{fillColor:'#154a38'},
      didDrawPage({pageNumber}) {
        doc.setTextColor('#154a38').setFontSize(17).text('Parcela  /  Tabela Price',14,13)
        doc.setFontSize(10).text(info.map(s=>s.replaceAll('\u00a0',' ')),14,21)
        doc.setFontSize(9).text('Simulação com vencimentos a cada 30 dias. Valores arredondados pelos acumulados.',14,202)
        doc.text('Página '+pageNumber,282,202,{align:'right'})
      }
    })
    doc.save(file+'.pdf')
    return
  }
  const {default:write} = await import('write-excel-file/browser')
  const dark = {backgroundColor:'#154A38',color:'#FFFFFF',fontWeight:'bold'}
  const data = [
    ...info.map(value=>[{value,span:8},null,null,null,null,null,null,null]),
    headers.map(value=>({value,...dark})),
    ...[...rows,total].map((row,i)=>row.map((value,j)=>({
      value,...(i===rows.length?dark:{backgroundColor:i%2?'#EFF6F2':'#FFFFFF'}),
      ...(j && typeof value==='number'?{format:j===7?'0.00%':'#,##0.00'}:{})
    })))
  ]
  await write(data,{sheet:'Tabela Price',stickyRowsCount:3,
    columns:headers.map((_,i)=>({width:i?20:10}))}).toFile(file+'.xlsx')
}
