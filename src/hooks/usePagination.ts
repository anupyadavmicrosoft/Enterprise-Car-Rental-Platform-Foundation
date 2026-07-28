import { useState } from 'react';

export function usePagination(initialPage = 1, initialLimit = 10) {
  const [page, setPage] = useState<number>(initialPage);
  const [limit, setLimit] = useState<number>(initialLimit);

  const nextPage = () => setPage((prev: number) => prev + 1);
  const prevPage = () => setPage((prev: number) => Math.max(1, prev - 1));
  const goToPage = (p: number) => setPage(Math.max(1, p));

  return {
    page,
    limit,
    setPage,
    setLimit,
    nextPage,
    prevPage,
    goToPage,
  };
}
