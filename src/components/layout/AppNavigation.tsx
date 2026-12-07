"use client";

import { House, LibraryBig, Store, Trophy, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/app", label: "Кабинет", icon: House },
  { href: "/app/shop", label: "Магазин", icon: Store },
  { href: "/app/inventory", label: "Коллекция", icon: LibraryBig },
  { href: "/app/leaderboard", label: "Рейтинг", icon: Trophy },
  { href: "/app/profile", label: "Профиль", icon: UserRound },
];

export function AppNavigation() {
  const pathname = usePathname();
  return (
    <nav className="mc-navigation" aria-label="Разделы кабинета">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={href === pathname ? "page" : undefined}>
          <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
