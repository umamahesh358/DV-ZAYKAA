import { Outlet } from "react-router-dom"
import Navbar from "./Navbar.jsx"

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-zaykaa-bg">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Outlet />
      </main>
    </div>
  )
}
