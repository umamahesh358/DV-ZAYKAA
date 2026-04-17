import { Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Wallet, LogOut, ChefHat, TrendingUp } from "lucide-react"
import { useAuthStore } from "../../store/authStore.js"

const links = [
  { to: "/chef", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/chef/menu", icon: UtensilsCrossed, label: "My Menu" },
  { to: "/chef/orders", icon: ClipboardList, label: "Orders" },
  { to: "/chef/earnings", icon: Wallet, label: "Earnings" },
]

export default function ChefSidebar() {
  const loc = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  return (
    <aside className="w-64 min-h-screen bg-gradient-to-b from-zaykaa-clay to-zaykaa-brown text-white flex flex-col">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <ChefHat className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-xs text-white/60">Chef Portal</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${loc.pathname === to ? "bg-white/20 text-white shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button onClick={() => { logout(); navigate("/") }} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm text-white/70 hover:bg-white/10 hover:text-white transition-all">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
