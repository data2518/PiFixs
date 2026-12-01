import type { Metadata } from "next"
import { SlideDeck } from "@/components/course/slide-deck"

export const metadata: Metadata = {
  title: "Pi Network for Beginners - 20-Slide Course",
  description:
    "A 12-chapter beginner course on Pi Network: mining, KYC, Mainnet migration, wallet and Passphrase safety, Pi Browser, nodes, validators and more.",
}

export default function CoursePage() {
  return <SlideDeck />
}
