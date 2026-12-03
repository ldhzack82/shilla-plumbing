const districts = {
  gangdong:['강동구','천호동·성내동·암사동'], gangbuk:['강북구','수유동·미아동·번동'],
  gangseo:['강서구','화곡동·마곡동·등촌동'], gwanak:['관악구','봉천동·신림동·남현동'],
  gwangjin:['광진구','자양동·구의동·중곡동'], guro:['구로구','구로동·신도림동·개봉동'],
  geumcheon:['금천구','가산동·독산동·시흥동'], nowon:['노원구','상계동·중계동·공릉동'],
  dobong:['도봉구','창동·쌍문동·방학동'], dongdaemun:['동대문구','장안동·답십리동·전농동'],
  dongjak:['동작구','상도동·사당동·노량진동'], mapo:['마포구','성산동·망원동·합정동'],
  seodaemun:['서대문구','홍제동·연희동·북가좌동'], seongdong:['성동구','성수동·행당동·금호동'],
  seongbuk:['성북구','정릉동·길음동·장위동'], yangcheon:['양천구','목동·신정동·신월동'],
  yeongdeungpo:['영등포구','여의도동·문래동·신길동'], yongsan:['용산구','한남동·이촌동·효창동'],
  eunpyeong:['은평구','불광동·응암동·진관동'], jongno:['종로구','혜화동·창신동·평창동'],
  jung:['중구','신당동·황학동·회현동'], jungnang:['중랑구','면목동·상봉동·신내동'],
};

const services = {
  'toilet-clog': ['변기막힘','toilet','물을 내릴 때 수위가 올라가거나 물이 천천히 내려갑니다.','변기 내부에 걸린 이물질과 하부 오수관 막힘을 구분합니다. 다른 배수구도 같이 반응하는지 먼저 확인합니다.','이물질 위치에 따라 관통기나 석션을 검토합니다. 하부 접근이 필요한 경우 탈거 범위를 안내하고, 재설치 후 반복 물내림과 연결부를 확인합니다.','수위가 높아지면 다시 내리지 마세요. 물건이 빠졌다면 무엇이 언제 들어갔는지 알려주세요.'],
  'drain-clog': ['하수구막힘','drain','물이 잘 빠지지 않거나 욕실·베란다·식당 바닥으로 물이 올라옵니다.','한 곳만 막혔는지 여러 배수구가 함께 반응하는지 확인합니다. 물을 쓰지 않을 때도 역류하나요? 그렇다면 공용 배관 쪽도 점검해야 하는지 살펴봅니다.','막힌 위치와 배관 재질에 맞춰 석션, 스프링, 샤프트 또는 고압세척을 검토합니다. 작업 뒤 물을 흘려 통수와 역류 여부를 살핍니다.','물이 올라오고 있다면 연결된 설비의 물 사용을 멈추고, 공동주택에서는 필요시 관리사무소에 상황을 알리세요.'],
  'sink-clog': ['싱크대막힘','sink','설거지할 때 물이 고이거나 배수구에서 꿀렁거리는 소리가 납니다.','거름망, 트랩, 배수호스와 벽 안쪽 배관을 순서대로 확인합니다. 바닥 배수구도 함께 역류한다면 연결된 구간까지 점검 범위를 넓힙니다.','기름때와 이물질이 확인된 구간에 맞춰 세척 방법을 정합니다. 작업 후 물 빠짐과 역류 여부, 작업한 연결부에 물이 새는지를 확인합니다.','물이 역류하면 싱크대 사용을 멈추세요. 싱크대 밑이나 주변 배수구에도 변화가 있는지 알려주세요.'],
  'leak-detection': ['누수탐지','camera','천장·벽·바닥에 물자국이 번지거나 계속 젖습니다.','물자국이 처음 생긴 위치와 시점, 물 사용이나 비와 증상의 관계를 살펴 급수·배수·외부 유입 가능성을 나눕니다.','현장 단서에 따라 점검 구간을 좁히고, 추가 확인이나 보수가 필요하면 작업 범위를 안내합니다.','젖은 곳과 발견한 시점을 기록하세요. 물이 전기 설비 주변으로 번지면 접근하지 말고 관리 주체에 알리세요.'],
  'pipe-work': ['배관공사','pipework','같은 구간이 반복해서 막히거나 손상된 연결부에서 물이 샙니다.','배관 손상 위치, 구배, 연결 상태와 접근 가능 범위를 살펴 부분 보수나 교체가 필요한지 확인합니다.','작업 구간과 접근 방식을 안내한 뒤 시공합니다. 마무리 단계에서는 작업 부위와 연결부를 점검하고 현장에 맞춰 배수 상태를 확인합니다.','이전 공사 위치나 배관 도면, 같은 증상이 반복된 시점을 알려주시면 상담에 도움이 됩니다.'],
};

