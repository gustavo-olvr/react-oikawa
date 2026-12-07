export function baixarCsv(lote, categoria) {
  const escapar = valor => `"${String(valor).replaceAll('"', '""')}"`;
  const linhas = [
    ['Variedade', 'Tamanho', 'Quantidade'],
    ...lote.map(item => [item.variedade, item.tamanho, item.quantidade])
  ];

  const csv = linhas.map(l => l.map(escapar).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `Lote_${categoria}_${Date.now()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
