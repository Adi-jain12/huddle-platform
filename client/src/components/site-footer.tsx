"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationGroups = [
  {
    title: "Explore",
    links: [
      { label: "Discover Activities", href: "/explore" },
      { label: "Browse Categories", href: "/explore" },
    ],
  },
  {
    title: "Host",
    links: [
      { label: "Host an Activity", href: "/become-a-host" },
      { label: "Host Guidelines" },
    ],
  },
  // {
  //   title: "Company",
  //   links: [{ label: "About Us" }, { label: "Contact Us" }],
  // },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy" },
      { label: "Terms of Service" },
      { label: "Community Guidelines" },
    ],
  },
];

export default function SiteFooter() {
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <nav aria-label="Footer navigation" className="site-footer-navigation">
          {navigationGroups.map((group) => (
            <section className="site-footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link href={item.href}>{item.label}</Link>
                    ) : (
                      <span aria-disabled="true">{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="site-footer-brand-copy">
          <p>Find your people. Make memories.</p>
        </div>
      </div>

      <p className="site-footer-wordmark">huddle</p>

      <div className="site-footer-bottom">
        <p>© 2026 Huddle. All rights reserved.</p>
        <div aria-label="Social profiles" className="site-footer-socials">
          <span aria-label="Instagram profile" role="img">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect height="18" rx="5" width="18" x="3" y="3" />
              <circle cx="12" cy="12" r="4" />
              <circle className="site-footer-social-dot" cx="18" cy="6" r="1" />
            </svg>
          </span>
          <span aria-label="X profile" role="img">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
  <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
</svg>
          </span>
        </div>
      </div>
    </footer>
  );
}
