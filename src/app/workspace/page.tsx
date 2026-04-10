import { Suspense } from "react";

import { WorkspaceClient } from "@/components/workspace-client";
import { getProviderCatalog } from "@/lib/ai/catalog";

export default function WorkspacePage() {
  return (
    <Suspense fallback={null}>
      <WorkspaceClient providers={getProviderCatalog()} />
    </Suspense>
  );
}
