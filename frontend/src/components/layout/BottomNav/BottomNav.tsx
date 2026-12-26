import { NavLink } from "react-router-dom";
import {
  House,
  Compass,
  Refrigerator,
  BookHeart,
  UserRound,
} from "lucide-react";

import "./BottomNav.css";

const navigationItems = [
  {
    label: "Accueil",
    path: "/",
    icon: House,
  },
  {
    label: "Explorer",
    path: "/explorer",
    icon: Compass,
  },
  {
    label: "Mon frigo",
    path: "/frigo",
    icon: Refrigerator,
    featured: true,
  },
  {
    label: "Carnet",
    path: "/carnet",
    icon: BookHeart,
  },
  {
    label: "Profil",
    path: "/profil",
    icon: UserRound,
  },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {navigationItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              [
                "bottom-nav__item",
                item.featured ? "bottom-nav__item--featured" : "",
                isActive ? "bottom-nav__item--active" : "",
              ]
                .filter(Boolean)
                .join(" ")
            }
          >
            <span className="bottom-nav__icon">
              <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
            </span>

            <span className="bottom-nav__label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
