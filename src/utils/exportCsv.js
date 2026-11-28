// CSV Export Utility for Research & Auditing

export function downloadCsv(filename, rows) {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);

  const csvContent = [
    keys.map(k => `"${k}"`).join(separator),
    ...rows.map(row =>
      keys
        .map(key => {
          let cell = row[key] === null || row[key] === undefined ? '' : row[key];
          cell = typeof cell === 'object' ? JSON.stringify(cell) : String(cell);
          // Escape quotes
          cell = cell.replace(/"/g, '""');
          return `"${cell}"`;
        })
        .join(separator)
    )
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatOrdersForCsv(orders) {
  return orders.map(ord => ({
    OrderID: ord.id,
    Token: ord.tokenNumber,
    StudentName: ord.studentName,
    Phone: ord.studentPhone,
    Break: ord.breakName,
    Slot: ord.slotTime,
    Status: ord.status,
    Items: ord.items.map(i => `${i.quantity}x ${i.name}`).join('; '),
    TotalAmountINR: ord.totalAmount,
    PaymentRef: ord.paymentRef,
    CreatedAt: ord.createdAt,
    ReadyAt: ord.readyAt || '',
    CollectedAt: ord.collectedAt || '',
    LateExtended: ord.lateExtended ? 'Yes' : 'No'
  }));
}

