export interface CsvColumn<T> {
  header: string;
  value: (row: T) => unknown;
}

const csvCell = (value: unknown): string => {
  let text =
    value == null
      ? ""
      : value instanceof Date
        ? value.toISOString()
        : typeof value === "object"
          ? (JSON.stringify(value) ?? String(value))
          : String(value);
  if (
    typeof value !== "number" &&
    typeof value !== "boolean" &&
    /^[\s]*[=+\-@]/.test(text)
  )
    text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const serializeCsv = <T>(
  rows: T[],
  columns: CsvColumn<T>[],
): string =>
  [
    columns.map((column) => csvCell(column.header)).join(","),
    ...rows.map((row) =>
      columns.map((column) => csvCell(column.value(row))).join(","),
    ),
  ].join("\r\n");

export const downloadBlob = (filename: string, blob: Blob): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const downloadCsv = <T>(
  filename: string,
  rows: T[],
  columns: CsvColumn<T>[],
): void => {
  const content = `\uFEFF${serializeCsv(rows, columns)}`;
  downloadBlob(
    filename,
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
};
