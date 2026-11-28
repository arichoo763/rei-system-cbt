export function normalizeTableConfig(raw: unknown): TableConfig | null {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Record<string, unknown>;
  const rawCols = Array.isArray(obj.columns) ? obj.columns : [];
  const columns: TableColumn[] = [];

  rawCols.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const col = item as Record<string, unknown>;
    const label = String(col.label ?? "").trim();
    if (!label) return;
    const type: TableColumnType =
      col.type === "number" || col.type === "currency" ? col.type : "text";
    const group = String(col.group ?? "").trim();
    const placeholder = String(col.placeholder ?? "").trim();
    columns.push({
      id: String(col.id ?? `col_${index + 1}`).trim() || `col_${index + 1}`,
      label: label.slice(0, 120),
      ...(group ? { group: group.slice(0, 120) } : {}),
      type,
      ...(placeholder ? { placeholder: placeholder.slice(0, 120) } : {}),
    });
  });

  if (!columns.length) return null;

  const rawRows = Math.trunc(Number(obj.defaultRows ?? 1));
  const defaultRows = Number.isFinite(rawRows) ? Math.min(Math.max(rawRows, 1), 30) : 1;
  const allowAddRow = obj.allowAddRow !== false;

  let presetRows: string[][] | undefined;
  if (Array.isArray(obj.presetRows)) {
    const cleaned = obj.presetRows
      .slice(0, defaultRows)
      .map((row) =>
        Array.isArray(row)
          ? columns.map((_, colIdx) => String(row[colIdx] ?? "").slice(0, 500))
          : columns.map(() => ""),
      );
    if (cleaned.some((row) => row.some((cell) => cell.trim() !== ""))) {
      presetRows = cleaned;
    }
  }

  return {
    columns,
    defaultRows,
    allowAddRow,
    ...(presetRows ? { presetRows } : {}),
  };
}
