import { redirect } from "next/navigation"

export default function LegacyWishlistRedirect() {
  redirect("/dashboard/user/wishlist")
}
