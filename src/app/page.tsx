import { HomePage } from "@/components/home-page";
import { getProviderCatalog } from "@/lib/ai/catalog";

export default function Page() {
  return <HomePage providers={getProviderCatalog()} />;
}
