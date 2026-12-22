import { Compass, Heart, UsersRound } from "lucide-react";

export default function HostPromotionPanel() {
  return (
    <aside aria-labelledby="host-promotion-heading" className="host-promo-panel">
      <div className="host-promo-content bg-(--color-deep-brown) p-8 rounded-xl text-white">
        <p className="host-promo-eyebrow">YOUR HUDDLE, YOUR PEOPLE</p>
        <h2 className="host-promo-title" id="host-promotion-heading">
          Bring people together.
        </h2>
        <p className="host-promo-description">
          Host activities you love and make room for new connections in your
          community.
        </p>

        <ol aria-label="How hosting works" className="host-promo-steps">
          <li>
            <span className="host-promo-step-icon">
              <Compass aria-hidden="true" size={18} />
            </span>
            <span>Tell us what you love.</span>
          </li>
          <li>
            <span className="host-promo-step-icon">
              <UsersRound aria-hidden="true" size={18} />
            </span>
            <span>Submit your application.</span>
          </li>
          <li>
            <span className="host-promo-step-icon">
              <Heart aria-hidden="true" size={18} />
            </span>
            <span>Start hosting once approved.</span>
          </li>
        </ol>
      </div>

      <p className="host-promo-reassurance">
        No complicated process. Just a passion for bringing people together.
      </p>
    </aside>
  );
}
