import { FeatureGuard } from "@/components/layout/FeatureGuard";
import CreatePage from "@/features/article-wizard/pages/CreatePage";

export default function Page() {
  return (
    <FeatureGuard feature="article-wizard">
      <CreatePage />
    </FeatureGuard>
  );
}
