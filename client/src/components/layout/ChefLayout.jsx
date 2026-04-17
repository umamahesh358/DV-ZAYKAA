import { Outlet } from "react-router-dom"
import ChefSidebar from "./ChefSidebar.jsx"

export default function ChefLayout() {
  return (
    <div className="flex min-h-screen bg-zaykaa-bg">
      <ChefSidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
