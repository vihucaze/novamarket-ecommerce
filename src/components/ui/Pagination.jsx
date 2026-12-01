import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { pageWindow, rangeLabel } from '../../utils/pagination';

export function Pagination({ page, totalPages, total, limit, onChange, disabled = false }) {
  if (!total || total <= 0) return null;

  const go = (next) => {
    if (disabled || next < 1 || next > totalPages || next === page) return;
    onChange(next);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-base-200 px-4 py-3">
      <span className="text-xs text-base-content/60">
        Mostrando {rangeLabel(page, limit, total)}
      </span>

      {totalPages > 1 && (
        <div className="join">
          <button
            type="button"
            className="btn btn-sm join-item"
            onClick={() => go(page - 1)}
            disabled={disabled || page <= 1}
            aria-label="Página anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {pageWindow(page, totalPages).map((item, index) =>
            item === '…' ? (
              <span
                key={`gap-${index}`}
                className="btn btn-sm join-item btn-disabled text-base-content/50"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`btn btn-sm join-item ${item === page ? 'btn-primary text-white' : ''}`}
                onClick={() => go(item)}
                disabled={disabled}
                aria-current={item === page ? 'page' : undefined}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="btn btn-sm join-item"
            onClick={() => go(page + 1)}
            disabled={disabled || page >= totalPages}
            aria-label="Página siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default Pagination;