const domain='https://shillaplumbing.kr';
const featured={gangnam:'강남구',songpa:'송파구',seocho:'서초구'};
const dongData=require('./seoul-dong-data.json');
const gyeonggiDongData=require('./gyeonggi-neighborhood-data.json');
const gyeonggiCities={
  suwon:'수원시', yongin:'용인시', goyang:'고양시', hwaseong:'화성시', seongnam:'성남시', bucheon:'부천시',
  namyangju:'남양주시', ansan:'안산시', pyeongtaek:'평택시', anyang:'안양시', siheung:'시흥시', paju:'파주시',
  uijeongbu:'의정부시', gimpo:'김포시', gwangju:'광주시', hanam:'하남시', gwangmyeong:'광명시', gunpo:'군포시',
  yangju:'양주시', osan:'오산시', icheon:'이천시', anseong:'안성시', guri:'구리시', uiwang:'의왕시',
  pocheon:'포천시', dongducheon:'동두천시', gwacheon:'과천시', yeoju:'여주시',
};
const gyeonggiSlugs=Object.fromEntries(Object.entries(gyeonggiCities).map(([key,name])=>[name,key]));
function layout({url,title,description,area,heading,lead,body,slug,province='서울',directory='/seoul/'}) {
  const photo = slug ? `/regional-images/${slug}.webp` : '/regional-images/gangnam-inspection.webp';
  const titleClass = slug && slug.length > 8 ? ' region-cover-title-long' : '';
  const caption = slug ? `<span class="region-cover-title${titleClass}" aria-hidden="true">${slug.toUpperCase()}</span>` : '';
  return `<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${domain}${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${domain}${url}"><link rel="stylesheet" href="/field-notes/styles.css"><link rel="stylesheet" href="/regional-service.css"><link rel="stylesheet" href="/regional-images/gangnam-main.css"></head>
<body class="regional"><a class="skip" href="#content">본문 바로가기</a><header class="site-head"><div class="frame"><a class="wordmark" href="/"><img src="/shilla_kor.svg" alt="신라건축설비" width="188" height="36"></a><nav aria-label="지역 메뉴"><a href="/">홈</a><a href="${directory}">${province} 지역 전체</a></nav></div></header>
<main id="content"><section class="mast"><div class="frame mast-grid"><div><p class="eyebrow">${province} · ${area}</p><h1>${heading}</h1><p class="lead">${lead}</p><a class="call" href="tel:18770558">출장 상담 1877-0558</a></div><figure class="region-cover"><img src="${photo}" width="960" height="640" fetchpriority="high" alt="${slug ? area+' 일대의 분위기를 표현한 이미지' : '싱크대 하부 배관을 내시경으로 살피는 배관 점검 이미지'}">${caption}</figure></div></section><div class="frame content">${body}</div></main><footer class="site-foot"><div class="frame"><a href="/">신라건축설비</a><span>출장 상담 · 1877-0558</span></div></footer></body></html>`;
}

function districtCoverage(area) {
  const {legal,administrative}=dongData[area];
  const chips=names=>names.map(name=>`<li>${name}</li>`).join('');
  return `<section class="districts" aria-labelledby="districts"><h2 id="districts">${area} 출장 상담 지역</h2><ul data-dong-type="legal">${chips(legal)}</ul><details><summary>행정동 전체 보기</summary><ul data-dong-type="administrative">${chips(administrative)}</ul></details><p>주소와 증상을 알려주시면 출장 가능 여부를 안내합니다.</p></section>`;
}

