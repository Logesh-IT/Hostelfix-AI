import React, { useState } from 'react';
import { ComplaintRecord } from '../types';
import { Search, ShieldAlert, ArrowUpDown } from 'lucide-react';

interface ComplaintTableProps {
  complaints: ComplaintRecord[];
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  title?: string;
  subtitle?: string;
}

export const ComplaintTable: React.FC<ComplaintTableProps> = ({
  complaints,
  onSelectComplaint,
  title = "Hostel Maintenance Grievances",
  subtitle = "High-density complaint ledger with NLP categorization and department assignment"
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [blockFilter, setBlockFilter] = useState('all');
  const [sortField, setSortField] = useState<'created_at' | 'priority' | 'reference_id'>('created_at');
  const [sortAsc, setSortAsc] = useState(false);

  // Filter complaints
  const filtered = complaints.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
    if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
    if (blockFilter !== 'all' && c.hostel_block !== blockFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.reference_id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location_details.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Sort complaints
  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (sortField === 'created_at') {
      comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    } else if (sortField === 'priority') {
      const weight: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
      comparison = (weight[a.priority] || 0) - (weight[b.priority] || 0);
    } else if (sortField === 'reference_id') {
      comparison = a.reference_id.localeCompare(b.reference_id);
    }
    return sortAsc ? comparison : -comparison;
  });

  const categories = [
    'Water Supply', 'Electricity', 'Wi-Fi / Internet', 'Cleaning and Hygiene',
    'Plumbing', 'Furniture Maintenance', 'Bathroom Maintenance', 'Other'
  ];

  const blocks = ['Block A', 'Block B', 'Block C', 'Block D', 'PG Tower'];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      
      {/* Top Controls Toolbar */}
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          {/* Status Tabs Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {[
              { id: 'all', label: `All (${complaints.length})` },
              { id: 'pending', label: `Pending (${complaints.filter(c => c.status === 'pending').length})` },
              { id: 'in_progress', label: `In Progress (${complaints.filter(c => c.status === 'in_progress').length})` },
              { id: 'resolved', label: `Resolved (${complaints.filter(c => c.status === 'resolved').length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
          {/* Search */}
          <div className="relative sm:col-span-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search ID, title, keywords..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          {/* Hostel Block */}
          <div>
            <select
              value={blockFilter}
              onChange={e => setBlockFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="all">All Hostel Blocks</option>
              {blocks.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* High-Density Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 select-none">
            <tr>
              <th className="py-2.5 px-4 w-24">
                <button
                  onClick={() => { setSortField('reference_id'); setSortAsc(!sortAsc); }}
                  className="flex items-center gap-1 hover:text-slate-800"
                >
                  Ticket ID <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-4">Subject & Description</th>
              <th className="py-2.5 px-3 w-36">Category</th>
              <th className="py-2.5 px-3 w-28">
                <button
                  onClick={() => { setSortField('priority'); setSortAsc(!sortAsc); }}
                  className="flex items-center gap-1 hover:text-slate-800"
                >
                  Priority <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-3 w-40">Department</th>
              <th className="py-2.5 px-3 w-28">Location</th>
              <th className="py-2.5 px-3 w-28">Status</th>
              <th className="py-2.5 px-4 w-28 text-right">
                <button
                  onClick={() => { setSortField('created_at'); setSortAsc(!sortAsc); }}
                  className="inline-flex items-center gap-1 hover:text-slate-800 ml-auto"
                >
                  Logged <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  No grievances found matching the selected filters.
                </td>
              </tr>
            ) : (
              sorted.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onSelectComplaint(item)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                >
                  {/* ID */}
                  <td className="py-2.5 px-4 font-mono font-medium text-blue-600 whitespace-nowrap">
                    {item.reference_id}
                  </td>

                  {/* Title & Preview */}
                  <td className="py-2.5 px-4 max-w-xs sm:max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                        {item.title}
                      </span>
                      {item.safety_alert && (
                        <span title="Safety Hazard Warning" className="text-red-600 shrink-0">
                          <ShieldAlert className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.description}
                    </div>
                  </td>

                  {/* Category (Zero-pill text representation) */}
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                    <span>{item.category}</span>
                  </td>

                  {/* Priority (Subtle indicator dot + label) */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className={`w-2 h-2 rounded-full ${
                        item.priority === 'High' ? 'bg-red-500' :
                        item.priority === 'Medium' ? 'bg-amber-500' : 'bg-slate-400'
                      }`} />
                      <span className={
                        item.priority === 'High' ? 'text-red-700 font-semibold' :
                        item.priority === 'Medium' ? 'text-amber-800' : 'text-slate-600'
                      }>
                        {item.priority}
                      </span>
                    </span>
                  </td>

                  {/* Department */}
                  <td className="py-2.5 px-3 text-slate-600 truncate max-w-[150px]">
                    {item.department}
                  </td>

                  {/* Location */}
                  <td className="py-2.5 px-3 text-slate-500 truncate max-w-[120px]">
                    {item.hostel_block}
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`capitalize font-medium ${
                      item.status === 'resolved' ? 'text-emerald-700' :
                      item.status === 'in_progress' ? 'text-blue-700' :
                      item.status === 'rejected' ? 'text-slate-400' :
                      'text-amber-700'
                    }`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>

                  {/* Logged Date */}
                  <td className="py-2.5 px-4 text-right font-mono text-slate-400 whitespace-nowrap tabular-nums">
                    {item.created_at.slice(0, 10)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer bar */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
        <div>
          Showing <span className="font-semibold text-slate-700 tabular-nums">{sorted.length}</span> of{' '}
          <span className="font-semibold text-slate-700 tabular-nums">{complaints.length}</span> complaints
        </div>
        <div className="text-slate-400">
          Click any row to inspect NLP predictions, history timeline, and dispatch controls
        </div>
      </div>

    </div>
  );
};
