import { Suspense } from "react";
import StaticToolDemo from "./static-tool-demo";
import Loading from "./loading";
export default async function Page() {
  return (
    <div className="p-6">
      <Suspense fallback={<Loading />}>
        <StaticToolDemo />
      </Suspense>
    </div>
  );
}