function cityCoverage(area) {
  const data=gyeonggiDongData[area];
  const groups=(key)=>Object.entries(data[key]).map(([group,names])=>`${group?`<h3>${group}</h3>`:''}<ul data-dong-type="${key}">${names.map(name=>`<li>${name}</li>`).join('')}</ul>`).join('');
  return `<section class="districts" aria-labelledby="districts"><h2 id="districts">${area} 출장 상담 지역</h2>${groups('legal')}<details><summary>행정 읍·면·동 전체 보기</summary>${groups('administrative')}</details><p>주소와 증상을 알려주시면 출장 가능 여부를 안내합니다.</p></section>`;
}

function districtDetails(area, coverage=districtCoverage(area)) {
  return `${coverage}
<section class="proof gangnam-feature" aria-labelledby="process"><div><h2 id="process">신라건축설비는 이렇게 점검합니다</h2><ol><li><strong>증상부터 확인합니다.</strong> 물이 고이는 곳과 역류하는 곳, 다른 배수구의 반응을 살핍니다.</li><li><strong>막힌 구간을 좁힙니다.</strong> 트랩과 연결부부터 확인하고 배관 안쪽은 현장에 따라 내시경으로 점검합니다.</li><li><strong>작업 뒤 결과를 확인합니다.</strong> 배수와 역류 여부, 작업한 연결부의 물샘을 살핍니다.</li></ol></div><figure><img src="/regional-images/gangnam-inspection.webp" width="960" height="640" loading="lazy" alt="배관 내시경 점검을 표현한 이미지"></figure></section>
<section class="gangnam-feature gangnam-brand" aria-labelledby="why-shilla"><div><p class="eyebrow">신라건축설비 누적 작업 30,000건 이상</p><h2 id="why-shilla">왜 신라건축설비인가요?</h2><p class="brand-lead">막힌 곳을 뚫고, 왜 막혔는지 설명합니다.</p><p>변기에 이물질이 걸린 경우와 여러 배수구가 동시에 역류하는 경우는 점검 범위가 다릅니다. 증상과 배관 상태를 확인해 세척·보수 범위를 안내하고 작업 후 배수를 다시 확인합니다.</p><p>반복되는 변기막힘·하수구막힘·싱크대막힘은 어느 설비에서 처음 시작됐는지 알려주세요.</p><a class="call" href="tel:18770558">${area} 배관 출장 상담 1877-0558</a></div><figure><img src="/regional-images/gangnam-team.webp" width="960" height="640" loading="lazy" alt="출장 장비를 준비하는 모습을 표현한 이미지"></figure></section>`;
}

function caseSection(rows, renderCard) {
  return rows.length ? `<section class="cases"><h2>실제 현장사례</h2><div class="board-list">${rows.map(renderCard).join('')}</div></section>` : '';
}

