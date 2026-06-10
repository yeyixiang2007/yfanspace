interface JsonLdProps {
  data: Record<string, unknown>;
}

/** Render a JSON-LD script tag for structured data. */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/** Generate Article JSON-LD for a blog post. */
export function articleJsonLd(post: {
  title: string;
  description: string;
  date: string;
  updated?: string;
  cover?: { src: string };
  slug: string;
  author?: string;
  tags?: string[];
}) {
  const SITE_URL = "https://yfanspace.com";

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    ...(post.updated && { dateModified: post.updated }),
    author: {
      "@type": "Person",
      name: post.author ?? "叶以翔",
      url: SITE_URL,
    },
    url: `${SITE_URL}/blog/${post.slug}`,
    ...(post.cover && { image: `${SITE_URL}${post.cover.src}` }),
    ...(post.tags && { keywords: post.tags.join(", ") }),
    publisher: {
      "@type": "Person",
      name: "叶以翔",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
  };
}

/** Generate CreativeWork JSON-LD for a portfolio project. */
export function projectJsonLd(project: {
  title: string;
  description: string;
  date: string;
  cover?: { src: string };
  slug: string;
  tags?: string[];
  links?: { github?: string; play?: string };
}) {
  const SITE_URL = "https://yfanspace.com";

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    dateCreated: project.date,
    url: `${SITE_URL}/portfolio/${project.slug}`,
    author: {
      "@type": "Person",
      name: "叶以翔",
      url: SITE_URL,
    },
    ...(project.cover && { image: `${SITE_URL}${project.cover.src}` }),
    ...(project.tags && { keywords: project.tags.join(", ") }),
    ...(project.links?.github && { codeRepository: project.links.github }),
  };
}

/** Generate Person JSON-LD for the about/home page. */
export function personJsonLd(profile: {
  name: string;
  role?: string;
  bio?: string;
  socialLinks?: { github?: string; email?: string };
}) {
  const SITE_URL = "https://yfanspace.com";

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    ...(profile.role && { jobTitle: profile.role }),
    ...(profile.bio && { description: profile.bio }),
    url: SITE_URL,
    ...(profile.socialLinks?.github && { sameAs: [profile.socialLinks.github] }),
    ...(profile.socialLinks?.email && { email: profile.socialLinks.email }),
  };
}
