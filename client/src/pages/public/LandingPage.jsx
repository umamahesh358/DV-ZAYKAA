import { Link } from "react-router-dom"
import { ChefHat, Star, Shield, Clock, MapPin, ArrowRight, Utensils, Heart, TrendingUp } from "lucide-react"
import { Button } from "../../components/ui/button.jsx"

const REGIONS = ["Maharashtra","Tamil Nadu","Gujarat","Punjab","Kerala","Rajasthan","Bengal","Karnataka","UP","Andhra"]
const FEATURES = [
  { icon: Shield, title: "Verified Women Chefs", desc: "Every chef is personally verified for hygiene, quality, and authenticity." },
  { icon: Clock, title: "Cutoff-Based Pre-Orders", desc: "Order the night before. Fresh food delivered at your lunch hour." },
  { icon: MapPin, title: "Hyperlocal & Regional", desc: "Meals from your home state, made by hands that know the recipes." },
  { icon: Heart, title: "Home-Style Cooking", desc: "No restaurants. No preservatives. Just real food made with love." },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-amber-100">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-2xl">
            <span className="text-3xl">??</span>
            <span className="bg-gradient-saffron bg-clip-text text-transparent">Zaykaa</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth"><Button variant="ghost" className="text-gray-600">Sign In</Button></Link>
            <Link to="/auth"><Button variant="saffron">Get Started</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <Star className="h-4 w-4 fill-current" /> Now live in Pune & Bangalore
        </div>
        <h1 className="text-5xl md:text-7xl font-display font-bold text-gray-900 mb-6 leading-tight">
          Ghar Ka Khana,<br />
          <span className="bg-gradient-saffron bg-clip-text text-transparent">Delivered Fresh</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          Pre-order authentic regional meals from verified women chefs in your city.
          Fresh, hygienic, affordable — just like mom made it.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link to="/auth"><Button size="xl" variant="saffron" className="gap-2">Order Now <ArrowRight className="h-5 w-5" /></Button></Link>
          <Link to="/auth?role=chef"><Button size="xl" variant="outline" className="gap-2 border-amber-200"><ChefHat className="h-5 w-5 text-amber-600" /> Join as Chef</Button></Link>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 text-center">
          {[["200+","Verified Chefs"],["15K+","Happy Customers"],["4.8?","Average Rating"],["12","Indian States"]].map(([num, label]) => (
            <div key={label}>
              <div className="text-3xl font-bold bg-gradient-saffron bg-clip-text text-transparent">{num}</div>
              <div className="text-sm text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-display font-bold text-center text-gray-900 mb-4">Why Zaykaa?</h2>
        <p className="text-center text-gray-500 mb-14">Not a food app. A community kitchen.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-6 shadow-sm border border-amber-50 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                <Icon className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Regions */}
      <section className="bg-gradient-to-r from-zaykaa-clay to-zaykaa-brown py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-3">Flavors From Every Corner of India</h2>
          <p className="text-white/70 mb-10">Select your region. Get your comfort food.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {REGIONS.map(r => (
              <span key={r} className="bg-white/15 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-white/25 transition-colors cursor-pointer">{r}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-24 text-center">
        <div className="bg-gradient-saffron rounded-3xl p-12 max-w-2xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-white mb-4">Ready to taste home?</h2>
          <p className="text-white/80 mb-8">Join thousands who eat better every day with Zaykaa.</p>
          <Link to="/auth"><Button size="xl" className="bg-white text-amber-700 hover:bg-amber-50 font-bold">Start Ordering — It's Free</Button></Link>
        </div>
      </section>

      <footer className="border-t border-amber-100 py-8 text-center text-sm text-gray-400">
        <p>?? Zaykaa © 2024 — Built with ?? for India's home chefs</p>
      </footer>
    </div>
  )
}
