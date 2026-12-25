import { Link } from "react-router-dom";

import { cuisines } from "../homeDiscoveryData";

import "./HomeDiscovery.css";

export function CuisineCategories() {
  return (
    <section className="home-discovery" aria-labelledby="cuisines-title">
      <h2 id="cuisines-title" className="home-discovery__title">
        Le monde dans ton assiette
      </h2>

      <div className="cuisine-grid">
        {cuisines.map((cuisine) => (
          <Link
            key={cuisine.id}
            to={`/explorer?cuisine=${cuisine.id}`}
            className="cuisine-card"
          >
            <div className="cuisine-card__visual">
              <div className="cuisine-card__backdrop" aria-hidden="true" />

              <img
                src={cuisine.image}
                alt=""
                loading="lazy"
                className="cuisine-card__image"
              />
            </div>

            <span className="cuisine-card__name">{cuisine.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
