import { Outlet, Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, UserCheck, ClipboardList, BarChart3, LogOut, Shield } from "lucide-react"
import { useAuthStore } from "../../store/authStore.js"

const links = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/approvals", icon: UserCheck, label: "Chef Approvals" },
  { to: "/admin/orders", icon: ClipboardList, label: "All Orders" },
  { to: "/admin/analytics", icon: BarChart3, label: "Analytics" },
]

export default function AdminLayout() {
  const loc = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  return (
    <div className="flex min-h-screen bg-slate-950">
      <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zaykaa-saffron/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-zaykaa-saffron" />
            </div>
            <div>
              <p className="font-semibold text-sm text-white">{user?.name}</p>
              <p className="text-xs text-slate-400">Admin Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${loc.pathname === to ? "bg-zaykaa-saffron/20 text-zaykaa-saffron" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button onClick={() => { logout(); navigate("/") }} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
