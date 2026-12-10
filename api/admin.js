const pageSeo = require("../lib/seo");
const companyHub = require("../lib/company-hub");
const crypto = require("crypto");
const caseVideo = require('../lib/case-video');
const OWNER_REPO = () => {
  const raw = process.env.GITHUB_REPO || "";
  const [owner, repo] = raw.split("/");
  return { owner, repo };
};
const BRANCH = () => process.env.GITHUB_BRANCH || "main";
// Keep failed GitHub requests from consuming the whole Vercel function window.
const GITHUB_REQUEST_TIMEOUT_MS = 12000;
// Publishing regenerates many regional hub pages.  A small pool is faster than
// serial blob uploads, without creating enough requests to trigger GitHub's
// secondary rate limits.
const GITHUB_BLOB_CONCURRENCY = 6;
const DOMAIN = "https://shillaplumbing.kr";
const BUSINESS = {
  name: "신라건축설비",
  address: "서울 서초구 반포동 703-12",
  phone: "1877-0558",
  phoneHref: "18770558",
  hours: "24시간 연중무휴",
  mapShare: "https://maps.app.goo.gl/ojkHvdA8wFKuHzH18?g_st=ac",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m5!3m3!1m2!1s0x357ca38253f7b64f%3A0xd50e7582734fe5c7!2z7Iug65286rG07LaV7ISk67mEIO2VmOyImOq1rOunie2emCDriITsiJjtg5Dsp4Ag67Cw6rSA6rO17IKs7KCE66y4IOuzgOq4sOunie2emCDsi7HtgazrjIDrp4ntnpg!5e0!3m2!1sko!2skr!4v1787122302967!5m2!1sko!2skr",
  reviewUrl: "https://g.page/r/CcflT3OCdQ7VEAI/review",
};
const INDEXNOW_KEY = "7dd96f0ce8412a761700b09f320dc453";
const SEOUL_AREAS = [
  "강남구",
  "강동구",
  "강북구",
  "강서구",
  "관악구",
  "광진구",
  "구로구",
  "금천구",
  "노원구",
  "도봉구",
  "동대문구",
  "동작구",
  "마포구",
  "서대문구",
  "서초구",
  "성동구",
  "성북구",
  "송파구",
  "양천구",
  "영등포구",
  "용산구",
  "은평구",
  "종로구",
  "중구",
  "중랑구",
];
const GYEONGGI_AREAS = [
  "수원시",
  "용인시",
  "고양시",
  "화성시",
  "성남시",
  "부천시",
  "남양주시",
  "안산시",
  "평택시",
  "안양시",
  "시흥시",
  "파주시",
  "김포시",
  "의정부시",
  "광주시",
  "하남시",
  "광명시",
  "군포시",
  "양주시",
  "오산시",
  "이천시",
  "안성시",
  "구리시",
  "의왕시",
  "포천시",
  "양평군",
  "여주시",
  "동두천시",
  "과천시",
  "가평군",
  "연천군",
];
const districtSlugs = {
  강남구: "gangnam",
  강동구: "gangdong",
  강북구: "gangbuk",
  강서구: "gangseo",
  관악구: "gwanak",
  광진구: "gwangjin",
  구로구: "guro",
  금천구: "geumcheon",
  노원구: "nowon",
  도봉구: "dobong",
  동대문구: "dongdaemun",
  동작구: "dongjak",
  마포구: "mapo",
  서대문구: "seodaemun",
  서초구: "seocho",
  성동구: "seongdong",
  성북구: "seongbuk",
  송파구: "songpa",
  양천구: "yangcheon",
  영등포구: "yeongdeungpo",
  용산구: "yongsan",
  은평구: "eunpyeong",
  종로구: "jongno",
  중구: "jung",
  중랑구: "jungnang",
  수원시: "suwon",
  용인시: "yongin",
  고양시: "goyang",
  화성시: "hwaseong",
  성남시: "seongnam",
  부천시: "bucheon",
  남양주시: "namyangju",
  안산시: "ansan",
  평택시: "pyeongtaek",
  안양시: "anyang",
  시흥시: "siheung",
  파주시: "paju",
  김포시: "gimpo",
  의정부시: "uijeongbu",
  광주시: "gwangju",
  하남시: "hanam",
  광명시: "gwangmyeong",
  군포시: "gunpo",
  양주시: "yangju",
  오산시: "osan",
  이천시: "icheon",
  안성시: "anseong",
  구리시: "guri",
  의왕시: "uiwang",
  포천시: "pocheon",
  양평군: "yangpyeong",
  여주시: "yeoju",
  동두천시: "dongducheon",
  과천시: "gwacheon",
  가평군: "gapyeong",
  연천군: "yeoncheon",
};

const GYEONGGI_CHILD_TO_CITY = {
  "수지구": "용인시",
  "단원구": "안산시",
  "상록구": "안산시",
};
function canonicalDistrict(district = "") {
  return districtResolver.resolve(district)?.district || String(district).trim();
}
function parentCityForDistrict(district = "") {
  const m = String(district).match(/^(.+?시)\s+(.+구)$/);
  if (m) return m[1];
  return GYEONGGI_CHILD_TO_CITY[district] || "";
}
function childDistrictLabel(district = "") {
  const m = String(district).match(/^(.+?시)\s+(.+구)$/);
  return m ? m[2] : district;
}
function topAreaForDistrict(district = "") {
  return parentCityForDistrict(district) || district;
}
function topAreaSlug(area = "") {
  return districtSlugs[area] || districtSlugFor(area);
}
const serviceNames = {
  "toilet-clog": "변기막힘",
  "sink-clog": "싱크대막힘",
  "drain-clog": "하수구막힘",
  "high-pressure-cleaning": "고압세척",
  "leak-detection": "누수탐지",
  "pipe-work": "배관공사",
  odor: "하수구악취",
};

const CORE_SERVICE_SEO = {
  "toilet-clog": { intent: "변기뚫는업체", title: "변기막힘·변기뚫는업체", symptoms: "물이 천천히 내려가거나 수위가 차오르는 막힘, 물이 안 내려가는 증상, 이물질 막힘, 반복 막힘, 변기 역류", causes: "물티슈·청소포·음식물·플라스틱 같은 생활 이물질, 변기 트랩 걸림, 하부 오수관 막힘", methods: "석션·에어건·내시경 점검·변기 탈거와 오수관 확인", related: "변기막힘 원인·변기역류·변기 물 안내려감·변기 이물질·반복되는 변기막힘·변기 탈거·오수관 막힘" },
  "sink-clog": { intent: "싱크대뚫는업체", title: "싱크대막힘·싱크대뚫는업체", symptoms: "물이 천천히 빠지는 증상, 싱크대 물이 안 내려가는 증상, 싱크대 역류, 악취와 반복 막힘", causes: "기름때·슬러지·음식물 찌꺼기 축적, 주방 배수관 내부 오염과 배관 구간 막힘", methods: "석션·샤프트·배관내시경 점검과 배관 스케일링", related: "싱크대막힘 원인·싱크대역류·싱크대 물 안내려감·주방 배수구 막힘·기름때 막힘·배수관 청소·반복되는 싱크대막힘" },
  "drain-clog": { intent: "하수구뚫는업체", title: "하수구막힘·하수구뚫는업체", symptoms: "바닥 배수구 역류, 물이 잘 빠지지 않는 하수구, 여러 배수구의 동시 막힘, 악취와 반복되는 배수 불량", causes: "기름 슬러지·생활 오염물 축적, 배관 내부 스케일, 오수관·공용배관 구간의 막힘", methods: "배관내시경·샤프트·석션·고압세척과 공용배관 점검", related: "하수구막힘 원인·하수구역류·바닥 배수구 막힘·하수구 물 안내려감·배관막힘·오수관 막힘·공용배관 막힘·고압세척" },
};
function serviceLabel(key) { return CORE_SERVICE_SEO[key]?.title || serviceNames[key] || key; }

