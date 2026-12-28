import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Globe } from "lucide-react";

import { getCuisines } from "../../../api/cuisines.api";

import type { CuisineItem } from "../../../api/cuisines.api";

import { cuisines } from "../homeDiscoveryData";

import "./HomeDiscovery.css";

const localCuisines: CuisineItem[] = cuisines.map((cuisine) => ({
  code: cuisine.id,
  label: cuisine.name,
}));

function orderCuisines(items: CuisineItem[]): CuisineItem[] {
  const destinations = items.filter((item) => item.code !== "other");

  const preferred = localCuisines.flatMap((local) =>
    destinations.filter((item) => item.code === local.code),
  );

  const additional = destinations.filter(
    (item) => !localCuisines.some((local) => local.code === item.code),
  );

  return [...preferred, ...additional];
}

export function CuisineCategories() {
  const [items, setItems] = useState<CuisineItem[]>(localCuisines);

  useEffect(() => {
    const controller = new AbortController();

    getCuisines("fr", controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setItems(orderCuisines(data));
        }
      })
      .catch(() => {
        // Preserve local destinations when the API
        // is temporarily unavailable.
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="home-discovery" aria-labelledby="cuisines-title">
      <h2 id="cuisines-title" className="home-discovery__title">
        Le monde dans ton assiette
      </h2>

      <div className="cuisine-grid">
        {items.map((cuisine) => {
          const image = cuisines.find(
            (item) => item.id === cuisine.code,
          )?.image;

          return (
            <Link
              key={cuisine.code}
              to={`/explorer?cuisine=${cuisine.code}`}
              className="cuisine-card"
            >
              <div className="cuisine-card__visual">
                <div className="cuisine-card__backdrop" aria-hidden="true" />

                {image ? (
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="cuisine-card__image"
                  />
                ) : (
                  <div className="cuisine-card__placeholder">
                    <Globe size={32} aria-hidden="true" />
                  </div>
                )}
              </div>

              <span className="cuisine-card__name">{cuisine.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
