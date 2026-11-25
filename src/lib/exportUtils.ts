/**
 * Exporte un tableau d'objets ou de lignes en fichier CSV compatible Microsoft Excel (UTF-8 BOM)
 */
export function exportToExcelCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const csvContent =
    "\uFEFF" +
    [
      headers.map(escapeCell).join(";"),
      ...rows.map((r) => r.map(escapeCell).join(";")),
    ].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Déclenche l'impression / exportation PDF native du navigateur sur la page ou le bilan
 */
export function printReportPDF() {
  if (typeof window !== "undefined") {
    window.print();
  }
}
