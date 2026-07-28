export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface DateRange {
  startDate: Date | string;
  endDate: Date | string;
}

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}
