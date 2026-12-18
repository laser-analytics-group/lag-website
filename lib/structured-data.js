// Structured data (schema.org JSON-LD) so search engines understand who we are.
// Used by src/_includes/base.njk through the "structuredData" filter.
export default function structuredData(page, d) {
  const { site, people, home } = d;
  const u = site.url;
  const groupId = u + "/#group";
  const strip = (o) => JSON.parse(JSON.stringify(o)); // drops undefined fields
  const pi = {
    "@type": "Person", "@id": u + "/people/#clemens-kaminski",
    name: "Clemens Kaminski", honorificPrefix: "Professor", honorificSuffix: "FREng",
    jobTitle: people.pi.titles && people.pi.titles[0], email: people.pi.email,
    image: people.pi.photo && u + people.pi.photo, url: u + "/people/",
    worksFor: { "@id": groupId },
  };
  let ld = null;
  if (page.url === "/") {
    ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "ResearchOrganization", "@id": groupId, name: site.name,
        alternateName: ["Kaminski Lab", "Kaminski Group"],
        url: u + "/", logo: u + "/assets/icons/apple-touch-icon.png",
        image: u + "/assets/images/home/home-banner-lab-life.jpg",
        email: site.email, description: home.lead, founder: { "@id": pi["@id"] },
        address: { "@type": "PostalAddress", streetAddress: site.department + ", Philippa Fawcett Drive",
          addressLocality: "Cambridge", postalCode: "CB3 0AS", addressCountry: "GB" },
        parentOrganization: { "@type": "CollegeOrUniversity", name: site.department + ", " + site.university, url: site.departmentUrl },
        knowsAbout: ["Super-resolution microscopy", "Fluorescence lifetime imaging (FLIM)", "Light-sheet microscopy",
          "Structured illumination microscopy", "Single-molecule localisation microscopy", "Live-cell imaging",
          "Neurodegeneration", "Biophotonics", "Optical sensing"] },
      pi,
      { "@type": "WebSite", "@id": u + "/#website", url: u + "/", name: site.name,
        publisher: { "@id": groupId }, inLanguage: "en-GB" },
    ] };
  } else if (page.url === "/people/") {
    const members = [pi];
    for (const g of people.groups || []) for (const m of g.members || []) members.push({
      "@type": "Person", name: m.name, jobTitle: m.role, description: m.expertise,
      email: m.email, image: m.photo ? u + m.photo : undefined, worksFor: { "@id": groupId } });
    ld = { "@context": "https://schema.org", "@type": "ProfilePage", url: u + "/people/",
      name: "People of the " + site.name, about: { "@type": "ResearchOrganization", "@id": groupId, name: site.name },
      mainEntity: { "@type": "ItemList", itemListElement: members.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: p })) } };
  } else if (page.url.startsWith("/news/") && page.url !== "/news/") {
    ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: d.title, description: d.summary,
      datePublished: page.date.toISOString(), image: u + (d.image || "/assets/images/home/home-banner-lab-life.jpg"),
      mainEntityOfPage: u + page.url,
      author: { "@type": "Organization", name: site.name, url: u + "/" },
      publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: u + "/assets/icons/apple-touch-icon.png" } } };
  }
  if (!ld) return "";
  return '<script type="application/ld+json">' + JSON.stringify(strip(ld)).replace(/</g, "\\u003c") + "</script>";
}
