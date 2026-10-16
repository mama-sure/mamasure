"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type BreadcrumbItem = {
  label: string;
  href: string;
};

const Breadcrumb: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
      <ol className="flex flex-wrap items-center space-x-2 space-y-1 text-[13px]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isActive = !isLast && item.href === pathname;

          return (
            <li key={index} className="flex items-center">
              {!isLast && (
                <span className="mx-1 text-gray-400">
                  {/* Using SVG for separator */}
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 5L5 9L9 5" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                  </svg>
                </span>
              )}
              {!isLast ? (
                <Link href={item.href} className={`${isActive ? "font-medium text-gray-900" : "hover:text-gray-900 transition-colors"}`}>
                  {item.label}
                </Link>
              ) : (
                <span className="text-gray-900">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
      
      {/* JSON-LD Schema for BreadcrumbList */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": items.map((item, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": item.label,
            "item": `https://www.mamasure.com${item.href}`
          }))
        })}
      </script>
    </nav>
  );
};

export default Breadcrumb;