const REGION_INFO = {
  seoul: { name: "서울", title: "서울특별시" },
  gyeonggi: { name: "경기", title: "경기도" },
  incheon: { name: "인천", title: "인천광역시" },
};
// Include historical names for older case records and the July 2026 districts.
const INCHEON_AREAS = ["부평구", "계양구", "남동구", "미추홀구", "연수구", "서구", "동구", "중구", "강화군", "옹진군", "제물포구", "영종구", "검단구"];
const districtResolver = require("../lib/districts").createDistrictResolver(SEOUL_AREAS, GYEONGGI_AREAS, INCHEON_AREAS);
function regionForDistrict(district = "") {
  const result = districtResolver.resolve(district);
  if (!result) throw new Error(`등록된 지역을 확인해주세요: ${district}`);
  return result.region;
}
function districtSlugFor(district = "") {
  district = canonicalDistrict(district);
  return districtSlugs[district] || slug(district) || "service-area";
}
const serviceQuestions = {
  "toilet-clog": [
    ["변기막힘은 왜 반복되나요?", "변기 내부 이물질뿐 아니라 하부 오수관 막힘이나 배관 상태 때문에 반복될 수 있습니다. 같은 변기막힘이 재발하면 막힌 위치와 원인을 다시 확인하는 것이 중요합니다."],
    ["변기 물이 안 내려가거나 역류하면 변기뚫는업체를 불러야 하나요?", "물이 천천히 내려가거나 수위가 차오르고 변기역류가 반복되면 단순 뚫어뻥보다 전문 장비 점검이 필요한 경우가 있습니다. 현장에서는 증상과 배관 구조를 먼저 확인합니다."],
    ["변기 이물질 막힘은 변기를 탈거해야 하나요?", "물티슈·청소포·플라스틱·음식물처럼 변기 트랩에 걸린 이물질은 위치에 따라 변기 탈거가 필요할 수 있습니다. 무조건 탈거하지 않고 먼저 막힘 위치를 판단합니다."],
    ["변기뚫는업체는 어떤 장비로 작업하나요?", "현장 상태에 따라 석션, 에어건, 배관내시경, 변기 탈거 등을 사용합니다. 하부 오수관 문제라면 변기만 뚫는 작업보다 배관 구간 확인이 중요합니다."],
    ["변기막힘 비용은 어떻게 정해지나요?", "단순 관통인지, 이물질 제거와 변기 탈거가 필요한지, 오수관이나 공용배관 작업이 필요한지에 따라 달라집니다. 추가 장비나 작업이 필요하면 진행 전에 범위와 비용을 안내합니다."],
    ["변기에서 냄새가 나거나 물이 자주 차오르는 것도 막힘과 관련 있나요?", "악취나 수위 이상이 항상 막힘 때문인 것은 아니지만 배수 불량, 오수관 상태, 연결부 문제와 함께 나타날 수 있습니다. 반복되면 현장 점검으로 원인을 구분해야 합니다."],
  ],
  "sink-clog": [
    ["싱크대막힘은 왜 반복되나요?", "주방 배수관 내부에 기름때·슬러지·음식물 찌꺼기가 누적되거나 배관 구배와 긴 횡주관 때문에 반복될 수 있습니다. 단순 관통 후 다시 막힌다면 배수관 내부 상태를 확인하는 것이 좋습니다."],
    ["싱크대 물이 안 내려가거나 역류하면 싱크대뚫는업체를 불러야 하나요?", "물이 천천히 빠지거나 싱크대역류가 반복되면 배수구 입구보다 안쪽 주방 배관에 막힘이 있을 수 있습니다. 현장에서는 배수 상태와 막힌 구간을 확인한 뒤 작업 방법을 정합니다."],
    ["싱크대 기름때 막힘은 약품으로 해결되나요?", "가벼운 오염은 일시적으로 나아질 수 있지만 굳은 기름 슬러지와 배관 내부 스케일은 약품만으로 충분히 제거되지 않는 경우가 있습니다. 반복 막힘은 장비를 이용한 배관 청소가 필요할 수 있습니다."],
    ["싱크대뚫는업체는 어떤 장비로 작업하나요?", "막힘 위치와 배관 상태에 따라 석션, 샤프트, 배관내시경, 배관 스케일링 장비 등을 사용합니다. 필요한 장비는 현장 진단 후 결정합니다."],
    ["싱크대막힘 비용은 어떻게 정해지나요?", "막힘 구간의 길이와 오염 정도, 석션·샤프트·내시경 등 장비 투입 범위에 따라 달라질 수 있습니다. 작업 전 예상 범위와 추가 비용 조건을 먼저 안내합니다."],
    ["싱크대 악취도 배수관 막힘과 관련 있나요?", "기름 슬러지와 음식물 오염이 배수관 내부에 쌓이면 배수 불량과 함께 악취가 나타날 수 있습니다. 다만 트랩이나 연결부 문제도 있어 현장 상태를 함께 확인해야 합니다."],
  ],
  "drain-clog": [
    ["하수구막힘은 왜 반복되나요?", "배관 내부 기름 슬러지·생활 오염물·스케일이 충분히 제거되지 않았거나 오수관·공용배관 구간에 문제가 있으면 반복될 수 있습니다. 재발 시 막힌 위치와 배관 상태를 함께 확인합니다."],
    ["하수구가 역류하거나 물이 안 내려가면 하수구뚫는업체를 불러야 하나요?", "바닥 배수구가 역류하거나 여러 배수구에서 동시에 물이 빠지지 않으면 단순 배수구 막힘보다 깊은 배관이나 공용배관 문제일 수 있습니다. 전문 장비로 원인 구간을 확인하는 것이 좋습니다."],
    ["여러 배수구가 동시에 막히면 공용배관이나 오수관 문제인가요?", "동시에 여러 곳에서 배수 불량과 역류가 발생하면 메인배관·오수관·공용배관을 의심할 수 있지만 건물 구조마다 다릅니다. 배관내시경과 현장 진단으로 구간을 구분합니다."],
    ["하수구뚫는업체는 어떤 장비로 작업하나요?", "현장에 따라 샤프트, 석션, 배관내시경, 고압세척 장비 등을 사용합니다. 단순 관통이 필요한지 배관 내부 세척까지 필요한지는 오염 상태와 막힘 원인에 따라 판단합니다."],
    ["하수구 고압세척은 언제 필요한가요?", "기름 슬러지나 배관 내부 오염이 넓게 쌓여 반복 막힘이 생기는 경우 고압세척이 효과적일 수 있습니다. 모든 하수구막힘에 고압세척을 적용하는 것은 아니며 먼저 배관 상태를 확인합니다."],
    ["하수구막힘 비용은 어떻게 정해지나요?", "막힌 위치, 배관 길이와 구경, 공용배관 여부, 내시경·샤프트·고압세척 등 장비 투입 범위에 따라 달라집니다. 추가 작업이 필요한 경우 진행 전에 범위와 비용을 안내합니다."],
  ],
  "high-pressure-cleaning": [
    ["고압세척은 어떤 경우에 필요한가요?", "배관 내부에 슬러지와 오염물이 넓게 누적돼 반복 막힘이 발생하는 경우 검토합니다."],
    ["배관내시경도 함께 사용하나요?", "필요한 경우 세척 전후 배관 내부 상태와 원인 구간 확인에 활용합니다."],
    ["작업 범위와 비용은 어떻게 정하나요?", "배관 길이와 구경, 접근 위치, 오염 상태를 확인한 뒤 안내합니다."],
  ],
  "leak-detection": [
    ["누수탐지는 어떤 장비로 진행하나요?", "현장 증상과 배관 구조에 맞춰 필요한 탐지 장비를 선택합니다."],
    ["탐지 후 공사비는 별도인가요?", "탐지와 보수 범위가 달라질 수 있어 작업 전에 각각의 범위를 안내합니다."],
    ["보험 제출 자료를 받을 수 있나요?", "현장 조건과 요청 자료를 확인한 뒤 가능한 범위를 안내합니다."],
  ],
  "pipe-work": [
    ["공사 전에 견적을 받을 수 있나요?", "현장 구조와 필요한 공사 범위를 확인한 뒤 견적을 안내합니다."],
    ["추가 공사가 생기면 바로 진행하나요?", "추가 범위가 필요한 경우 고객에게 먼저 설명하고 동의 후 진행합니다."],
    ["작업 후 A/S는 어떻게 되나요?", "작업 범위와 원인에 따라 사후 점검 기준을 안내합니다."],
  ],
  odor: [
    ["하수구 악취는 막힘과 관련 있나요?", "배수 불량과 오염물 축적이 악취와 함께 나타날 수 있지만 트랩이나 연결부 등 다른 원인도 확인해야 합니다."],
    ["악취 점검에도 내시경을 사용하나요?", "필요한 경우 배관 내부 상태를 확인하는 데 활용할 수 있습니다."],
    ["점검 전 비용을 알 수 있나요?", "증상과 현장 조건을 확인한 뒤 예상 점검 범위를 안내합니다."],
  ],
};
function json(res, status, data) {
  res
    .status(status)
    .setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}
