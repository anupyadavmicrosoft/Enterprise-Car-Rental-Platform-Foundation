import React from 'react';

export const AdminAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Business Intelligence</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Reports & Fleet Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">
            Deep performance metrics on category profitability, average rental duration, and seasonal demand.
          </p>
        </div>
        <button
          onClick={() => alert('Generating full PDF Analytics Executive Report...')}
          className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
        >
          📄 Download Full PDF Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Average Rental Duration</span>
          <span className="text-3xl font-black text-slate-900 mt-2 block">3.8 Days</span>
          <p className="text-xs text-emerald-600 font-bold mt-2">↑ 0.4 days increase vs Q1</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Fleet Utilization Rate</span>
          <span className="text-3xl font-black text-slate-900 mt-2 block">88.2%</span>
          <p className="text-xs text-emerald-600 font-bold mt-2">Optimal fleet rotation benchmark</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Customer Lifetime Value (LTV)</span>
          <span className="text-3xl font-black text-slate-900 mt-2 block">$4,850</span>
          <p className="text-xs text-blue-600 font-bold mt-2">78% repeat VIP client retention</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Revenue Breakdown by Vehicle Category</h3>
        
        <div className="space-y-4 pt-2">
          {[
            { category: 'Supercars & Exotics', share: '45%', revenue: '$52,100', color: 'bg-blue-600' },
            { category: 'Executive & VIP SUVs', share: '30%', revenue: '$34,800', color: 'bg-indigo-600' },
            { category: 'Luxury Sedans', share: '15%', revenue: '$17,400', color: 'bg-emerald-600' },
            { category: 'EV & Hybrid Performance', share: '10%', revenue: '$11,600', color: 'bg-purple-600' },
          ].map((cat, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-800">{cat.category}</span>
                <span className="text-slate-900 font-mono">{cat.revenue} ({cat.share})</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className={`${cat.color} h-full rounded-full`} style={{ width: cat.share }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
