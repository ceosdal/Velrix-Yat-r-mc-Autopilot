import { readFile } from 'node:fs/promises';

import type { InvestorProfile } from './types.js';
import { safeString } from './utils.js';

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function parseCsv(raw: string): Record<string, string>[] {
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return [];

  const firstLine = lines[0]!;
  const headers = splitCsvLine(firstLine).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = values[index] ?? '';
    });
    return record;
  });
}

function normalizeInvestor(record: Record<string, unknown>): InvestorProfile {
  const thesisTagsRaw = record.thesisTags ?? record.tags ?? record.focus ?? [];
  const thesisTags = Array.isArray(thesisTagsRaw)
    ? thesisTagsRaw.map((tag) => safeString(tag)).filter(Boolean)
    : safeString(thesisTagsRaw)
        .split(/[|;]/)
        .map((tag) => tag.trim())
        .filter(Boolean);

  return {
    name: safeString(record.name, 'Unknown investor'),
    thesisTags,
    stage: safeString(record.stage, 'unknown'),
    geography: safeString(record.geography, 'unknown'),
    checkSize: safeString(record.checkSize ?? record.check_size, 'unknown'),
    source: safeString(record.source, 'manual-import'),
    notes: safeString(record.notes, ''),
    website: safeString(record.website, '') || undefined,
    email: safeString(record.email, '') || undefined,
    linkedin: safeString(record.linkedin, '') || undefined,
    firm: safeString(record.firm, '') || undefined,
    contactName: safeString(record.contactName ?? record.contact_name, '') || undefined
  };
}

export async function loadInvestorProfiles(inputPath: string): Promise<InvestorProfile[]> {
  const raw = await readFile(inputPath, 'utf8');
  const lower = inputPath.toLowerCase();

  if (lower.endsWith('.jsonl')) {
    return raw
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Record<string, unknown>)
      .map(normalizeInvestor);
  }

  if (lower.endsWith('.csv')) {
    return parseCsv(raw).map((record) => normalizeInvestor(record));
  }

  const parsed = JSON.parse(raw) as unknown;
  if (Array.isArray(parsed)) {
    return parsed.map((item) => normalizeInvestor((item ?? {}) as Record<string, unknown>));
  }

  if (typeof parsed === 'object' && parsed !== null && 'investors' in parsed) {
    const investors = (parsed as { investors?: unknown[] }).investors ?? [];
    return investors.map((item) => normalizeInvestor((item ?? {}) as Record<string, unknown>));
  }

  throw new Error(`Unsupported investor file format: ${inputPath}`);
}
