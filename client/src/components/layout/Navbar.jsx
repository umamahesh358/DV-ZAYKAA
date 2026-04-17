import { Link, useNavigate, useLocation } from "react-router-dom"
import { ShoppingCart, Bell, User, LogOut, ChefHat, UtensilsCrossed, Menu, X } from "lucide-react"
import { useState } from "react"
import { useAuthStore } from "../../store/authStore.js"
import { useCartStore } from "../../store/cartStore.js"
import { Button } from "../ui/button.jsx"
import { Avatar, AvatarFallback } from "../ui/avatar.jsx"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const count = useCartStore(s => s.getCount())
  const navigate = useNavigate()
  const loc = useLocation()

  const handleLogout = () => { logout(); navigate("/") }
  const initials = user?.name?.split(" ").map(w => w[0]).join("").toUpperCase() || "Z"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zaykaa-cream/30 bg-white/90 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/customer" className="flex items-center gap-2 font-display font-bold text-2xl">
          <span className="text-3xl">??</span>
          <span className="bg-gradient-saffron bg-clip-text text-transparent">Zaykaa</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/customer" className={`transition-colors hover:text-zaykaa-saffron ${loc.pathname === "/customer" ? "text-zaykaa-saffron" : "text-gray-600"}`}>Home</Link>
          <Link to="/customer/menu" className={`transition-colors hover:text-zaykaa-saffron ${loc.pathname.includes("/menu") ? "text-zaykaa-saffron" : "text-gray-600"}`}>Explore</Link>
          <Link to="/customer/orders" className={`transition-colors hover:text-zaykaa-saffron ${loc.pathname.includes("/orders") ? "text-zaykaa-saffron" : "text-gray-600"}`}>My Orders</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/customer/cart" className="relative p-2 hover:bg-amber-50 rounded-xl transition-colors">
            <ShoppingCart className="h-5 w-5 text-gray-600" />
            {count > 0 && <span className="absolute -top-1 -right-1 bg-zaykaa-saffron text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">{count}</span>}
          </Link>
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="hidden md:block text-sm font-medium text-gray-700">{user?.name?.split(" ")[0]}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-gray-500 hover:text-red-500">
            <LogOut className="h-4 w-4" />
          </Button>
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-2">
          <Link to="/customer" className="block py-2 text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/customer/menu" className="block py-2 text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Explore</Link>
          <Link to="/customer/orders" className="block py-2 text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>My Orders</Link>
        </div>
      )}
    </header>
  )
}