function auth(req) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const actual = String(req.headers["x-admin-password"] || "");
  if (!expected || !actual) return false;
  const a = Buffer.from(expected),
    b = Buffer.from(actual);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function missing() {
  return ["ADMIN_PASSWORD", "GITHUB_TOKEN", "GITHUB_REPO"].filter(
    (k) => !process.env[k],
  );
}
function esc(v = "") {
  return String(v).replace(
    /[&<>'"]/g,
    (s) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        s
      ],
  );
}
function text(v = "") {
  return esc(v).replace(/\r?\n/g, "<br>");
}
function closingHtml(value) {
  const lines = String(value ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const headings = ["자가진단 및 초기대응", "직접 할 수 있는 해결 팁", "예방법"];
  const start = lines.indexOf(headings[0]);
  if (start < 0 || lines.length - start !== 12) return `<p>${text(value)}</p>`;

  const sections = [];
  for (const [index, heading] of headings.entries()) {
    const offset = start + index * 4;
    const items = lines.slice(offset + 1, offset + 4);
    if (lines[offset] !== heading || items.some((item, number) => !item.startsWith(`${number + 1}. `))) {
      return `<p>${text(value)}</p>`;
    }
    const list = items.map((item) => `<li>${esc(item.slice(3))}</li>`).join("");
    sections.push(`<h3>${heading}</h3><ol>${list}</ol>`);
  }
  const intro = lines.slice(0, start).join("\n");
  return (intro ? `<p>${text(intro)}</p>` : "") + sections.join("");
}
function slug(v = "") {
  return String(v)
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}
function safePath(p = "") {
  return String(p)
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.\./g, "");
}
async function gh(path, options = {}) {
  const { owner, repo } = OWNER_REPO();
  if (!owner || !repo)
    throw new Error("GITHUB_REPO 환경변수 형식은 소유자/저장소입니다.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GITHUB_REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}${path}`,
      {
        ...options,
        signal: controller.signal,
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "shilla-admin",
          ...(options.headers || {}),
        },
      },
    );
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`GitHub 오류 ${res.status}: ${body.slice(0, 240)}`);
    }
    return res.status === 204 ? null : res.json();
  } catch (error) {
    if (controller.signal.aborted)
      throw new Error("GitHub 요청 시간이 초과되었습니다. 토큰과 저장소 연결 상태를 확인해주세요.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
async function getFile(path) {
  try {
    const d = await gh(
      `/contents/${encodeURI(path)}?ref=${encodeURIComponent(BRANCH())}`,
    );
    if (d.encoding === "base64" && typeof d.content === "string" && d.content.length > 0)
      return Buffer.from(d.content, "base64").toString("utf8");
    // The Contents endpoint omits inline content for files larger than 1 MB.
    if (typeof d.sha !== "string" || !/^[0-9a-f]{40}$/.test(d.sha))
      throw new Error("GitHub 파일 내용을 읽을 수 없습니다: " + path);
    const blob = await gh("/git/blobs/" + d.sha);
    if (blob.encoding !== "base64" || typeof blob.content !== "string")
      throw new Error("GitHub 파일 내용을 읽을 수 없습니다: " + path);
    return Buffer.from(blob.content, "base64").toString("utf8");
  } catch (e) {
    if (String(e.message).includes("GitHub 오류 404")) return null;
    throw e;
  }
}
async function registry() {
  try {
    const raw = await getFile("content/admin-cases.json");
    return JSON.parse(raw).map(c => ({ ...c, district: canonicalDistrict(c.district) }));
  } catch {
    throw new Error("현장사례 목록을 읽을 수 없습니다. 기존 사례 보호를 위해 게시를 중단했습니다.");
  }
}
async function commitFiles(files, message) {
  const branch = BRANCH();
  const ref = await gh(`/git/ref/heads/${encodeURIComponent(branch)}`);
  const parentSha = ref.object.sha;
  const parent = await gh(`/git/commits/${parentSha}`);
  const entries = await mapWithConcurrency(
    files,
    GITHUB_BLOB_CONCURRENCY,
    async (f) => {
    if (f.delete) {
      return { path: f.path, mode: "100644", type: "blob", sha: null };
    }
    const blob = await gh("/git/blobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: f.base64
          ? f.content
          : Buffer.from(f.content, "utf8").toString("base64"),
        encoding: "base64",
      }),
    });
    return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
  },
  );
  const tree = await gh("/git/trees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ base_tree: parent.tree.sha, tree: entries }),
  });
  const commit = await gh("/git/commits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, tree: tree.sha, parents: [parentSha] }),
  });
  await gh(`/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
  return commit.sha;
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await worker(items[index], index);
      }
    },
  );
  await Promise.all(workers);
  return results;
}
function normalize(c, cases = []) {
  const allowed = Object.keys(serviceNames);
  const existing = cases.find(x => x.path === safePath(c.originalPath));
  const thumbnailDistrictInput = c.district;
  c.district = districtResolver.validate(c.district, existing?.district).district;
  for (const k of [
    "date",
    "service",
    "district",
    "title",
    "summary",
    "symptom",
    "cause",
    "equipment",
    "result",
    "intro",
    "step1",
    "step2",
    "closing",
    "caption1",
    "caption2",
  ]) {
    c[k] = String(c[k] || "").trim();
    if (!c[k]) throw new Error(`${k} 항목을 입력해주세요.`);
  }
  if (!allowed.includes(c.service))
    throw new Error("지원하지 않는 서비스입니다.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.date))
    throw new Error("게시일 형식이 올바르지 않습니다.");
  if (existing) {
    if (existing.sectionHeadings) c.sectionHeadings = existing.sectionHeadings;
    if (existing.caseFaq) c.caseFaq = existing.caseFaq;
    if (existing.sourceCaseId) c.sourceCaseId = existing.sourceCaseId;
    if (existing.intentKeyword) c.intentKeyword = existing.intentKeyword;
    const unchanged = ["title", "summary", "district", "neighborhood", "service"].every(k => c[k] === existing[k]);
    if (unchanged) {
      c.seoTitle = existing.seoTitle;
      c.seoDescription = existing.seoDescription;
    } else {
      delete c.seoTitle;
      delete c.seoDescription;
    }
  }
  c.tags = require("../lib/case-tags").normalize(c.tags === undefined ? existing?.tags : c.tags);
  caseVideo.normalize(c, existing);
  delete c.cover;
  if (c.coverImage) {
    const img = c.coverImage;
    const bytes = typeof img.data === "string" ? Buffer.from(img.data, "base64") : Buffer.alloc(0);
    if (typeof img.data !== "string" || img.data.length > 2100000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(img.data) ||
        bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP" ||
        !Number.isInteger(img.width) || !Number.isInteger(img.height) ||
        img.width < 1 || img.height < 1 || img.width > 1600 || img.height > 1600)
      throw new Error("문구형 대표사진 형식이나 크기를 확인해주세요.");
    c.cover = { name: [c.district, c.neighborhood, serviceNames[c.service], "대표사진", "신라건축설비"].map(value => slug(value)).filter(Boolean).join("-") + ".webp", width: img.width, height: img.height };
  } else if (!c.removeCover && existing?.cover) c.cover = existing.cover;
  const modes = ["photo1", "photo2", "cover", "generated"];
  const previousMode = existing?.representativeMode || (existing?.thumbnail ? "generated" : Number(existing?.thumbnailIndex) === 1 ? "photo2" : "photo1");
  c.representativeMode = c.representativeMode || (existing ? previousMode : c.cover ? "cover" : "generated");
  if (c.representativeMode === "cover" && !c.cover) c.representativeMode = "generated";
  if (!modes.includes(c.representativeMode)) throw new Error("대표 이미지를 선택해주세요.");
  c.thumbnailIndex = c.representativeMode === "photo2" ? 1 : 0;
  c.neighborhood = String(c.neighborhood || "").trim();
  c.thumbnailRegion = String(c.thumbnailRegion || "").trim().slice(0,40);
  delete c.thumbnail;
  if (c.thumbnailImage) {
    const img = c.thumbnailImage;
    if (typeof img.data !== "string" || img.data.length > 2000000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(img.data))
      throw new Error("썸네일 이미지 형식이나 크기를 확인해주세요.");
    const bytes = Buffer.from(img.data, "base64");
    if (bytes.length < 24 || bytes.subarray(0,8).toString("hex") !== "89504e470d0a1a0a" || bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 1200)
      throw new Error("1200px PNG 썸네일이 필요합니다.");
    const thumbnailLocation = require("../lib/case-thumbnail").region(
      thumbnailDistrictInput, c.neighborhood, c.thumbnailRegion
    );
    const thumbnailStem = [thumbnailLocation, serviceNames[c.service], "신라건축설비"]
      .join("-").normalize("NFC").replace(/[^가-힣a-zA-Z0-9-]+/g, "-")
      .replace(/-+/g, "-").replace(/^-|-$/g, "");
    c.thumbnail = { name: thumbnailStem + ".png", width: 1200, height: 1200 };
  } else if (existing?.thumbnail) {
    throw new Error("관리자 페이지를 새로고침한 뒤 썸네일을 다시 생성해주세요.");
  }
  if (c.representativeMode === "generated" && !c.thumbnail) throw new Error("자동 썸네일을 다시 생성해주세요.");
  return c;
}
function representativeImage(c) {
  const mode = c.representativeMode || (c.thumbnail ? "generated" : Number(c.thumbnailIndex) === 1 ? "photo2" : "photo1");
  if (mode === "cover" && c.cover) return c.cover;
  return mode === "generated" && c.thumbnail ? c.thumbnail : c.photos[mode === "photo2" ? 1 : 0];
}
function makeIdentity(c, cases) {
  // Preserve existing public case URLs and photo locations when a district label is corrected.
  const existing = cases.find(x => x.path === safePath(c.originalPath));
  if (existing) return { districtSlug: existing.path.split("/")[0], id: existing.path.split("/").pop(), path: existing.path };
  const districtSlug =
    districtSlugs[c.district] || slug(c.district) || "service-area";
  const base = `${districtSlug}-${c.service}`;
  let id = String(c.originalPath || "")
    .split("/")
    .pop();
  if (!id) {
    let n = 1;
    while (
      cases.some(
        (x) =>
          x.path ===
          `${districtSlug}/${c.service}/${base}-${String(n).padStart(3, "0")}`,
      )
    )
      n++;
    id = `${base}-${String(n).padStart(3, "0")}`;
  }
  return { districtSlug, id, path: `${districtSlug}/${c.service}/${id}` };
}
function imageNames(c) {
  const local = [c.district, c.neighborhood, serviceNames[c.service] || c.service].map(value => slug(value)).filter(Boolean).join("-") || "field";
  return [1, 2].map(index => `${local}-현장사진-${String(index).padStart(2, "0")}-신라건축설비.webp`);
}
function regionBlock(c) {
  const service = serviceNames[c.service];
  return `<section class="service-areas"><h2>${esc(service)} 서울·경기 출동지역</h2><p>신라건축설비는 ${esc(c.district)} ${esc(c.neighborhood)} 현장을 포함해 서울 25개 구와 경기도 31개 시·군의 배관 문제를 상담합니다. 현장 거리와 기사 배정 상황에 따라 출동 가능 여부를 먼저 안내드립니다.</p><h3>서울 전 지역</h3><p class="area-list">${SEOUL_AREAS.map(esc).join(" · ")}</p><h3>경기도 주요 출동지역</h3><p class="area-list">${GYEONGGI_AREAS.map(esc).join(" · ")}</p></section>`;
}
function businessBlock() {
  const mapUrl = BUSINESS.mapShare,
    reviewUrl = process.env.GOOGLE_REVIEW_URL || BUSINESS.reviewUrl,
    directions = BUSINESS.mapShare;
  return `<section class="google-business"><h2>신라건축설비 위치·상담 안내</h2><div class="business-grid"><div class="map-frame"><iframe src="${esc(BUSINESS.mapEmbed)}" title="신라건축설비 Google 지도" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="business-info"><h3>${BUSINESS.name}</h3><dl><div><dt>주소</dt><dd>${BUSINESS.address}</dd></div><div><dt>영업시간</dt><dd>${BUSINESS.hours}</dd></div><div><dt>대표번호</dt><dd><a href="tel:${BUSINESS.phoneHref}">${BUSINESS.phone}</a></dd></div></dl><div class="business-actions"><a href="${esc(mapUrl)}" target="_blank" rel="noopener">Google 지도 프로필</a><a href="${esc(reviewUrl)}" target="_blank" rel="noopener">Google 리뷰 작성</a><a href="${esc(directions)}" target="_blank" rel="noopener">길찾기</a><a class="call" href="tel:${BUSINESS.phoneHref}">대표번호 전화</a></div></div></div></section>`;
}
function article(c) {
  const service = serviceNames[c.service],
    url = `${DOMAIN}/${c.path}/`,
    imgs = c.photos.map((p) => `${url}${p.name}`),
    thumbIndex = Number(c.thumbnailIndex) === 1 ? 1 : 0,
    thumb = `${url}${representativeImage(c).name}`;
  const { title, description: desc } = pageSeo.caseMetadata(c);
  const baseFaq = serviceQuestions[c.service] || serviceQuestions["pipe-work"];
  const faq = c.caseFaq || baseFaq.map(([question, answer], index) => [
    question,
    index === 0
      ? (c.service === "sink-clog" ? `${answer} 이번 ${c.district} ${c.neighborhood} 현장에서 확인한 원인은 다음과 같습니다. ${c.cause}` : `${c.district} ${c.neighborhood} 현장처럼 ${c.symptom} 증상은 원인이 현장마다 다를 수 있습니다. ${answer}`)
      : answer,
  ]);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description: desc,
        image: [...new Set([thumb, ...imgs])],
        author: { "@id": `${DOMAIN}/#business` },
        publisher: { "@id": `${DOMAIN}/#business` },
        mainEntityOfPage: url,
        datePublished: c.date,
        dateModified: new Date().toISOString().slice(0, 10),
      },
      {
        "@type": "Plumber",
        "@id": `${DOMAIN}/#business`,
        name: BUSINESS.name,
        url: DOMAIN,
        telephone: BUSINESS.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: "반포동 703-12",
          addressLocality: "서초구",
          addressRegion: "서울특별시",
          addressCountry: "KR",
        },
        openingHours: "Mo-Su 00:00-23:59",
        areaServed: [...SEOUL_AREAS, ...GYEONGGI_AREAS],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return companyHub.addCompanyGuideLink(`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" title="신라건축설비 현장기록 RSS" href="${DOMAIN}/rss.xml">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${thumb}"><meta property="og:url" content="${url}">
<link rel="stylesheet" href="../../../field-notes/styles.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script></head>
<body><header class="topbar"><div class="wrap">${require("../lib/case-header-actions").render('<a class="brand" href="../../../">신라건축설비</a>')}<nav class="nav-actions" aria-label="페이지 이동"><a class="home-link primary" href="../../../">홈으로</a><a class="home-link" href="../../../field-notes/">현장기록 전체보기</a></nav></div></header><main>
<section class="hero"><div class="wrap"><p class="eyebrow">${[c.district,c.neighborhood,service].filter(Boolean).map(esc).join(' · ')}</p><h1>${esc(title.replace(/ 신라건축설비$/, ""))}</h1><p>${esc(desc)}</p></div></section>
<div class="wrap breadcrumbs"><a href="../../../">홈</a> › <a href="../../../field-notes/">현장기록</a> › <a href="../../../${regionForDistrict(c.district)}/">${esc(REGION_INFO[regionForDistrict(c.district)].name)}</a> › <a href="../../../${districtSlugFor(c.district)}/">${esc(c.district)}</a> › <a href="../../../${districtSlugFor(c.district)}/${c.service}/">${esc(service)}</a> › ${esc(c.neighborhood)}</div>
<div class="wrap"><dl class="summary"><div><dt>지역</dt><dd>${esc(c.district)} ${esc(c.neighborhood)}</dd></div><div><dt>증상</dt><dd>${esc(c.symptom)}</dd></div><div><dt>확인 원인</dt><dd>${esc(c.cause)}</dd></div><div><dt>작업 방법</dt><dd>${esc(c.equipment)}</dd></div></dl></div>
${require("../lib/case-engagement").render()}
<div class="wrap content"><article class="article">
<section data-case-body="intro"><h2>${esc(c.sectionHeadings?.[0] || `${c.district} ${c.neighborhood} ${service}, 현장 도착 후 진단`)}</h2><p>${text(c.intro)}</p></section>
<section data-case-body="step1"><h2>${esc(c.sectionHeadings?.[1] || '1단계: 증상 확인과 필요한 장비 작업')}</h2><p>${text(c.step1)}</p><figure class="article-image"><img src="${esc(c.photos[0].name)}" width="${c.photos[0].width}" height="${c.photos[0].height}" loading="lazy" alt="${esc(`${c.district} ${c.neighborhood} ${service} ${c.caption1}`)}"><figcaption>${esc(c.caption1)}</figcaption></figure></section>
<section data-case-body="step2"><h2>${esc(c.sectionHeadings?.[2] || '2단계: 원인 구간 처리와 정상 작동 확인')}</h2><p>${text(c.step2)}</p><figure class="article-image"><img src="${esc(c.photos[1].name)}" width="${c.photos[1].width}" height="${c.photos[1].height}" loading="lazy" alt="${esc(`${c.district} ${c.neighborhood} ${service} ${c.caption2}`)}"><figcaption>${esc(c.caption2)}</figcaption></figure></section>
<section class="result" data-case-body="closing"><h2>${esc(c.sectionHeadings?.[3] || '작업 결과와 재발 방지 안내')}</h2>${closingHtml(c.closing)}<p><strong>최종 조치:</strong> ${esc(c.result)}</p></section>
${caseVideo.render(c, esc)}
<section><h2>현장 방문 전 확인하는 비용과 작업 범위</h2><p>신라건축설비는 현장 증상과 배관 구조를 확인한 뒤 필요한 작업과 예상 비용을 안내합니다. 단순 관통으로 해결되는지, 배관내시경·석션·고압세척 또는 ${c.service === "toilet-clog" ? "변기 탈거" : "추가 장비"}가 필요한지는 현장 상태에 따라 달라집니다. 출장비와 야간 작업비, 추가 장비 비용이 발생할 수 있는 경우 작업 전에 먼저 설명하고 동의를 받은 범위에서 진행합니다.</p></section>
<section><h2>업체를 선택할 때 확인할 사항</h2><p>무조건적인 ‘0원’ 표현보다 실제 작업 범위, 추가 비용 조건, 사용 장비와 사후 대응 기준을 확인하는 것이 중요합니다. 해결되지 않았을 때의 비용 기준과 작업 후 동일 증상 발생 시 점검 범위를 사전에 문의해두면 불필요한 분쟁을 줄일 수 있습니다.</p></section>
${c.thumbnail ? `<figure class="case-thumbnail-body" style="max-width:520px;margin:28px auto"><img src="${esc(c.thumbnail.name)}" width="1200" height="1200" loading="lazy" decoding="async" style="display:block;width:100%;height:auto" alt="${esc(`${c.thumbnailRegion || [c.district, c.neighborhood].filter(Boolean).join(' ')} ${service} 신라건축설비 24시 출동 안내`)}"></figure>` : ""}
<section class="faq"><h2>${esc(c.district)} ${esc(service)} 자주 묻는 질문</h2>${faq.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}</section>
${require("../lib/case-promise").render()}
${regionBlock(c)}
<nav class="related-links" aria-label="관련 서비스"><h2>${esc(c.district)} ${esc(service)} 관련 안내</h2><a href="/hasugu-company/">하수구업체 선택 기준·비용·작업사례 안내</a>${CORE_SERVICE_SEO[c.service] ? `<a href="../../../services/${c.service}/">${esc(serviceLabel(c.service))} 전문 서비스 안내</a>` : ""}<a href="../../../${districtSlugFor(c.district)}/${c.service}/">${esc(c.district)} ${esc(service)} 현장사례 모아보기</a><a href="../../../${districtSlugFor(c.district)}/">${esc(c.district)} 전체 배관 현장</a><a href="../../../${regionForDistrict(c.district)}/">${esc(REGION_INFO[regionForDistrict(c.district)].name)} 지역별 현장</a><a href="../../../field-notes/">신라건축설비 전체 현장기록</a></nav>
${businessBlock()}
<aside class="cta"><h2>${esc(c.neighborhood)} ${esc(service)}, 원인 구간부터 확인하세요</h2><p>증상과 발생 위치를 말씀해주시면 필요한 점검 순서와 예상 작업 범위를 먼저 안내합니다.</p><a class="btn" href="tel:18770558">1877-0558 전화상담</a></aside>
${require("../lib/case-tags").render(c.tags)}
</article></div></main><footer class="footer"><div class="wrap">신라건축설비 · 서울·경기 24시간 배관 상담 · 1877-0558</div></footer></body></html>`);
}
function card(c) {
  const service = serviceNames[c.service],
    date = c.date.replaceAll("-", "."),
    thumbIndex = Number(c.thumbnailIndex) === 1 ? 1 : 0,
    thumb = representativeImage(c),
    caption = thumbIndex === 1 ? c.caption2 : c.caption1;
  return `<!-- ADMIN-CASE:${c.path} --><article class="board-row"><a href="../${c.path}/"><img class="board-thumb" style="${thumb === c.thumbnail ? 'object-fit:contain;background:#063ba7' : (thumb.width === thumb.height ? 'object-fit:contain;aspect-ratio:1/1;height:auto' : 'object-fit:cover')}" src="../${c.path}/${thumb.name}" width="320" height="240" loading="lazy" alt="${esc(`${c.district} ${c.neighborhood} ${service} ${caption}`)}"><div class="board-copy"><div class="board-meta">${[c.district,c.neighborhood,service].filter(Boolean).map(esc).join(' · ')}</div><h2 class="board-title">${esc(pageSeo.caseMetadata(c).title.replace(/ 신라건축설비$/, ""))}</h2><p class="board-summary">${esc(pageSeo.caseMetadata(c).description)}</p></div><time class="board-date" datetime="${c.date}">${date}</time></a></article><!-- /ADMIN-CASE:${c.path} -->`;
}
function caseTimestamp(c) {
  return String(c.updatedAt || `${c.date}T00:00:00.000Z`);
}
function updateList(html, cases) {
  html = pageSeo.withMetadata(html || "", pageSeo.LIST_METADATA);
  html = html.replace(
    /<!-- ADMIN-CASE:[\s\S]*?<!-- \/ADMIN-CASE:[^>]*-->\s*/g,
    "",
  );
  const cards = [...cases]
    .sort((a, b) => caseTimestamp(b).localeCompare(caseTimestamp(a)))
    .map(card)
    .join("\n");
  html = html.replace(/(<div class="wrap board-list">)\s*/, `$1\n${cards}\n`);
  const existing = (html.match(/<article class="board-row">/g) || []).length;
  html = html.replace(
    /<span class="board-count"[^>]*>전체 \d+[건편]<\/span>/,
    `<span class="board-count">전체 ${existing}편</span>`,
  );
  html = html.replaceAll(
    "https://shilla-plumbing.vercel.app",
    "https://shillaplumbing.kr",
  );
  return companyHub.addCompanyGuideLink(html);
}
function hubCard(c, prefix = "") {
  const service = serviceNames[c.service] || c.service,
    date = c.date.replaceAll("-", "."),
    thumbIndex = Number(c.thumbnailIndex) === 1 ? 1 : 0,
    thumb = representativeImage(c);
  return `<article class="board-row"><a href="${prefix}${c.path}/"><img class="board-thumb" style="${thumb === c.thumbnail ? 'object-fit:contain;background:#063ba7' : (thumb.width === thumb.height ? 'object-fit:contain;aspect-ratio:1/1;height:auto' : 'object-fit:cover')}" src="${prefix}${c.path}/${thumb.name}" width="320" height="240" loading="lazy" alt="${esc(`${c.district} ${c.neighborhood} ${service} 현장`)}"><div class="board-copy"><div class="board-meta">${[c.district,c.neighborhood,service].filter(Boolean).map(esc).join(' · ')}</div><h2 class="board-title">${esc(pageSeo.caseMetadata(c).title.replace(/ 신라건축설비$/, ""))}</h2><p class="board-summary">${esc(pageSeo.caseMetadata(c).description)}</p></div><time class="board-date" datetime="${c.date}">${date}</time></a></article>`;
}
function districtHub(cases, district) {
  const slugName = districtSlugFor(district), region = regionForDistrict(district), regionName = REGION_INFO[region].name;
  const rows = cases.filter((c) => c.district === district).sort((a,b)=>caseTimestamp(b).localeCompare(caseTimestamp(a)));
  const groups = Object.keys(serviceNames).map((key) => [key, rows.filter((c)=>c.service===key)]).filter(([,list])=>list.length);
  const latest = rows[0]?.date || new Date().toISOString().slice(0,10);
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageSeo.areaMetadata(district, rows.length).title)}</title><meta name="description" content="${esc(pageSeo.areaMetadata(district, rows.length).description)}"><link rel="canonical" href="${DOMAIN}/${slugName}/"><link rel="stylesheet" href="../field-notes/styles.css"></head><body><header class="topbar"><div class="wrap"><a class="brand" href="../">신라건축설비</a><nav class="nav-actions"><a class="home-link" href="../${region}/">${regionName} 지역</a><a class="home-link" href="../field-notes/">전체 현장기록</a></nav></div></header><main><section class="hero"><div class="wrap"><p class="eyebrow">${regionName} · ${esc(district)}</p><h1>${esc(district)} 배관 현장사례</h1><p>신라건축설비가 ${esc(district)}에서 직접 진단하고 해결한 실제 작업 기록입니다.</p></div></section><div class="wrap breadcrumbs"><a href="../">홈</a> › <a href="../${region}/">${regionName}</a> › ${esc(district)}</div><div class="wrap"><div class="path-links">${groups.map(([key,list])=>`<a class="path-link" href="./${key}/">${esc(district)} ${esc(serviceNames[key])}<small>실제 현장사례 ${list.length}편</small></a>`).join("")}</div></div><div class="wrap board-tools"><span class="board-count">전체 ${rows.length}편</span></div><div class="wrap board-list">${rows.slice(0,12).map((c)=>hubCard(c,"../")).join("")}</div></main><footer class="footer"><div class="wrap">신라건축설비 · ${esc(district)} 배관 상담 · 1877-0558</div></footer></body></html>`;
}
function serviceHub(cases, district, serviceKey) {
  const html = baseServiceHub(cases, district, serviceKey);
  return district === "강남구" && serviceKey === "sink-clog"
    ? require("../lib/gangnam-sink").enhance(html)
    : serviceKey === "sink-clog" ? require("../lib/district-sink").enhance(html, district) : html;
}
function baseServiceHub(cases, district, serviceKey) {
  const slugName = districtSlugFor(district), region = regionForDistrict(district), regionName = REGION_INFO[region].name, service = serviceNames[serviceKey], seo = CORE_SERVICE_SEO[serviceKey];
  const rows = cases.filter((c)=>c.district===district && c.service===serviceKey).sort((a,b)=>caseTimestamp(b).localeCompare(caseTimestamp(a)));
  const metadata = pageSeo.serviceMetadata(serviceKey, district, rows.length);
  const seoTitle = `${service} ${district} ${seo?.intent || "실제 작업"}`;
  const intro = seo ? `${district}에서 실제로 해결한 ${service} 사례를 바탕으로 ${seo.intent}를 찾을 때 확인할 증상과 작업 방법을 정리했습니다. ${seo.symptoms} 등은 원인이 서로 다를 수 있어 현장 진단 후 필요한 범위를 안내합니다.` : `${district}에서 실제로 확인하고 해결한 ${service} 작업 기록입니다.`;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(metadata.title)}</title><meta name="description" content="${esc(metadata.description)}"><link rel="canonical" href="${DOMAIN}/${slugName}/${serviceKey}/"><link rel="stylesheet" href="../../field-notes/styles.css"></head><body><header class="topbar"><div class="wrap"><a class="brand" href="../../">신라건축설비</a><nav class="nav-actions"><a class="home-link" href="../">${esc(district)} 전체</a>${seo ? `<a class="home-link primary" href="../../services/${serviceKey}/">${esc(seo.title)}</a>` : ""}<a class="home-link" href="../../${region}/">${regionName} 지역</a><a class="home-link" href="../../field-notes/">전체 현장기록</a></nav></div></header><main><section class="hero"><div class="wrap"><p class="eyebrow">${regionName} · ${esc(district)} · ${esc(service)}</p><h1>${esc(seoTitle)} 현장사례</h1><p>${esc(intro)}</p></div></section><div class="wrap breadcrumbs"><a href="../../">홈</a> › ${seo ? `<a href="../../services/${serviceKey}/">${esc(seo.title)}</a> › ` : ""}<a href="../../${region}/">${regionName}</a> › <a href="../">${esc(district)}</a> › ${esc(service)}</div>${seo ? `<div class="wrap"><section class="seo-intro"><h2>${esc(district)} ${esc(seo.intent)}를 찾는다면 실제 해결 기록부터 확인하세요</h2><p>${esc(seo.symptoms)}처럼 비슷해 보이는 증상도 원인 구간은 다를 수 있습니다. 신라건축설비는 실제 출동 기록을 기준으로 증상·원인·사용 장비·작업 결과를 공개합니다.</p><p><strong>주요 점검·작업:</strong> ${esc(seo.methods)}</p><a class="text-link" href="../../services/${serviceKey}/">${esc(seo.title)} 전체 서비스와 지역별 사례 보기 →</a></section></div>` : ""}<div class="wrap board-tools"><span class="board-count">전체 ${rows.length}편</span></div><div class="wrap board-list">${rows.map((c)=>hubCard(c,"../../")).join("")}</div></main><footer class="footer"><div class="wrap">신라건축설비 · ${esc(district)} ${esc(service)} 상담 · 1877-0558</div></footer></body></html>`;
}
function globalServiceHub(cases, serviceKey) {
  const seo = CORE_SERVICE_SEO[serviceKey], service = serviceNames[serviceKey];
  if (!seo) return "";
  const rows = cases.filter((c)=>c.service===serviceKey).sort((a,b)=>caseTimestamp(b).localeCompare(caseTimestamp(a)));
  const districts = [...new Set(rows.map((c)=>c.district))].sort();
  const regionCounts = Object.keys(REGION_INFO).map(r=>[r,rows.filter(c=>regionForDistrict(c.district)===r).length]).filter(([,n])=>n);
  const metadata = pageSeo.serviceMetadata(serviceKey, "", rows.length);
  const desc = metadata.description;
  const schema={"@context":"https://schema.org","@graph":[{"@type":"Service","name":seo.title,"serviceType":service,"provider":{"@id":`${DOMAIN}/#business`},"areaServed":["서울특별시","경기도","인천광역시"],"url":`${DOMAIN}/services/${serviceKey}/`},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"홈","item":`${DOMAIN}/`},{"@type":"ListItem","position":2,"name":seo.title,"item":`${DOMAIN}/services/${serviceKey}/`}]}]};
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(metadata.title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${DOMAIN}/services/${serviceKey}/"><link rel="stylesheet" href="../../field-notes/styles.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,"\\u003c")}</script></head><body><header class="topbar"><div class="wrap"><a class="brand" href="../../">신라건축설비</a><nav class="nav-actions"><a class="home-link primary" href="../../field-notes/">실제 현장사례</a><a class="home-link" href="tel:18770558">1877-0558</a></nav></div></header><main><section class="hero"><div class="wrap"><p class="eyebrow">서울 · 경기 · 인천 24시간 배관 전문</p><h1>${esc(pageSeo.clean(seo.title))}</h1><p>${esc(desc)}</p></div></section><div class="wrap breadcrumbs"><a href="../../">홈</a> › ${esc(seo.title)}</div><div class="wrap content"><article class="article"><section><h2>${esc(service)} 증상은 원인 구간부터 확인합니다</h2><p>${esc(seo.symptoms)} 등 같은 ${service} 증상이라도 ${serviceKey === "sink-clog" ? "싱크대 배수구와 트랩, 주방 배수관 또는 연결된 공용배관 등 막힌 구간이 다를 수 있습니다." : "변기·배수구 내부, 연결 배관, 오수관 또는 공용배관처럼 원인이 발생한 위치가 다를 수 있습니다."} 신라건축설비는 증상만 보고 작업을 정하지 않고 현장 상태를 확인한 뒤 필요한 작업 범위와 비용 조건을 먼저 안내합니다.</p><p><strong>실제 현장에서 확인되는 주요 원인:</strong> ${esc(seo.causes)}</p><p><strong>주요 점검·작업:</strong> ${esc(seo.methods)}</p></section><section><h2>${esc(service)} 원인부터 ${esc(seo.intent)} 선택까지</h2><p>${esc(seo.related)}처럼 검색하는 상황은 표현은 달라도 같은 배수 문제에서 시작되는 경우가 많습니다. 신라건축설비는 단순 관통 여부만 보지 않고 증상, 막힘 위치, 이물질 여부와 배관 상태를 함께 확인해 필요한 작업을 판단합니다.</p></section><section><h2>${esc(seo.intent)} 선택 전 실제 작업사례를 확인하세요</h2><p>광고 문구만이 아니라 실제로 어떤 증상을 어떤 장비로 진단하고 해결했는지가 중요합니다. 현재 신라건축설비 홈페이지에는 ${service} 실제 현장사례 ${rows.length}편이 공개되어 있으며 지역, 원인, 작업 과정과 결과를 확인할 수 있습니다.</p></section><section><h2>지역별 ${esc(seo.title)} 실제 출동 기록</h2><div class="path-links">${districts.map(d=>{const n=rows.filter(c=>c.district===d).length;return `<a class="path-link" href="../../${districtSlugFor(d)}/${serviceKey}/">${esc(d)} ${esc(seo.title)}<small>실제 현장사례 ${n}편</small></a>`}).join("")}</div></section><section><h2>최근 ${esc(service)} 해결사례</h2><div class="board-list">${rows.slice(0,12).map(c=>hubCard(c,"../../")).join("")}</div></section><section><h2>서울·경기·인천 ${esc(service)} 출동</h2><p>${regionCounts.map(([r,n])=>`${REGION_INFO[r].name} ${n}편`).join(" · ")}의 실제 기록을 기반으로 지역별 사례를 연결합니다. 새로운 현장사례가 등록되면 해당 서비스와 지역 허브에 함께 누적됩니다.</p><div class="path-links">${regionCounts.map(([r,n])=>`<a class="path-link" href="../../${r}/">${REGION_INFO[r].name} 지역 현장<small>${n}편의 ${esc(service)} 기록</small></a>`).join("")}</div></section><aside class="cta"><h2>${esc(seo.title)} 상담</h2><p>현재 증상과 위치를 알려주시면 필요한 점검 순서와 예상 작업 범위를 먼저 안내합니다.</p><a class="btn" href="tel:18770558">1877-0558 전화상담</a></aside></article></div></main><footer class="footer"><div class="wrap">신라건축설비 · ${esc(seo.title)} · 서울·경기·인천 24시간 상담 · 1877-0558</div></footer></body></html>`;
}
function cityHub(cases, city) {
  const slugName = topAreaSlug(city);
  const rows = cases.filter((c)=>regionForDistrict(c.district)==="gyeonggi" && topAreaForDistrict(c.district)===city).sort((a,b)=>caseTimestamp(b).localeCompare(caseTimestamp(a)));
  const districts = [...new Set(rows.map((c)=>c.district))].sort();
  const childOnly = districts.some((d)=>d!==city);
  const childLinks = childOnly ? `<section><h2>${esc(city)} 세부 지역 현장</h2><div class="path-links">${districts.map((d)=>{const n=rows.filter((c)=>c.district===d).length;return `<a class="path-link" href="../${districtSlugFor(d)}/">${esc(childDistrictLabel(d))} 배관 현장<small>실제 현장사례 ${n}편</small></a>`}).join("")}</div></section>` : "";
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageSeo.areaMetadata(city, rows.length).title)}</title><meta name="description" content="${esc(pageSeo.areaMetadata(city, rows.length).description)}"><link rel="canonical" href="${DOMAIN}/${slugName}/"><link rel="stylesheet" href="../field-notes/styles.css"></head><body><header class="topbar"><div class="wrap"><a class="brand" href="../">신라건축설비</a><nav class="nav-actions"><a class="home-link" href="../gyeonggi/">경기 지역</a><a class="home-link" href="../field-notes/">전체 현장기록</a></nav></div></header><main><section class="hero"><div class="wrap"><p class="eyebrow">경기 · ${esc(city)}</p><h1>${esc(city)} 배관 현장사례</h1><p>신라건축설비가 ${esc(city)}에서 직접 진단하고 해결한 실제 작업 기록입니다.</p></div></section><div class="wrap breadcrumbs"><a href="../">홈</a> › <a href="../gyeonggi/">경기</a> › ${esc(city)}</div><div class="wrap">${childLinks}</div><div class="wrap board-tools"><span class="board-count">전체 ${rows.length}편</span></div><div class="wrap board-list">${rows.slice(0,12).map((c)=>hubCard(c,"../")).join("")}</div></main><footer class="footer"><div class="wrap">신라건축설비 · ${esc(city)} 배관 상담 · 1877-0558</div></footer></body></html>`;
}
function regionHub(cases, region) {
  const info = REGION_INFO[region];
  const rows = cases.filter((c)=>regionForDistrict(c.district)===region).sort((a,b)=>caseTimestamp(b).localeCompare(caseTimestamp(a)));
  const areas = region === "gyeonggi" ? [...new Set(rows.map((c)=>topAreaForDistrict(c.district)))] : [...new Set(rows.map((c)=>c.district))];
  areas.sort();
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageSeo.areaMetadata(info.title).title)}</title><meta name="description" content="${esc(pageSeo.areaMetadata(info.title).description)}"><link rel="canonical" href="${DOMAIN}/${region}/"><link rel="stylesheet" href="../field-notes/styles.css"></head><body><header class="topbar"><div class="wrap"><a class="brand" href="../">신라건축설비</a><a class="home-link" href="../field-notes/">전체 현장기록</a></div></header><main><section class="hero"><div class="wrap"><p class="eyebrow">${info.title} FIELD NOTES</p><h1>${info.name} 지역별 배관 현장사례</h1><p>실제 출동 기록이 있는 지역을 중심으로 변기·싱크대·하수구·배관 작업 사례를 연결합니다.</p></div></section><div class="wrap breadcrumbs"><a href="../">홈</a> › ${info.name}</div><div class="wrap"><div class="path-links">${areas.map((a)=>{const n=rows.filter((c)=>(region==="gyeonggi"?topAreaForDistrict(c.district):c.district)===a).length;const href=region==="gyeonggi"?topAreaSlug(a):districtSlugFor(a);return `<a class="path-link" href="../${href}/">${esc(a)} 배관 현장<small>실제 현장사례 ${n}편</small></a>`}).join("")}</div></div><div class="wrap board-tools"><span class="board-count">전체 ${rows.length}편</span></div><div class="wrap board-list">${rows.slice(0,12).map((c)=>hubCard(c,"../")).join("")}</div></main><footer class="footer"><div class="wrap">신라건축설비 · ${info.name} 배관 상담 · 1877-0558</div></footer></body></html>`;
}
const methodHubs = require("../lib/method-hubs");
const seoulServiceHubs = require("../lib/seoul-service-hubs");
const featuredDistricts = new Set(["강남구", "송파구", "서초구"]);
const featuredServices = new Set(Object.keys(seoulServiceHubs.services));
const featuredHubPaths = new Set([...featuredDistricts].flatMap(district => {
  const slug = districtSlugFor(district);
  return [`${slug}/index.html`, ...[...featuredServices].map(service => `${slug}/${service}/index.html`)];
}));

async function updatedFeaturedHubs(cases, changedCases, read = getFile) {
  const routes = new Map();
  for (const item of changedCases.filter(Boolean)) {
    if (!featuredDistricts.has(item.district)) continue;
    const slug = districtSlugFor(item.district);
    routes.set(`${slug}/index.html`, [item.district, ""]);
    if (featuredServices.has(item.service)) {
      routes.set(`${slug}/${item.service}/index.html`, [item.district, item.service]);
    }
  }
  return Promise.all([...routes].map(async ([path, [district, service]]) => {
    const current = await read(path);
    const section = /<section class="cases"[^>]*>[\s\S]*?<\/section>/;
    if (!current || !section.test(current)) throw new Error(`지역 디자인을 보호하기 위해 발행을 중단했습니다: ${path}`);
    const cards = cases.filter(item => item.district === district && (!service || item.service === service))
      .sort((a, b) => caseTimestamp(b).localeCompare(caseTimestamp(a)))
      .map(item => hubCard(item, "/")).join("\n");
    const replacement = `<section class="cases" aria-labelledby="cases"><h2 id="cases">실제 현장사례</h2>${cards ? `<div class="board-list">${cards}</div>` : '<p>이 지역에서 공개된 해당 작업 기록은 확인되는 대로 연결합니다.</p>'}</section>`;
    return {path, content: current.replace(section, () => replacement)};
  }));
}
function hubFiles(cases, changedCases) {
  const files = Object.keys(REGION_INFO).map((region)=>({path:`${region}/index.html`,content:regionHub(cases,region)}));
  for (const serviceKey of Object.keys(CORE_SERVICE_SEO)) files.push({path:`services/${serviceKey}/index.html`,content:globalServiceHub(cases,serviceKey)});
  for (const district of [...new Set(cases.map((c)=>c.district))]) {
    const dslug = districtSlugFor(district);
    files.push({path:`${dslug}/index.html`,content:districtHub(cases,district)});
    for (const serviceKey of [...new Set(cases.filter((c)=>c.district===district).map((c)=>c.service))])
      files.push({path:`${dslug}/${serviceKey}/index.html`,content:serviceHub(cases,district,serviceKey)});
  }
  const cities = [...new Set(cases.filter((c)=>regionForDistrict(c.district)==="gyeonggi").map((c)=>parentCityForDistrict(c.district)).filter(Boolean))];
  for (const city of cities) files.push({path:`${topAreaSlug(city)}/index.html`,content:cityHub(cases,city)});
  files.push(...methodHubs.files(cases, hubCard));
  const localCard = (item) => hubCard(item, "/");
  const serviceHubFiles = [
    ...seoulServiceHubs.renderFiles(cases, localCard, serviceNames),
    ...seoulServiceHubs.renderFiles(cases, localCard, serviceNames,
      district => regionForDistrict(district) === "gyeonggi" ? topAreaForDistrict(district) : "", districtSlugFor),
  ];
  const serviceHubPaths = new Set(serviceHubFiles.map(file => file.path));
  const changedServiceHubPaths = changedCases && new Set(changedCases.filter(Boolean).flatMap(item => {
    const slug = districtSlugFor(item.district);
    const city = regionForDistrict(item.district) === "gyeonggi" ? seoulServiceHubs.gyeonggiSlugs[topAreaForDistrict(item.district)] : "";
    return [...new Set([slug, city].filter(Boolean))].flatMap(key => [`${key}/index.html`, `${key}/${item.service}/index.html`]);
  }));
  for (const file of files) file.content = companyHub.addCompanyGuideLink(file.content);
  files.push({path: companyHub.PATH, content: companyHub.renderCompanyHub(cases)});
  // A city may have cases both with and without a child district. Its combined
  // city hub replaces the district-only hub, rather than writing the same path twice.
  const generated = files.filter(file => !serviceHubPaths.has(file.path) && (!changedCases || !featuredHubPaths.has(file.path)));
  generated.push(...serviceHubFiles.filter(file => !changedServiceHubPaths || changedServiceHubPaths.has(file.path)));
  return [...new Map(generated.map(file => [file.path, file])).values()];
}
function setSitemapLastmod(xml, url, date) {
  const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(<url>\\s*<loc>${escaped}<\\/loc>\\s*<lastmod>)[^<]+(<\\/lastmod>)`,
  );
  // Never move a recorded content modification backwards to an older case date.
  return xml.replace(re, (match, before, after) => {
    const current = match.slice(before.length, match.length - after.length);
    return before + (current > date ? current : date) + after;
  });
}
// Keep one record per URL, retaining the newest recorded modification date.
function uniqueSitemapUrls(xml) {
  const records = new Map();
  for (const match of xml.matchAll(/<url>[^]*?<\/url>/g)) {
    const node = match[0], url = node.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!url) continue;
    const previous = records.get(url), date = node.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || "";
    const oldDate = previous?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || "";
    const latest = oldDate > date ? oldDate : date;
    const merged = latest ? (/<lastmod>/.test(node) ? node.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${latest}</lastmod>`) : node.replace("</loc>", `</loc><lastmod>${latest}</lastmod>`)) : node;
    records.set(url, merged);
  }
  const seen = new Set();
  return xml.replace(/<url>[^]*?<\/url>/g, node => {
    const url = node.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!url) return node;
    if (seen.has(url)) return "";
    seen.add(url);
    return records.get(url);
  });
}
function updateSitemap(xml, cases) {
  xml = uniqueSitemapUrls(xml || '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const previousDates = new Map([...xml.matchAll(/<url>[^]*?<\/url>/g)].map(([node]) => [node.match(/<loc>([^<]+)<\/loc>/)?.[1], node.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || ""]));
  xml = (
    xml ||
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
  )
    .replace(
      /<url>\s*<loc>https:\/\/shillaplumbing\.kr\/[^<]+<\/loc>\s*<lastmod>[^<]+<\/lastmod>\s*<!-- admin-case -->\s*<\/url>/g,
      "",
    )
    .replaceAll(
      "https://shilla-plumbing.vercel.app",
      "https://shillaplumbing.kr",
    );
  const sorted = [...cases].sort((a, b) =>
      caseTimestamp(b).localeCompare(caseTimestamp(a)),
    ),
    latest = sorted[0]?.date;
  if (latest) xml = setSitemapLastmod(xml, `${DOMAIN}/field-notes/`, latest);
  const hubDates = new Map();
  for (const c of cases) {
    // Hub URLs are based on the case metadata, not the legacy case path.
    // Some older cases intentionally keep historical URLs that do not match
    // their current district slug (e.g. a Seocho case under /seoul/...).
    const dslug = districtSlugFor(c.district),
      district = `${DOMAIN}/${dslug}/`,
      service = `${DOMAIN}/${dslug}/${c.service}/`,
      region = `${DOMAIN}/${regionForDistrict(c.district)}/`,
      city = parentCityForDistrict(c.district) ? `${DOMAIN}/${topAreaSlug(parentCityForDistrict(c.district))}/` : "";
    for (const url of [district, service, region, city, CORE_SERVICE_SEO[c.service] ? `${DOMAIN}/services/${c.service}/` : ""].filter(Boolean))
      if (!hubDates.has(url) || hubDates.get(url) < c.date)
        hubDates.set(url, c.date);
  }
  for (const [url, date] of hubDates) xml = setSitemapLastmod(xml, url, date);
  const nodes = sorted
    .map(
      (c) =>
        `  <url><loc>${DOMAIN}/${c.path}/</loc><lastmod>${[c.date, String(c.updatedAt || "").slice(0,10), previousDates.get(`${DOMAIN}/${c.path}/`) || ""].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().pop() || c.date}</lastmod><!-- admin-case --></url>`,
    )
    .join("\n");
  const companyDate = cases.reduce((latest, c) => {
    const updated = String(c.updatedAt || c.date || "").slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(updated) && updated > latest ? updated : latest;
  }, companyHub.REVISION_DATE);
  xml = setSitemapLastmod(xml, companyHub.URL, companyDate);
  const existingUrls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const hubUrls = [...Object.keys(methodHubs.methods).map(key=>`${DOMAIN}/services/${key}/`), companyHub.URL, ...Object.keys(CORE_SERVICE_SEO).map((serviceKey)=>`${DOMAIN}/services/${serviceKey}/`)];
  for (const slug of [...Object.keys(seoulServiceHubs.districts), ...Object.keys(seoulServiceHubs.gyeonggiCities)]) {
    hubUrls.push(`${DOMAIN}/${slug}/`);
    for (const key of Object.keys(seoulServiceHubs.services)) hubUrls.push(`${DOMAIN}/${slug}/${key}/`);
  }
  for (const region of Object.keys(REGION_INFO)) hubUrls.push(`${DOMAIN}/${region}/`);
  for (const city of [...new Set(cases.map((c)=>parentCityForDistrict(c.district)).filter(Boolean))]) hubUrls.push(`${DOMAIN}/${topAreaSlug(city)}/`);
  for (const district of [...new Set(cases.map((c) => c.district))]) {
    const dslug = districtSlugFor(district);
    hubUrls.push(`${DOMAIN}/${dslug}/`);
    for (const serviceKey of [...new Set(cases.filter((c)=>c.district===district).map((c)=>c.service))]) hubUrls.push(`${DOMAIN}/${dslug}/${serviceKey}/`);
  }
  const hubNodes = hubUrls.filter((u)=>!existingUrls.has(u)).map((u)=>`  <url><loc>${u}</loc><lastmod>${u === companyHub.URL ? companyDate : (latest || new Date().toISOString().slice(0,10))}</lastmod><!-- admin-hub --></url>`).join("\n");
  return uniqueSitemapUrls(xml.replace("</urlset>", `${nodes ? `\n${nodes}\n` : ""}${hubNodes ? `\n${hubNodes}\n` : ""}</urlset>`));
}
function xml(v = "") {
  return String(v).replace(
    /[<>&"']/g,
    (s) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[s],
  );
}
function updateRss(cases) {
  const items = [...cases]
    .sort((a, b) =>
      (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date),
    )
    .slice(0, 50)
    .map((c) => {
      const url = `${DOMAIN}/${c.path}/`,
        service = serviceNames[c.service] || c.service,
        body = `<h2>${c.district} ${c.neighborhood} ${service}</h2><p>${c.summary}</p><h3>현장 증상과 원인</h3><p>${c.symptom}</p><p>${c.cause}</p><h3>작업 과정</h3><p>${c.intro}</p><p>${c.step1}</p><p>${c.step2}</p><h3>작업 결과</h3><p>${c.closing}</p>`;
      return `<item><title>${xml(pageSeo.caseMetadata(c).title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(`${c.date}T00:00:00+09:00`).toUTCString()}</pubDate><description>${xml(pageSeo.caseMetadata(c).description)}</description><content:encoded><![CDATA[${body.replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded></item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>신라건축설비 현장기록</title><link>${DOMAIN}/field-notes/</link><description>서울·경기 변기막힘, 싱크대막힘, 하수구막힘, 누수탐지, 고압세척 현장사례</description><language>ko-KR</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items}</channel></rss>\n`;
}
async function notifyIndexNow(urls) {
  const urlList = [
    ...new Set(
      (urls || []).map(String).filter((u) => u.startsWith(`${DOMAIN}/`)),
    ),
  ].slice(0, 100);
  if (!urlList.length) return { ok: false };
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "shillaplumbing.kr",
      key: INDEXNOW_KEY,
      keyLocation: `${DOMAIN}/indexnow-key.txt`,
      urlList,
    }),
  });
  if (!res.ok && res.status !== 202)
    throw new Error(`IndexNow 알림 오류 ${res.status}`);
  return { ok: true, status: res.status };
}
module.exports = async (req, res) => {
  if (req.method !== "POST")
    return json(res, 405, { error: "POST 요청만 지원합니다." });
  if (!auth(req))
    return json(res, 401, {
      error: process.env.ADMIN_PASSWORD
        ? "비밀번호가 올바르지 않습니다."
        : "Vercel에 ADMIN_PASSWORD를 먼저 설정해주세요.",
    });
  try {
    const action = req.body?.action;
    if (action === "status")
      return json(res, 200, { ok: true, setupMissing: missing() });
    if (action === "indexnow")
      return json(res, 200, await notifyIndexNow(req.body.urls || []));
    if (missing().some((k) => k !== "ADMIN_PASSWORD"))
      throw new Error(
        `Vercel 환경변수를 먼저 설정해주세요: ${missing().join(", ")}`,
      );
    if (action === "list") return json(res, 200, { cases: await registry() });
    if (action === 'videoChunk') return json(res, 200, {receipt:await caseVideo.uploadChunk(req.body.data, gh)});
    if (action === "publish") {
      let cases = await registry(),
        c = normalize(req.body.caseData || {}, cases),
        oldPath = safePath(c.originalPath);
      const id = makeIdentity(c, cases);
      c.path = id.path;
      let videoUpload;
      if (c.videoChunks) {
        videoUpload = await caseVideo.assemble(c.videoChunks, gh);
        c.video = {url:`/${c.path}/field-video-${crypto.createHash('sha256').update(videoUpload.data).digest('hex').slice(0,16)}.mp4`,size:videoUpload.size};
      }
      const names = imageNames(c);
      const old = cases.find((x) => x.path === oldPath);
      c.photos = [0, 1].map((i) => {
        const img = c.images?.[i],
          prev = c.oldPhotos?.[i] || old?.photos?.[i];
        if (img)
          return {
            name: names[i],
            width: Number(img.width) || 1200,
            height: Number(img.height) || 900,
          };
        if (prev) return prev;
        throw new Error(`사진 ${i + 1}이 필요합니다.`);
      });
      c.updatedAt = new Date().toISOString();
      cases = cases.filter((x) => x.path !== oldPath && x.path !== c.path);
      cases.push({
        ...c,
        images: undefined,
        videoChunks: undefined,
        removeVideo: undefined,
        thumbnailImage: undefined,
        coverImage: undefined,
        removeCover: undefined,
        oldPhotos: undefined,
        originalPath: undefined,
      });
      const list = updateList(await getFile("field-notes/index.html"), cases),
        sitemap = updateSitemap(await getFile("sitemap.xml"), cases),
        rss = updateRss(cases);
      const files = [
        { path: `${c.path}/index.html`, content: article(c) },
        ...hubFiles(cases, [c, old]),
        ...await updatedFeaturedHubs(cases, [c, old]),
        { path: "field-notes/index.html", content: list },
        { path: "sitemap.xml", content: sitemap },
        { path: "rss.xml", content: rss },
        {
          path: "content/admin-cases.json",
          content: JSON.stringify(cases, null, 2) + "\n",
        },
      ];
      if (videoUpload) files.push({path:c.video.url.slice(1),content:videoUpload.data,base64:true});
      if (c.thumbnailImage?.data)
        files.push({ path: `${c.path}/${c.thumbnail.name}`, content: c.thumbnailImage.data, base64: true });
      if (c.coverImage?.data)
        files.push({ path: `${c.path}/${c.cover.name}`, content: c.coverImage.data, base64: true });
      else if (old?.cover && !c.cover)
        files.push({ path: `${c.path}/${old.cover.name}`, delete: true });
      for (let i = 0; i < 2; i++)
        if (c.images?.[i]?.data)
          files.push({
            path: `${c.path}/${c.photos[i].name}`,
            content: c.images[i].data,
            base64: true,
          });
      if (oldPath && oldPath !== c.path) {
        files.push({ path: `${oldPath}/index.html`, delete: true });
        for (const p of old?.photos || [])
          files.push({ path: `${oldPath}/${p.name}`, delete: true });
      }
      const sha = await commitFiles(files, `현장사례 게시: ${c.title}`);
      notifyIndexNow([
        `${DOMAIN}/${c.path}/`,
        `${DOMAIN}/sitemap.xml`,
        `${DOMAIN}/rss.xml`,
      ]).catch(console.error);
      return json(res, 200, { ok: true, path: c.path, commit: sha });
    }
    if (action === "delete") {
      const path = safePath(req.body.path),
        cases = await registry(),
        target = cases.find((x) => x.path === path);
      if (!target) throw new Error("삭제할 사례를 찾지 못했습니다.");
      const next = cases.filter((x) => x.path !== path),
        list = updateList(await getFile("field-notes/index.html"), next),
        sitemap = updateSitemap(await getFile("sitemap.xml"), next),
        rss = updateRss(next);
      const files = [
        { path: `${path}/index.html`, delete: true },
        ...hubFiles(next, [target]),
        ...await updatedFeaturedHubs(next, [target]),
        ...(target.thumbnail ? [{path: `${path}/${target.thumbnail.name}`, delete: true}] : []),
        ...(target.cover ? [{path: `${path}/${target.cover.name}`, delete: true}] : []),
        ...target.photos.map((p) => ({
          path: `${path}/${p.name}`,
          delete: true,
        })),
        { path: "field-notes/index.html", content: list },
        { path: "sitemap.xml", content: sitemap },
        { path: "rss.xml", content: rss },
        {
          path: "content/admin-cases.json",
          content: JSON.stringify(next, null, 2) + "\n",
        },
      ];
      await commitFiles(files, `현장사례 삭제: ${target.title}`);
      notifyIndexNow([
        `${DOMAIN}/${path}/`,
        `${DOMAIN}/sitemap.xml`,
        `${DOMAIN}/rss.xml`,
      ]).catch(console.error);
      return json(res, 200, { ok: true });
    }
    return json(res, 400, { error: "지원하지 않는 작업입니다." });
  } catch (e) {
    console.error(e);
    return json(res, 500, { error: e.message || "서버 오류가 발생했습니다." });
  }
};
