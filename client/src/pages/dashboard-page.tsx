import { ArrowUpRight, CalendarPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { DataTable, type Column } from '../components/ui/data-table'
import { Input } from '../components/ui/input'
import { PageHeader } from '../components/ui/page-header'
import { Pagination } from '../components/ui/pagination'
import { OrganizationDashboardLayout } from '../layouts/organization-dashboard-layout'

interface EventRow { name: string; date: string; registrations: string; status: 'Published' | 'Draft' | 'Completed' }
const rows: EventRow[] = [{ name: 'Spring Product Forum', date: 'Apr 18, 2027', registrations: '156 / 200', status: 'Published' }, { name: 'Design Leadership Breakfast', date: 'May 02, 2027', registrations: '48 / 60', status: 'Published' }, { name: 'Customer Research Roundtable', date: 'May 16, 2027', registrations: '—', status: 'Draft' }, { name: 'Winter Community Gathering', date: 'Mar 02, 2027', registrations: '84 / 84', status: 'Completed' }]
const columns: Column<EventRow>[] = [{ key: 'name', header: 'Event', render: (row) => <div><p className="font-semibold text-slate-900">{row.name}</p><p className="mt-1 text-xs text-slate-500">{row.date}</p></div> }, { key: 'registrations', header: 'Registrations', render: (row) => <span>{row.registrations}</span> }, { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status === 'Published' ? 'green' : row.status === 'Draft' ? 'amber' : 'neutral'}>{row.status}</Badge> }]

export const DashboardPage = () => { const [page, setPage] = useState(1); return <OrganizationDashboardLayout><PageHeader eyebrow="Overview" title="Good morning, Acme Events" description="Here’s what is happening across your events." action={<Button asChild><Link to="/dashboard/events"><CalendarPlus size={17} />Create event</Link></Button>} /><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Published events" value="08" change="+2 this month" icon={<CalendarPlus size={18} />} /><Metric label="Total registrations" value="1,248" change="+14.8% vs last month" icon={<Users size={18} />} /><Metric label="Average attendance" value="86%" change="+4.2% vs last month" icon={<ArrowUpRight size={18} />} /><Metric label="Open seats" value="312" change="Across 5 events" icon={<Users size={18} />} /></div><section className="mt-8"><div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold text-navy-950">Recent events</h2><p className="mt-1 text-sm text-slate-500">Monitor your latest event activity.</p></div><div className="w-full sm:w-64"><Input placeholder="Search events" aria-label="Search events" /></div></div><DataTable columns={columns} rows={rows} /><div className="mt-4"><Pagination page={page} pages={3} onChange={setPage} /></div></section></OrganizationDashboardLayout> }

const Metric = ({ label, value, change, icon }: { label: string; value: string; change: string; icon: React.ReactNode }) => <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="rounded-lg bg-blue-50 p-2 text-blue-600">{icon}</span></div><p className="mt-4 text-3xl font-bold tracking-tight text-navy-950">{value}</p><p className="mt-2 text-xs font-medium text-emerald-600">{change}</p></div>
