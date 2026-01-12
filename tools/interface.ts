export interface ImportEntry {
  symbol: string;
  from: string;
  type?: 'module' | 'angular' | 'standalone';
}

export interface ComponentImports {
  required: ImportEntry[];
  optional: ImportEntry[];
}
