import { Hero, Timeline, LatestArticles, FeaturedProjects, ScrollAnimations } from "@/components/home";
import { JsonLd, personJsonLd } from "@/components/seo/JsonLd";
import { readProfile } from "@/lib/admin/data";

export default function Home() {
  const profile = readProfile();

  return (
    <main className="flex-1">
      <JsonLd data={personJsonLd(profile)} />
      <ScrollAnimations />
      <Hero />

      <Timeline />

      {/* Divider */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <hr className="border-border" />
      </div>

      <LatestArticles />

      {/* Divider */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <hr className="border-border" />
      </div>

      <FeaturedProjects />
    </main>
  );
}
