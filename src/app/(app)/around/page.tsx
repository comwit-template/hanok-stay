import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Around from "@/services/app/page/around";

export const metadata = buildMetadata({ title: "주변 안내", description: "솔숲길, 새벽 저수지, 돌담 찻집. 걸어서 만나는 동네를 약도로 보세요.", path: "/around" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Around />
    </Suspense>
  );
}
