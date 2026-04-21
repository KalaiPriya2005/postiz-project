'use client';

import React, { useState, useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

export const DatabaseComponent = () => {
  const fetch = useFetch();
  
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(50);

  // Fetch Tables
  const loadTables = useCallback(async () => {
    try {
      const res = await (await fetch('/database/tables')).json();
      return res.tables || [];
    } catch (e) {
      return [];
    }
  }, [fetch]);

  const { data: tables = [], isLoading: loadingTables } = useSWR('db-tables', loadTables, {
    revalidateOnFocus: false,
  });

  // Fetch Schema for Selected Table
  const loadSchema = useCallback(async () => {
    if (!selectedTable) return null;
    try {
      const res = await (await fetch(`/database/tables/${selectedTable}/schema`)).json();
      return res.columns || [];
    } catch (e) {
      return [];
    }
  }, [fetch, selectedTable]);

  const { data: schema, isLoading: loadingSchema } = useSWR(selectedTable ? `db-schema-${selectedTable}` : null, loadSchema, {
    revalidateOnFocus: false,
  });

  // Fetch Data for Selected Table
  const loadData = useCallback(async () => {
    if (!selectedTable) return null;
    try {
      const res = await (await fetch(`/database/tables/${selectedTable}/data?page=${page}&limit=${limit}`)).json();
      return res;
    } catch (e) {
      return null;
    }
  }, [fetch, selectedTable, page, limit]);

  const { data: tableData, isLoading: loadingData } = useSWR(
    selectedTable ? `db-data-${selectedTable}-${page}-${limit}` : null,
    loadData,
    { revalidateOnFocus: false, keepPreviousData: true }
  );

  const handleSelectTable = (table: string) => {
    setSelectedTable(table);
    setPage(1); // reset to page 1
  };

  const handleNextPage = () => {
    if (tableData?.pagination && page < tableData.pagination.totalPages) {
      setPage(p => p + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(p => p - 1);
    }
  };

  const isDataLoading = loadingSchema || loadingData;

  // Render Table Sidebar
  const renderSidebar = () => {
    return (
      <div className="w-[280px] bg-[#111111] border-r border-[#222222] flex flex-col pt-4">
        <div className="px-5 pb-4 border-b border-[#222222]">
          <h2 className="text-white text-[15px] font-[600] flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5V19A9 3 0 0 0 21 19V5" />
              <path d="M3 12A9 3 0 0 0 21 12" />
            </svg>
            Database Explorer
          </h2>
          <p className="text-textItemBlur text-[11px] mt-1">Read-only schema viewer</p>
        </div>
        <div className="flex-1 overflow-y-auto mt-2 pb-4">
          <ul className="flex flex-col gap-1 px-3">
            {loadingTables ? (
              <div className="px-2 py-3 text-textItemBlur text-[13px]">Loading tables...</div>
            ) : tables.length === 0 ? (
              <div className="px-2 py-3 text-textItemBlur text-[13px]">No tables found.</div>
            ) : (
              tables.map((table: string) => (
                <li key={table}>
                  <button
                    onClick={() => handleSelectTable(table)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-[13px] font-[500] transition-colors flex items-center gap-2
                      ${selectedTable === table ? 'bg-blue-500/10 text-blue-400' : 'text-textItemBlur hover:bg-white/5 hover:text-white'}
                    `}
                  >
                    <svg className="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="truncate">{table}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    );
  };

  // Render Table Content
  const renderContent = () => {
    if (!selectedTable) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-textItemBlur bg-[#0a0a0a]">
          <svg className="w-12 h-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <ellipse cx="12" cy="5" rx="9" ry="3" strokeWidth="1.5" />
            <path strokeWidth="1.5" d="M3 5V19A9 3 0 0 0 21 19V5" />
            <path strokeWidth="1.5" d="M3 12A9 3 0 0 0 21 12" />
          </svg>
          <p className="text-[15px] text-white font-[600] mb-1">Select a Table</p>
          <p className="text-[13px]">Choose a table from the left pane to view its structure and data.</p>
        </div>
      );
    }

    const { data = [], pagination } = tableData || {};
    const columns = schema || [];

    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[#0A0A0A]">
        {/* Header toolbar */}
        <div className="h-[60px] flex-shrink-0 flex items-center justify-between px-6 border-b border-[#222]">
          <h3 className="text-[18px] font-[600] text-white flex items-center gap-2">
            Viewing <span className="text-blue-400 font-mono text-[16px] px-2 py-0.5 bg-blue-500/10 rounded">{selectedTable}</span>
          </h3>
          {/* Pagination controls */}
          {pagination && (
            <div className="flex items-center gap-4 text-[13px] text-textItemBlur">
              <span>Total rows: <strong className="text-white">{pagination.totalCount}</strong></span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrevPage}
                  disabled={page <= 1}
                  className="px-3 py-1.5 flex items-center gap-1 rounded bg-[#1a1a1a] border border-[#333] hover:bg-[#252525] disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Prev
                </button>
                <span className="px-2 font-mono">
                  {page} / {pagination.totalPages || 1}
                </span>
                <button 
                  onClick={handleNextPage}
                  disabled={!pagination.totalPages || page >= pagination.totalPages}
                  className="px-3 py-1.5 flex items-center gap-1 rounded bg-[#1a1a1a] border border-[#333] hover:bg-[#252525] disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
                >
                  Next
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Loading overlay logic or table wrapper */}
        <div className="flex-1 overflow-auto relative p-1">
          {isDataLoading && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] z-10 flex items-center justify-center">
               <div className="flex items-center gap-2 text-blue-400 font-medium">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading data...
               </div>
            </div>
          )}

          {columns.length > 0 ? (
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="sticky top-0 bg-[#161616] shadow-sm z-10 border-b border-[#333]">
                <tr>
                  {columns.map((col: any) => (
                    <th key={col.column_name} className="px-4 py-3 font-[600] text-textItemBlur whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-white">{col.column_name}</span>
                        <span className="text-[10px] font-mono text-blue-400 opacity-80">{col.data_type}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.length > 0 ? (
                  data.map((row: any, i: number) => (
                    <tr key={i} className="border-b border-[#222] hover:bg-[#1a1a1a] transition-colors">
                      {columns.map((col: any) => {
                        const val = row[col.column_name];
                        let displayVal = val;
                        if (val === null) displayVal = <span className="opacity-50 italic">null</span>;
                        else if (typeof val === 'boolean') displayVal = <span className="font-mono text-purple-400">{val ? 'true' : 'false'}</span>;
                        else if (typeof val === 'object') {
                          try {
                            displayVal = <span className="font-mono text-emerald-400">{JSON.stringify(val)}</span>;
                          } catch (err) {
                            displayVal = String(val);
                          }
                        } else if (typeof val === 'string' && col.data_type && col.data_type.includes('timestamp')) {
                          displayVal = <span className="font-mono text-cyan-400">{val}</span>;
                        } else if (typeof val === 'number' || typeof val === 'bigint') {
                          displayVal = <span className="font-mono text-amber-400">{String(val)}</span>;
                        } else {
                           displayVal = <span className="text-slate-200 truncate max-w-[200px] block">{String(val)}</span>;
                        }

                        return (
                          <td key={col.column_name} className="px-4 py-3 whitespace-nowrap max-w-[300px] overflow-hidden text-ellipsis">
                            {displayVal}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-12 text-center text-textItemBlur">
                      No records found in this table.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : !isDataLoading && (
             <div className="flex items-center justify-center h-full text-textItemBlur">
               Could not load table structure.
             </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-64px)] w-full border border-tableBorder rounded-[20px] overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-500">
      {renderSidebar()}
      {renderContent()}
    </div>
  );
};
