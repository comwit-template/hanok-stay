import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Rooms from "@/services/app/page/rooms";

export const metadata = buildMetadata({ title: "객실", description: "온달, 반달, 초승. 한 마당에 앉은 한옥 세 채의 크기와 잠자리, 값을 비교해 보세요.", path: "/rooms" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Rooms />
    </Suspense>
  );
}
