import { getAllReleases } from "@/lib/releases";
import { HomeShowcaseClient } from "@/components/HomeShowcaseClient";

export default function Home() {
  const releases = getAllReleases();
  return <HomeShowcaseClient initialReleases={releases} />;
}
