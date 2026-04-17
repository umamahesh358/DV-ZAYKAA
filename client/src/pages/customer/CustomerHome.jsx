import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Star, Clock, MapPin, ChevronRight, Flame, Leaf, ShoppingCart } from "lucide-react"
import { useAuthStore } from "../../store/authStore.js"
import { useCartStore } from "../../store/cartStore.js"
import { menuAPI } from "../../api/menu.js"
import { chefAPI } from "../../api/chef.js"
import { Badge } from "../../components/ui/badge.jsx"
import { Button } from "../../components/ui/button.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { useToast } from "../../components/ui/use-toast.js"

function MenuCard({ item }) {
  const { addItem } = useCartStore()
  const { toast } = useToast()
  const handleAdd = () => {
    addItem(item, item.chefId)
    toast({ title: `${item.name} added to cart 🛒`, variant: "success" })
  }
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
      <div className="relative h-44 bg-gradient-to-br from-amber-100 to-orange-100 overflow-hidden">
        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-6xl">🍛</div>}
        <div className="absolute top-3 left-3 flex gap-1">
          <Badge variant={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}</Badge>
          {item.isSpecial && <Badge variant="special">✨ Special</Badge>}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1 truncate">{item.name}</h3>
        <p className="text-xs text-gray-400 truncate mb-3">{item.description}</p>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-gray-900">₹{item.price}</span>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-gray-500">{item.rating || "New"}</span>
            </div>
          </div>
          <Button onClick={handleAdd} size="sm" variant="saffron" className="gap-1">
            <ShoppingCart className="h-3 w-3" /> Add
          </Button>
        </div>
      </div>
    </div>
  )
}

function ChefCard({ chef }) {
  return (
    <Link to={`/customer/menu?chef=${chef._id}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-all hover:border-amber-200">
      <div className="w-14 h-14 rounded-2xl bg-gradient-saffron flex items-center justify-center text-2xl font-bold text-white flex-shrink-0">
        {chef.kitchenName?.[0] || "C"}
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{chef.kitchenName}</h3>
        <p className="text-xs text-gray-400 truncate">{chef.specialties?.join(", ")}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="flex items-center gap-1 text-xs text-amber-600"><Star className="h-3 w-3 fill-current" />{chef.rating}</span>
          <span className="text-xs text-gray-400">{chef.region}</span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-gray-400 ml-auto flex-shrink-0" />
    </Link>
  )
}

export default function CustomerHome() {
  const { user } = useAuthStore()
  const region = user?.region

  const { data: featuredItems, isLoading: loadingItems } = useQuery({
    queryKey: ["menu-featured", region],
    queryFn: () => menuAPI.getAll({ limit: 8, region, isAvailable: true }).then(r => r.data.items),
  })

  const { data: topChefs, isLoading: loadingChefs } = useQuery({
    queryKey: ["chefs-top", region],
    queryFn: () => chefAPI.getAll({ limit: 6, region }).then(r => r.data.chefs),
  })

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="space-y-10">
      {/* Hero greeting */}
      <div className="bg-gradient-to-r from-zaykaa-saffron to-zaykaa-clay rounded-3xl p-8 text-white">
        <p className="text-white/70 text-sm mb-1">{greeting} 👋</p>
        <h1 className="text-3xl font-display font-bold mb-2">{user?.name?.split(" ")[0] || "User"}, what's for lunch?</h1>
        <p className="text-white/80 text-sm">
          {region ? `Showing ${region} flavours first 🍛` : "Fresh home-cooked meals await"}
        </p>
        <div className="flex gap-3 mt-6">
          <Link to="/customer/menu">
            <Button size="sm" className="bg-white text-amber-700 hover:bg-amber-50 font-semibold">Browse All Meals</Button>
          </Link>
          <Link to="/customer/orders">
            <Button size="sm" variant="ghost" className="text-white border border-white/30 hover:bg-white/10">My Orders</Button>
          </Link>
        </div>
      </div>

      {/* Featured meals */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-display font-bold text-gray-900">{region ? `From ${region}` : "Today's Specials"}</h2>
            <p className="text-sm text-gray-400">Fresh, home-cooked goodness</p>
          </div>
          <Link to="/customer/menu" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">See all <ChevronRight className="h-4 w-4" /></Link>
        </div>
        {loadingItems ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredItems?.map(item => <MenuCard key={item._id} item={item} />)}
          </div>
        )}
      </section>

      {/* Top Chefs */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-display font-bold text-gray-900">Top Chefs Near You</h2>
            <p className="text-sm text-gray-400">Verified home kitchen maestros</p>
          </div>
        </div>
        {loadingChefs ? (
          <div className="grid md:grid-cols-2 gap-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {topChefs?.map(chef => <ChefCard key={chef._id} chef={chef} />)}
          </div>
        )}
      </section>

      {/* Quick promo */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-900 mb-1">🌟 Weekly Specials are Live!</h3>
          <p className="text-sm text-gray-500">Limited meals. Pre-order before cutoff.</p>
        </div>
        <Link to="/customer/menu?filter=special"><Button variant="saffron" size="sm">Explore</Button></Link>
      </div>
    </div>
  )
}
