import brand from "@/lib/brand.json";

/** 검색 결과와 공유 카드에 쓰는 기본값. 이름은 src/lib/brand.json 에서 읽는다. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: brand.name,
  title: `${brand.name} | 한옥 세 채에서 보내는 하룻밤`,
  description: "비 갠 마당과 달을 마주 보는 한옥 스테이. 밤마다의 값과 빈 방을 달력에서 보고 바로 예약을 신청하세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
