import { useQuery } from "@tanstack/react-query"
import { useParams, Link } from "react-router-dom"
import { Star, Clock, ChefHat, ShoppingCart, ArrowLeft, Leaf, Flame } from "lucide-react"
import { menuAPI } from "../../api/menu.js"
import { useCartStore } from "../../store/cartStore.js"
import { Badge } from "../../components/ui/badge.jsx"
import { Button } from "../../components/ui/button.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { useToast } from "../../components/ui/use-toast.js"

export default function MenuDetail() {
  const { id } = useParams()
  const { addItem } = useCartStore()
  const { toast } = useToast()
  const { data: item, isLoading } = useQuery({ queryKey: ["menu-item", id], queryFn: () => menuAPI.getById(id).then(r => r.data.item) })

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-72 rounded-2xl" /><Skeleton className="h-40 rounded-2xl" /></div>
  if (!item) return <div className="text-center py-20 text-gray-400">Item not found</div>

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/customer/menu" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-amber-600 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Menu
      </Link>
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-72 bg-gradient-to-br from-amber-100 to-orange-200 relative">
          {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-8xl">??</div>}
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge variant={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "?? Veg" : "?? Non-Veg"}</Badge>
            {item.isSpecial && <Badge variant="special">? Weekly Special</Badge>}
          </div>
        </div>
        <div className="p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900">{item.name}</h1>
              <p className="text-gray-500 mt-2 leading-relaxed">{item.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold text-gray-900">?{item.price}</div>
              {item.rating > 0 && <div className="flex items-center gap-1 justify-end mt-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><span className="text-sm text-gray-600">{item.rating} ({item.totalReviews})</span></div>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {item.tags?.map(tag => <span key={tag} className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-medium">{tag}</span>)}
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 bg-gray-50 rounded-2xl p-4">
            <div className="text-center"><div className="text-xs text-gray-400">Category</div><div className="font-semibold text-sm mt-1">{item.category}</div></div>
            <div className="text-center border-x border-gray-200"><div className="text-xs text-gray-400">Region</div><div className="font-semibold text-sm mt-1">{item.region}</div></div>
            <div className="text-center"><div className="text-xs text-gray-400">Prep Time</div><div className="font-semibold text-sm mt-1">{item.preparationTime || 30} min</div></div>
          </div>

          {item.ingredients?.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Ingredients</h3>
              <p className="text-sm text-gray-500">{item.ingredients.join(", ")}</p>
            </div>
          )}

          {item.nutritionInfo && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-3">Nutrition Info</h3>
              <div className="grid grid-cols-4 gap-3">
                {Object.entries(item.nutritionInfo).map(([k, v]) => (
                  <div key={k} className="bg-amber-50 rounded-xl p-3 text-center">
                    <div className="text-sm font-bold text-amber-700">{v}</div>
                    <div className="text-xs text-gray-500 capitalize">{k}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button onClick={() => { addItem(item, item.chefId); toast({ title: "Added to cart! ??", variant: "success" }) }} size="lg" variant="saffron" className="w-full mt-8 gap-2">
            <ShoppingCart className="h-5 w-5" /> Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
