import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useSearchParams, Link } from "react-router-dom"
import { Search, Filter, Star, ShoppingCart, SlidersHorizontal } from "lucide-react"
import { menuAPI } from "../../api/menu.js"
import { useCartStore } from "../../store/cartStore.js"
import { useAuthStore } from "../../store/authStore.js"
import { Button } from "../../components/ui/button.jsx"
import { Input } from "../../components/ui/input.jsx"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select.jsx"
import { useToast } from "../../components/ui/use-toast.js"

const REGIONS = ["All","Maharashtra","Tamil Nadu","Gujarat","Punjab","Kerala","Rajasthan","West Bengal","Karnataka","Uttar Pradesh","Andhra Pradesh"]
const CATEGORIES = ["All","Breakfast","Lunch","Dinner","Snacks","Sweets","Thali"]

export default function MenuListing() {
  const [params] = useSearchParams()
  const { user } = useAuthStore()
  const { addItem } = useCartStore()
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [region, setRegion] = useState(params.get("region") || user?.region || "All")
  const [category, setCategory] = useState("All")
  const [vegOnly, setVegOnly] = useState(false)
  const [sort, setSort] = useState("popular")
  const [special, setSpecial] = useState(params.get("filter") === "special")

  const { data, isLoading } = useQuery({
    queryKey: ["menu", search, region, category, vegOnly, sort, special],
    queryFn: () => menuAPI.getAll({
      search: search || undefined,
      region: region !== "All" ? region : undefined,
      category: category !== "All" ? category : undefined,
      isVeg: vegOnly || undefined,
      sort,
      isSpecial: special || undefined,
      isAvailable: true,
    }).then(r => r.data.items),
    keepPreviousData: true,
  })

  const handleAdd = (item) => {
    addItem(item, item.chefId)
    toast({ title: `${item.name} added! ??`, variant: "success" })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Explore Meals</h1>
        <p className="text-gray-400 text-sm">Fresh, home-cooked regional food</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search meals, chefs, regions..." className="pl-10" />
        </div>
        <div className="flex flex-wrap gap-3">
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Region" /></SelectTrigger>
            <SelectContent>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
            </SelectContent>
          </Select>
          <button onClick={() => setVegOnly(!vegOnly)} className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${vegOnly ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500"}`}>
            ?? Veg Only
          </button>
          <button onClick={() => setSpecial(!special)} className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${special ? "border-amber-500 bg-amber-50 text-amber-700" : "border-gray-200 text-gray-500"}`}>
            ? Specials
          </button>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}</div>
      ) : data?.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">???</div>
          <h3 className="text-lg font-semibold text-gray-700">No meals found</h3>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data?.map(item => (
            <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
              <Link to={`/customer/menu/${item._id}`}>
                <div className="relative h-44 bg-gradient-to-br from-amber-100 to-orange-100 overflow-hidden">
                  {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-6xl">??</div>}
                  <div className="absolute top-3 left-3"><Badge variant={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "?? Veg" : "?? Non-Veg"}</Badge></div>
                  {item.isSpecial && <div className="absolute top-3 right-3"><Badge variant="special">? Special</Badge></div>}
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/customer/menu/${item._id}`}><h3 className="font-semibold text-gray-900 mb-1 truncate hover:text-amber-600 transition-colors">{item.name}</h3></Link>
                <p className="text-xs text-gray-400 truncate mb-3">{item.description}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-gray-900">?{item.price}</span>
                    {item.rating > 0 && <div className="flex items-center gap-1 mt-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /><span className="text-xs text-gray-500">{item.rating}</span></div>}
                  </div>
                  <Button onClick={() => handleAdd(item)} size="sm" variant="saffron" className="gap-1">
                    <ShoppingCart className="h-3 w-3" /> Add
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
