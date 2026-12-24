/** Links above a page in the site structure: "industry/projects" → Home, Industry. */
export function breadcrumbs(slug: string): { label: string; href: string }[] {
  const parents = slug.split("/").slice(0, -1);
  return [
    { label: "Home", href: "/" },
    ...parents.map((part, i) => ({
      label: part.charAt(0).toUpperCase() + part.slice(1),
      href: `/${parents.slice(0, i + 1).join("/")}`,
    })),
  ];
}
