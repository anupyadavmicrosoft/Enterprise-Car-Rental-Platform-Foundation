import React from 'react';

export const Table: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="w-full overflow-x-auto border border-border rounded-xl bg-card">
    <table className="w-full text-left text-xs border-collapse">{children}</table>
  </div>
);

export const TableHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-secondary/60 border-b border-border uppercase text-muted-foreground font-semibold tracking-wider">
    {children}
  </thead>
);

export const TableRow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <tr className={`border-b border-border hover:bg-secondary/40 transition-colors ${className || ''}`}>{children}</tr>
);

export const TableHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <th className="px-4 py-3 font-bold text-foreground">{children}</th>
);

export const TableBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody className="divide-y divide-border text-foreground">{children}</tbody>
);

export const TableCell: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <td className={`px-4 py-3.5 align-middle ${className || ''}`}>{children}</td>
);
