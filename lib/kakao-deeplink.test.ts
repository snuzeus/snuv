import { describe, it, expect } from "vitest";
import { buildKakaoTLink, buildKakaoTWebLink } from "./kakao-deeplink";

describe("buildKakaoTLink", () => {
  it("sillim2: kakaomap:// 딥링크 형식 반환", () => {
    const url = buildKakaoTLink("sillim2");
    expect(url).toMatch(/^kakaomap:\/\/route\?/);
    expect(url).toContain("sp=37.458,126.9516");
    expect(url).toContain("ep=37.4811,126.9527");
    expect(url).toContain("by=CAR");
  });

  it("nakseong4: 낙성대역 좌표 포함", () => {
    const url = buildKakaoTLink("nakseong4");
    expect(url).toContain("ep=37.475,126.964");
  });

  it("sinseong: 신성초 좌표 포함", () => {
    const url = buildKakaoTLink("sinseong");
    expect(url).toContain("ep=37.4692,126.9542");
  });
});

describe("buildKakaoTWebLink", () => {
  it("https://map.kakao.com 으로 시작", () => {
    const url = buildKakaoTWebLink("sillim2");
    expect(url).toMatch(/^https:\/\/map\.kakao\.com/);
  });

  it("목적지 이름이 URL 인코딩되어 포함", () => {
    const url = buildKakaoTWebLink("sillim2");
    expect(url).toContain(encodeURIComponent("서울대입구역 2번출구"));
  });
});
