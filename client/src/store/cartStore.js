import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useCartStore = create(persist(
  (set, get) => ({
    items: [],
    chefId: null,

    addItem: (item, chefId) => {
      const { items, chefId: currentChef } = get()
      if (currentChef && currentChef !== chefId) {
        if (!window.confirm("Adding items from a different chef will clear your current cart. Continue?")) return
        set({ items: [], chefId: null })
      }
      const existing = items.find(i => i._id === item._id)
      if (existing) {
        set({ items: items.map(i => i._id === item._id ? { ...i, qty: i.qty + 1 } : i), chefId })
      } else {
        set({ items: [...items, { ...item, qty: 1 }], chefId })
      }
    },

    removeItem: (id) => {
      const items = get().items.filter(i => i._id !== id)
      set({ items, chefId: items.length === 0 ? null : get().chefId })
    },

    updateQty: (id, qty) => {
      if (qty <= 0) { get().removeItem(id); return }
      set({ items: get().items.map(i => i._id === id ? { ...i, qty } : i) })
    },

    clearCart: () => set({ items: [], chefId: null }),
    getTotal: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
    getCount: () => get().items.reduce((s, i) => s + i.qty, 0),
  }),
  { name: "zaykaa-cart" }
))