function renderFiles(cases, renderCard, serviceNames, cityForDistrict, districtSlug) {
  const files=[];
  const gyeonggi=Boolean(cityForDistrict);
  const province=gyeonggi?'경기도':'서울', directory=gyeonggi?'/gyeonggi/':'/seoul/', regionLabel=gyeonggi?'28개 시':'25개 구';
  const areas=gyeonggi?Object.fromEntries(Object.entries(gyeonggiCities).map(([slug,area])=>[slug,[area,Object.values(gyeonggiDongData[area].legal).flat().slice(0,3).join('·')]])):districts;
  const rowsFor=area=>cases.filter(c=>(gyeonggi?cityForDistrict(c.district):c.district)===area).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const listed=gyeonggi?gyeonggiCities:{...featured,...Object.fromEntries(Object.entries(districts).map(([slug,[area]])=>[slug,area]))};
  const cardsForDirectory=Object.entries(listed).map(([slug,area])=>`<a class="path-link" href="/${slug}/">${area} 배관 서비스</a>`).join('');
  const countyLink=gyeonggi?'<p><a href="/yangpyeong/">양평군 현장사례 보기 →</a></p>':'';
  files.push({path:`${directory.slice(1)}index.html`,content:layout({url:directory,province,directory,title:`${province} ${regionLabel} 배관 출장 서비스 | 신라건축설비`,description:`${province} ${regionLabel} 변기막힘, 하수구막힘, 싱크대막힘, 누수탐지, 배관공사 출장 상담과 지역별 작업 기록.`,area:`${province} ${regionLabel}`,heading:`${province} 지역별 배관 서비스`,lead:`출장 상담을 원하는 ${gyeonggi?'시':'구'}를 선택해 서비스와 점검 방법을 확인하세요.`,body:`<section><h2>${province} ${regionLabel}</h2><div class="path-links">${cardsForDirectory}</div>${countyLink}</section>`})});
  for (const [slug,[area,neighborhoods]] of Object.entries(areas)) {
    const url=`/${slug}/`;
    const rows=rowsFor(area);
    const cards=Object.entries(services).map(([key,[name,icon,symptom]])=>`<a class="service-card" href="${url}${key}/"><img class="service-icon" src="/icon-${icon}.webp" width="64" height="64" alt=""><div><h3>${name}</h3><p>${symptom}</p><span>점검 과정 보기 →</span></div></a>`).join('');
    const otherServices=[...new Set(rows.filter(c=>!gyeonggi||c.district===area).map(c=>c.service))].filter(key=>!services[key]&&serviceNames[key]);
    const related=otherServices.length?`<section><h2>그 밖의 작업 기록</h2><div class="path-links">${otherServices.map(key=>`<a class="path-link" href="${url}${key}/">${serviceNames[key]}</a>`).join('')}</div></section>`:'';
    const children=gyeonggi?[...new Set(rows.map(c=>c.district))].filter(name=>name!==area):[];
    const childLinks=children.length?`<section><h2>세부 지역 작업 기록</h2><div class="path-links">${children.map(name=>`<a class="path-link" href="/${districtSlug(name)}/">${name} 현장사례</a>`).join('')}</div></section>`:'';
    const trail=`<a href="${directory}">${province}</a>`;
    files.push({path:`${slug}/index.html`,content:layout({url,area,slug,province,directory,title:`${area} 배관 출장 | 변기막힘·하수구막힘·싱크대막힘 | 신라건축설비`,description:`${area} 변기막힘, 하수구막힘, 싱크대막힘, 누수탐지와 배관공사 상담. ${neighborhoods} 등 주소와 증상에 맞춰 점검 범위를 안내합니다.`,heading:`${area} 배관 출장`,lead:`${area} 아파트·주택·상가의 변기막힘·하수구막힘·싱크대막힘과 누수·배관 문제를 상담합니다.`,body:`<nav class="crumb" aria-label="현재 위치">${trail} / ${area}</nav><section><h2>어떤 문제가 생겼나요?</h2><div class="service-grid">${cards}</div></section>${districtDetails(area,gyeonggi?cityCoverage(area):undefined)}${related}${childLinks}${caseSection(rows,renderCard)}`})});
    for (const [key,[name,,symptom,diagnosis,work,first]] of Object.entries(services)) {
      const serviceUrl=`${url}${key}/`;
      const records=rows.filter(c=>c.service===key);
      files.push({path:`${slug}/${key}/index.html`,content:layout({url:serviceUrl,area,province,directory,title:`${area} ${name} 출장 점검 | 신라건축설비`,description:`${area} ${name} 출장 상담. ${symptom} 증상에 따른 현장 점검과 작업 후 확인 항목을 안내합니다.`,heading:`${area} ${name}`,lead:symptom,body:`<nav class="crumb" aria-label="현재 위치">${trail} / <a href="${url}">${area}</a> / ${name}</nav><section class="proof"><h2>현장에서 어디부터 보나요?</h2><p>${diagnosis}</p><h2>작업 방법과 마무리 확인</h2><p>${work}</p><h2>출장을 요청하기 전</h2><p>${first}</p><p>${neighborhoods} 등 ${area} 내 출장 가능 여부는 주소와 증상을 확인한 뒤 안내합니다.</p></section>${caseSection(records,renderCard)}<p class="back"><a href="${url}">${area} 전체 배관 서비스 →</a></p>`})});
    }
  }
  return files;
}

module.exports={renderFiles,districts,services,districtCoverage,gyeonggiCities,gyeonggiSlugs};
