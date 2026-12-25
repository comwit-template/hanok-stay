import Link from "next/link";

import { BrandMark } from "@/lib/components/brand-mark";
import { Button } from "@/lib/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <BrandMark className="text-[2rem]" />
      <h1 className="mt-8 font-serif text-[2rem] leading-snug font-light text-balance">이 길에는 문이 없어요</h1>
      <Button asChild className="mt-8 h-12 px-7">
        <Link href="/">대문으로 돌아가기</Link>
      </Button>
    </main>
  );
}
