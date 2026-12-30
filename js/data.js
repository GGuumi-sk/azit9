/* AZIT 9 — content */
const AZIT = {
  roles: [
    { id: 'helper', emo: '🤝', name: '누군가를 돕는 사람', line: '먼저 손 내미는 쪽' },
    { id: 'maker', emo: '🛠', name: '무언가를 만드는 사람', line: '손끝에서 시작하는 쪽' },
    { id: 'sibling', emo: '🌙', name: '동생을 챙기는 형·누나', line: '뒤에 있는 사람을 먼저 보는 쪽' },
    { id: 'planner', emo: '🗺', name: '내일을 설계하는 사람', line: '오늘을 내일로 잇는 쪽' },
    { id: 'mood', emo: '🔥', name: '팀의 분위기 메이커', line: '방의 온도를 바꾸는 쪽' }
  ],
  tags: ['빵', '커피', '음악', '그림', '산책', '영화', '글쓰기', '게임', '사진', '밤', '고양이', '자전거'],
  nickIdeas: ['모카', '윤슬', '단추', '새벽', '온도', '하루'],
  goalChips: ['단어 10개 보기', '산책 15분', '가족에게 안부 문자', '물 한 컵 마시기', '방 정리 5분', '좋아하는 노래 한 곡', '일찍 눕기'],
  crewQuotes: [
    '“잘해보려고 애쓴 흔적은 다 보여.<br>오늘은 그걸로 충분해.”',
    '“어제의 너보다 오늘의 네가 조금 더 솔직해졌으면 좋겠어.”',
    '“잘 만든 것보다, 끝까지 만든 게 더 멋진 거야.”',
    '“네가 문을 열었으니까 오늘 이 방이 열린 거야.”',
    '“서두르지 마. 여긴 네가 돌아오는 자리니까.”'
  ],
  crewTodays: [
    '문을 여는 것만으로 오늘의 한 컷은 이미 찍혔어.',
    '아무것도 안 한 하루도 네 하루야. 그걸 인정하는 연습부터.',
    '오늘 마음에 걸린 것 하나만 내려놓아도 성공이야.',
    '네가 좋아하는 것 하나를 오늘 다시 만져봐.',
    '잘 모르겠으면, 잘 모르겠다고 말해도 돼.'
  ],
  stampsPraise: [
    '왔구나, {n}. 오늘 네가 여기 앉은 것만으로 이 방은 조금 더 따뜻해졌어.',
    '{n}, 오늘도 자리 지켜줬네. 이 도장은 네가 여기 있었다는 증거야.',
    '네가 문을 열 때마다 이 방의 불이 하나씩 켜지는 기분이야. 고마워, {n}.',
    '{n}, 잘 왔어. 오늘 하루가 어땠든, 여기까진 잘 걸어왔어.',
    '도장 하나에는 하루가 들어 있어. {n}의 그 하루, 여기 잘 보관해둘게.'
  ],
  arts: [
    { id: 'a1', title: '금빛 이음', medium: '도자기, 금 · 2026', img: 'assets/art/01.webp',
      desc: '깨진 자리를 감춘 대신 금으로 이어 붙였다. 이음매마다 오후의 빛이 오래 머문다.' },
    { id: 'a2', title: '빛이 머문 자리', medium: '벽, 오후의 빛 · 2026', img: 'assets/art/02.webp',
      desc: '벽의 좁은 틈으로 빛이 들어와 바닥에 누웠다. 어둠이 길어질수록 빛의 온도가 또렷해진다.' },
    { id: 'a3', title: '새벽 다섯 시의 호수', medium: '호수, 안개, 등불 · 2026', img: 'assets/art/03.webp',
      desc: '아직 아무도 깨어나지 않은 시간. 호숫가의 작은 등불 하나가 물 위에 긴 금을 그린다.' },
    { id: 'a4', title: '비 갠 창가', medium: '창, 커튼, 햇살 · 2026', img: 'assets/art/04.webp',
      desc: '비가 그친 오후, 젖은 창으로 햇빛이 스며든다. 화분의 잎이 천천히 빛을 따라간다.' },
    { id: 'a5', title: '서로를 켜는 방법', medium: '등불 두 개, 어둠 · 2026', img: 'assets/art/05.webp',
      desc: '두 개의 등불이 마주 보며 각자의 불빛을 상대의 유리에 비춘다. 하나가 꺼져도 다른 하나가 남아 있다.' },
    { id: 'a6', title: '두 손의 선', medium: '린넨 위의 안료 · 2026', img: 'assets/art/06.webp',
      desc: '테라코타와 세이지의 두 선이 서로를 감아 올라간다. 끝까지 붙잡지 않아도 이어져 있는 모양.' },
    { id: 'a7', title: '같은 방향의 그림자', medium: '저녁 길, 노을 · 2026', img: 'assets/art/07.webp',
      desc: '해가 낮게 기울면 두 그림자가 길게 나란히 놓인다. 말없이 같은 방향으로 걷는 시간.' },
    { id: 'a8', title: '식지 않는 대화', medium: '두 잔, 김 · 2026', img: 'assets/art/08.webp',
      desc: '두 잔에서 올라온 김이 하나의 선으로 이어진다. 아직 할 말이 남아 있다는 뜻.' }
  ],
  curatorNotes: [
    '그 문장이 이 작품의 가장 좋은 캡션이야. 남겨줘서 고마워.',
    '네가 본 게 맞아. 이 작품은 딱 그런 걸 보라고 걸어둔 거야.',
    '읽고 나서 내가 한참 작품을 다시 봤어. 고마워.',
    '짧아도 충분해. 감상은 길이로 재는 게 아니니까.',
    '그 마음, 이 방에 오래 남겨둘게. 다음에 와서 다시 읽어봐도 좋아.'
  ],
  thoughts: ['난 어차피 안 돼', '다 내 탓이야', '난 왜 이것밖에 못 하지', '아무도 날 신경 안 써', '또 실패할 거야'],
  evidence: ['그런 날도 있었지만, 다 그런 건 아니었어', '상황이 힘든 거지 내가 틀린 건 아니야', '나를 좋아하는 사람도 분명히 있어', '잘된 날도 있었고, 그건 내가 만든 거야'],
  balanced: ['아직은 잘 모르는 것뿐이야', '잘된 날도 분명히 있었어', '상황이 힘든 거지, 내가 나쁜 건 아니야', '나는 지금 배우는 중이야', '오늘은 아무것도 못 해도 내일의 내가 이어갈 거야'],
  labels: ['눈치 보는 편', '말수 적은 애', '혼자 있는 게 편함', '다 귀찮음', '실수하면 큰일 날 것 같음', '기대가 버거움', '설명하기 귀찮음', '속마음 숨기는 편'],
  trueTags: ['다시 시작하는 사람', '만드는 사람', '챙기는 사람', '오늘을 사는 사람', '말없이 해내는 사람', '웃게 하는 사람', '나'],
  labelAfter: [
    '그 이름, 훨씬 잘 어울려. 원래 네 이름은 네가 정하는 거야.',
    '떼어낸 자리에 새 이름을 달았네. 이제 이 방에선 그 이름으로 불러줄게.',
    '남이 붙인 이름보다 네가 고른 이름이 오래 남는 법이야. 잘 골랐어.',
    '그 꼬리표, 여기 두고 가. 가벼워진 걸음으로 돌아가.'
  ],
  diaryComments: {
    hard: [
      '오늘 많이 무거웠구나. 그걸 여기까지 들고 와서 내려놓은 것만으로도 대단한 거야.',
      '힘든 날을 숨기지 않고 적어줬네. 네 하루를 그렇게 대해주는 사람이 있다는 게 중요해.',
      '그 마음 그대로 있어도 돼. 오늘은 해결보다 버티는 게 더 큰일이야.'
    ],
    good: [
      '오늘 네 안에 이런 장면이 있었다는 걸 기억해둘게. 나중에 힘들 때 꺼내보라고.',
      '좋았던 걸 놓치지 않고 적었구나. 그게 네 하루를 두 번 살게 해.',
      '읽는 나도 기분이 좋아졌어. 오늘 하루 잘 건넜다, {n}.'
    ],
    neutral: [
      '오늘 네 하루를 이렇게 남겨줬구나. 별일 없어 보이는 날도 기록해두면 나중에 다 길이 돼.',
      '한 줄이라도 충분해. 네가 오늘 여기 있었다는 사실이 남았으니까.',
      '조용한 하루였어도 네가 그걸 알아차린 건 대단한 거야. 고마워, {n}.'
    ]
  },
  musicReactions: [
    ['모카', '이 노래 새벽에 듣기 딱이야'],
    ['윤슬', '플레이리스트에 저장했어'],
    ['단추', '가사가 오늘 내 마음이랑 똑같네'],
    ['새벽', '이 곡 듣고 한참 멍했어'],
    ['온도', '방 온도가 2도쯤 올라간 기분'],
    ['하루', '출근길에 틀어봐야지']
  ],
  fortunes: [
    '오늘은 잘하는 것보다, 하고 싶은 걸 하나 골라도 좋은 날.',
    '네가 미룬 그 일, 사실 오늘 안 해도 괜찮아.',
    '누군가 네 말을 기다리고 있어. 먼저 연락해봐도 좋아.',
    '오늘은 천천히 걸어도 늦지 않아.',
    '마음에 걸린 그 말, 네 잘못이 아닐 수도 있어.',
    '작은 걸 끝내는 사람이 결국 큰 걸 만들어.',
    '오늘의 너는 어제의 너보다 한 뼘 더 자랐어.',
    '모르는 채로 시작해도 괜찮아. 시작이 먼저야.',
    '네가 좋아하는 냄새를 한 번 맡아봐. 그게 오늘의 신호야.',
    '기분이 안 좋으면, 안 좋다고 말해도 돼.',
    '누군가에게 잘 보이려고 애쓴 만큼, 너에게도 다정해져봐.',
    '오늘은 아무것도 안 해도, 네 자리는 그대로야.',
    '한 번 쉬어가는 건 포기가 아니야.',
    '네가 만든 것 하나가 누군가의 하루를 바꿀 수도 있어.',
    '오늘은 평범해도 괜찮아. 평범한 날이 제일 오래 기억나.',
    '마음이 급할수록 한 번만 더 천천히.',
    '네 이름을 네가 먼저 불러줘. 그게 시작이야.',
    '오늘 문을 연 너에게, 작은 박수.',
    '잘 모르겠으면, 잘 모르겠다고 말해도 돼.',
    '네 속도로 가. 남의 속도는 네 속도가 아니야.',
    '내일의 너도 오늘의 너를 자랑스러워할 거야.'
  ],
  webtoon: {
    id: 'w1',
    title: '새벽 1시, 동네 편의점 앞',
    meta: '4컷 · 3분 · 밤의 온도',
    logline: '집에 가기 싫은 밤, 편의점 앞에서 만난 작은 손님과 아주 이상한 초대.',
    cuts: [
      { img: 'assets/story/cut1.webp', cap: '새벽 1시. 집에 가기 싫어서, 편의점 앞 계단에 앉아 휴대폰만 봤다. 화면이 밝으면 덜 외로워 보여서.' },
      { img: 'assets/story/cut2.webp', cap: '그때, 어디서 왔는지 모를 강아지 한 마리가 내 옆에 앉았다. 아주 익숙한 얼굴로.' },
      { img: 'assets/story/cut3.webp', cap: '물 한 모금을 건넸을 뿐인데, 이 녀석이 내 손을 핥았다. 이상하게, 그게 컸다.' },
      { img: 'assets/story/cut4.webp', cap: '“이 강아지가 사람 보는 눈이 있거든. 너, 알바할래?”', quote: '그날 처음으로, 내 하루에 누군가의 초대가 생겼다.' }
    ],
    ending: '다음 날, 알바 첫 출근. 강아지 이름은 ‘사장님’이었다.'
  },
  novels: [
    {
      id: 'n1', title: '단톡방 전송 3초 전', genre: '학원 · 우정', time: '6분',
      cover: 'assets/story/cover1.webp',
      teaser: '지갑 도둑이라는 소문, 38명짜리 단톡방, 그리고 보내기 버튼 위의 엄지. 3초가 모든 걸 바꿨다.',
      body: [
        { t: 'p', v: '도윤의 엄지가 화면 위에서 멈췄다. 단톡방 이름은 ‘2학년 3반 공식 아니고 비공식’. 인원 38명. 입력창에는 벌써 여섯 줄이 들어가 있었다.' },
        { t: 'p', v: '세라의 지갑이 사라진 건 6교시가 끝나고 10분 뒤였다. 도윤이 마지막으로 교실에 남아 청소를 했다는 말이 어디서부터인가 돌았다. 그리고 하람이 그 말을 했다는 버전도 같이 돌았다.' },
        { t: 'p', v: '도윤은 하람이 제일 싫었다. 아니, 정확히는 하람이 자기 이름을 입에 올렸다는 게 제일 싫었다.' },
        { t: 'draft', label: '보내기 3초 전', v: '야 김하람. 너가 무슨 말 하고 다녔는지 다 알아. 지갑 없어진 것도 다 너 때문인 거 알지? 내일 학교에서 봐.' },
        { t: 'p', v: '보내기 버튼 위에 엄지가 떠 있었다. 3초. 그 3초에 화면이 위에서 내려왔다.' },
        { t: 'chat', who: '하람', side: 'them', v: '야' },
        { t: 'chat', who: '하람', side: 'them', v: '너 지금 단톡에 뭐 보내려는 거 아니지' },
        { t: 'chat', who: '하람', side: 'them', v: '3초째 점만 치고 있던데' },
        { t: 'p', v: '도윤은 숨을 삼켰다. 하람은 단톡방을 보고 있었다. 자기가 뭘 쓰려는지도 모르는 채로.' },
        { t: 'chat', who: '하람', side: 'them', v: '지갑 찾았어. 세라 가방 안쪽 주머니에 있었대. 세라가 지금 단톡에 사과 올리는 중.' },
        { t: 'chat', who: '하람', side: 'them', v: '그리고 나 너한테 그런 말 안 했어. “도윤이 마지막까지 청소했대”라고 했지. 누가 중간에서 자른 거야.' },
        { t: 'chat', who: '하람', side: 'them', v: '너 지금 그거 보내면, 내일 38명이 너를 “화난 애”로 기억할 거야. 진짜 네 편이 없어져.' },
        { t: 'p', v: '도윤은 입력창을 봤다. 여섯 줄. 커서가 깜빡였다. 그는 천천히, 한 글자씩 지웠다.' },
        { t: 'chat', who: '도윤', side: 'me', v: '오타였어.' },
        { t: 'chat', who: '하람', side: 'them', v: '여섯 줄짜리 오타?' },
        { t: 'chat', who: '도윤', side: 'me', v: '손가락이 미끄러졌어.' },
        { t: 'p', v: '하람이 보낸 웃음 표시가 세 개 떴다. 도윤은 그게 이상하게 오래 화면에 남아 있는 것 같았다.' },
        { t: 'divider' },
        { t: 'p', v: '그날 밤 11시 58분, 단톡방에는 세라의 사과와 함께 지갑 사진이 올라왔다. 지갑은 세라 가방 안쪽 주머니에, 아주 편안한 얼굴로 누워 있었다.' },
        { t: 'chat', who: '세라', side: 'them', v: '지갑이 여기 있었어요... 제가 새 가방이라고 신나서...' },
        { t: 'chat', who: '민재', side: 'them', v: '지갑이 발표라도 하려나' },
        { t: 'chat', who: '지훈', side: 'them', v: 'ㅋㅋㅋㅋㅋㅋ' },
        { t: 'chat', who: '도윤', side: 'me', v: '얘가 발표라도 하려나봐' },
        { t: 'p', v: '단톡방이 터졌다. 아까까지 도윤을 지갑 도둑으로 기억하던 사람들이, 1분 만에 그를 웃긴 애로 기억하기 시작했다. 인터넷은 원래 그렇다. 무섭고, 또 고맙다.' },
        { t: 'p', v: '하람이 1:1로 메시지를 보냈다.' },
        { t: 'chat', who: '하람', side: 'them', v: '아까 그 긴 글, 3초만 더 있었으면 진짜 단톡방 터졌다.' },
        { t: 'chat', who: '도윤', side: 'me', v: '안 보냈어.' },
        { t: 'chat', who: '하람', side: 'them', v: '점 세 개는 봤는데.' },
        { t: 'chat', who: '도윤', side: 'me', v: '오타야.' },
        { t: 'chat', who: '하람', side: 'them', v: 'ㅋㅋㅋㅋ 내일 밥 사.' },
        { t: 'p', v: '도윤은 대답 대신 웃는 표시를 보냈다. 그리고 그날부터, 단톡방에 뭔가 쓰기 전에 3초만 하늘을 본다. 가끔 그 3초에 하람이 먼저 메시지를 보낸다. “야, 지금 또 점 치고 있지?”' }
      ]
    },
    {
      id: 'n2', title: '아무도 모르는 내 작업실', genre: '성장 · 만들기', time: '7분',
      cover: 'assets/story/cover2.webp',
      teaser: '‘딱지’라는 별명, 반지하 방의 작은 불빛, 그리고 아무도 예상 못 한 손. 고장 난 카메라 하나가 교실을 바꿨다.',
      body: [
        { t: 'p', v: '은호의 별명은 ‘딱지’였다. 중학교 때 누군가가 붙였고, 고등학교까지 따라왔다. 이유는 딱 하나. 은호가 뭘 자꾸 만지고, 뭘 자꾸 고치고, 가끔 뭘 자꾸 부쉈기 때문이다.' },
        { t: 'p', v: '은호의 자리는 교실 맨 뒤, 창가. 책상 서랍에는 드라이버, 니퍼, 작은 나사통이 살았다. 선생님은 “수업 시간에 만지작거리지 마라”고 했고, 은호는 매번 “네”라고 대답하고 매번 만지작거렸다.' },
        { t: 'p', v: '집에서는 반지하 방이 그의 작업실이었다. 스탠드 하나, 낡은 스피커 두 개, 친구가 버린 키보드, 그리고 아주 작은 3D 프린터. 밤마다 그 방에서 무언가가 조용히 태어났다.' },
        { t: 'p', v: '축제 일주일 전, 지안의 카메라가 죽었다. 부스 사진을 다 찍어야 하는데, 렌즈를 넣다가 ‘드득’ 소리가 났다고 했다. 수리점은 축제 끝나야 된다고 했다. 지안은 점심시간에 조용히 울었다.' },
        { t: 'p', v: '선생님이 물었다. “혹시 이거 고칠 수 있는 사람?” 교실은 조용했다. 은호는 손을 들었다. 아무도, 정말 아무도 그 손을 예상하지 못했다.' },
        { t: 'p', v: '민재가 웃었다. “딱지가 고친다고? 고치다가 더 부수는 거 아니야?” 은호는 대답하지 않았다. 그냥 카메라를 받아 들고, 조심스럽게 가방에 넣었다.' },
        { t: 'p', v: '그날 밤, 반지하 방의 불이 새벽 2시까지 켜져 있었다. 작은 나사가 하나씩 풀리고, 렌즈 경통이 다시 자리를 찾고, 손끝이 조금 떨렸다. 은호는 실패하면 어쩌지, 라는 생각을 하지 않으려고 라디오를 틀었다.' },
        { t: 'p', v: '다음 날, 카메라가 살아 돌아왔다. 초점도 맞고, 플래시도 터졌다. 지안이 사진을 한 장 찍고, 화면을 보다가 소리를 질렀다. “야! 이거 되잖아!”' },
        { t: 'p', v: '민재가 다가와 카메라를 들여다봤다. “진짜? 딱지가?” 은호는 그 말에 처음으로 대꾸했다. “딱지 말고, 은호.”' },
        { t: 'p', v: '교실이 1초쯤 조용해졌다. 지안이 웃으면서 말했다. “은호야, 축제 부스 조명도 만들어줄 수 있어? 우리 부스, 진짜 예쁘게 해보고 싶어.”' },
        { t: 'p', v: '그다음 날, 선생님이 교무실에서 부러진 스테이플러를 들고 왔다. “이거... 혹시?” 은호는 5분 만에 고쳤다. 선생님은 옆 반 선생님께 작게 말했다. “우리 반에 이런 애 있었어?”' },
        { t: 'p', v: '그날부터 은호의 책상에는 나사 대신 종이컵과 간식이 쌓였다. 민재가 가끔 와서 “이거 왜 이렇게 됨?”이라고 물었고, 은호는 “이게 이래서”라고 설명했다. 설명이 길어지면 민재가 “아 몰라, 근데 멋있다”라고 말했다.' },
        { t: 'p', v: '축제 날, 부스 조명이 켜졌다. 작은 전구들이 천장을 따라 흐르고, 사진이 벽에 걸리고, 지안이 찍은 사진 속 사람들이 웃고 있었다. 선생님이 와서 “이거 은호가 다 만든 거야?”라고 물었다. 은호는 고개를 끄덕였다.' },
        { t: 'p', v: '축제가 끝나고, 지안이 봉투를 하나 건넸다. 열어보니 나사가 가득했다. “선물인데, 왜 나사야?” “네가 좋아하는 거잖아. 아니야?” 은호는 그게 너무 웃겨서 한참 웃었다.' },
        { t: 'p', v: '그날 이후, 딱지라고 부르는 사람은 거의 없어졌다. 대신 ‘작업실’이라는 별명이 생겼다. 은호는 그 별명이 마음에 들었다. 아무도 모르는 작업실이, 어느 날 제일 시끄러운 곳이 되었으니까.' },
        { t: 'p', v: '여전히 반지하 방의 불은 밤마다 켜진다. 다만 이제, 초대받은 사람이 몇 명 있다.' }
      ]
    }
  ],
  badges: [
    { id: 'first', name: '첫 도장', icon: 'stamp', need: s => s.stamps >= 1 },
    { id: 'week', name: '7일의 자리', icon: 'flame', need: s => s.stamps >= 7 },
    { id: 'thirty', name: '30일의 자리', icon: 'spark', need: s => s.stamps >= 30 },
    { id: 'maker', name: '첫 메뉴', icon: 'whisk', need: s => s.works.length >= 1 },
    { id: 'menu3', name: '메뉴판 주인', icon: 'frame', need: s => s.works.length >= 3 },
    { id: 'goal3', name: '작은 것의 힘', icon: 'check', need: s => s.goals.filter(g => g.done).length >= 3 },
    { id: 'letter', name: '보낸 편지', icon: 'letter', need: s => s.letters.length >= 1 },
    { id: 'label', name: '내 이름', icon: 'spark', need: s => s.labels.length >= 1 },
    { id: 'diary', name: '오늘의 기록자', icon: 'leaf', need: s => s.diary.length >= 3 },
    { id: 'art', name: '전시관 단골', icon: 'frame', need: s => Object.keys(s.notes).length >= 3 },
    { id: 'story', name: '이야기 손님', icon: 'book', need: s => Object.keys(s.storyNotes || {}).length >= 1 },
    { id: 'room3', name: '내 방의 주인', icon: 'star', need: s => (s.room && s.room.owned ? s.room.owned.length : 0) >= 3 },
    { id: 'capsule1', name: '미래의 나에게', icon: 'clock', need: s => (s.capsules || []).length >= 1 },
    { id: 'bolt', name: '첫 생존', icon: 'bolt', need: s => !!(s.life && Object.keys(s.life.survival || {}).some(k => ((s.life.survival[k] || {}).ends || []).length >= 1)) },
    { id: 'rewind', name: '되감기 장인', icon: 'rewind', need: s => !!(s.life && Object.keys(s.life.survival || {}).some(k => (s.life.survival[k] || {}).compared)) },
    { id: 'qday', name: '오늘의 주인', icon: 'flag', need: s => !!(s.life && (s.life.questDone || 0) >= 1) },
    { id: 'pace', name: '페이스메이커', icon: 'heart', need: s => !!(s.life && s.life.limit && (s.life.limit.passes || 0) >= 1) },
    { id: 'mate', name: '크루 메이트', icon: 'check', need: s => !!(s.life && s.life.coop && (s.life.coop.clears || 0) >= 1) },
    { id: 'helper', name: '한 줄 구조대', icon: 'hand', need: s => !!(s.life && s.life.sos && (Object.keys(s.life.sos.peers || {}).length >= 1 || (s.life.sos.builds || 0) >= 1)) },
    { id: 'far', name: '한 걸음 더', icon: 'eye', need: s => !!(s.life && s.life.sos && Object.keys(s.life.sos.dilemmas || {}).length >= 1) },
    { id: 'dare', name: '첫 도전 스탬프', icon: 'spark', need: s => !!(s.life && (s.life.challengeStamps || 0) >= 1) }
  ],

  /* 내 아지트 방 소품 — x,y는 800×500 방 안 배치 좌표(왼쪽·바닥선), s는 크기 배율 */
  roomItems: [
    {
      id: 'mug', name: '머그컵', price: 12, note: '식지 않은 온기', x: 430, y: 300, s: .36, bh: 110,
      art: () => '<ellipse cx="48" cy="100" rx="28" ry="5" fill="#0B0806" opacity=".35"/>' +
        '<path d="M74 44h6a14 14 0 0 1 0 28h-6v-7h5a7 7 0 0 0 0-14h-5z" fill="#B4613F"/>' +
        '<path d="M22 34h52v42a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z" fill="#C8714D"/>' +
        '<ellipse cx="48" cy="34" rx="26" ry="6.5" fill="#4A2E22"/>' +
        '<ellipse cx="48" cy="33" rx="21" ry="4.6" fill="#6E4430"/>' +
        '<path d="M24 48v24" stroke="#F3E9DA" stroke-opacity=".14" stroke-width="3" stroke-linecap="round"/>' +
        '<g stroke="#F3E9DA" stroke-opacity=".4" fill="none" stroke-linecap="round" stroke-width="2.4"><path d="M38 20c-4-6 3-9 0-15"/><path d="M54 18c-4-6 3-9 0-15"/></g>'
    },
    {
      id: 'camera', name: '필름카메라', price: 18, note: '아직 안 현상한 하루', x: 300, y: 300, s: .8, bh: 76,
      art: () => '<ellipse cx="50" cy="70" rx="34" ry="4.5" fill="#0B0806" opacity=".35"/>' +
        '<rect x="10" y="24" width="80" height="42" rx="7" fill="#33291F"/>' +
        '<rect x="10" y="18" width="80" height="12" rx="5" fill="#43352A"/>' +
        '<rect x="56" y="10" width="18" height="9" rx="2.5" fill="#43352A"/>' +
        '<circle cx="24" cy="14" r="4" fill="#C8714D"/>' +
        '<circle cx="46" cy="45" r="17" fill="#15100C" stroke="#E9A94F" stroke-opacity=".7" stroke-width="2"/>' +
        '<circle cx="46" cy="45" r="9" fill="#4C3A2C"/>' +
        '<circle cx="42" cy="41" r="3" fill="#F3E9DA" opacity=".3"/>' +
        '<rect x="70" y="31" width="14" height="7" rx="2" fill="#E9A94F" opacity=".45"/>' +
        '<path d="M12 60h76" stroke="#F3E9DA" stroke-opacity=".08" stroke-width="2"/>'
    },
    {
      id: 'lamp', name: '웜 무드등', price: 26, note: '불 끄기 아쉬운 빛', x: 224, y: 300, s: .72, bh: 104,
      art: () => '<ellipse cx="50" cy="98" rx="26" ry="5" fill="#0B0806" opacity=".4"/>' +
        '<rect x="45" y="64" width="10" height="34" rx="4" fill="#7A5535"/>' +
        '<ellipse cx="50" cy="97" rx="21" ry="4" fill="#6B4A32"/>' +
        '<path d="M24 68c0-24 12-40 26-40s26 16 26 40z" fill="#F4C57C" opacity=".92"/>' +
        '<path d="M30 66c0-20 9-34 20-34s20 14 20 34z" fill="#FFD9A0" opacity=".75"/>' +
        '<circle cx="50" cy="55" r="13" fill="#FFF0D2" opacity=".6"/>' +
        '<g stroke="#F4C57C" stroke-opacity=".3" stroke-linecap="round" stroke-width="2"><path d="M50 16v-8"/><path d="M28 25l-6-6"/><path d="M72 25l6-6"/></g>'
    },
    {
      id: 'poster', name: '빈티지 포스터', price: 20, note: '어딘가의 여름', x: 630, y: 210, s: .95, bh: 138,
      art: () => '<rect x="4" y="4" width="92" height="130" rx="3" fill="#E9DAC1"/>' +
        '<circle cx="50" cy="46" r="20" fill="#C8714D"/>' +
        '<g stroke="#C8714D" stroke-width="2.4" stroke-linecap="round" opacity=".65"><path d="M50 17v-6"/><path d="M50 75v6"/><path d="M21 46h-6"/><path d="M79 46h6"/></g>' +
        '<path d="M4 98c14-10 26-10 38 0 12 10 24 10 46 0v32H4z" fill="#6F8A66" opacity=".9"/>' +
        '<path d="M4 114c16-8 30-6 44 2 12 6 24 6 48-2v16H4z" fill="#93A78D" opacity=".8"/>' +
        '<g fill="#8A6440" opacity=".55"><rect x="16" y="86" width="26" height="3" rx="1.5"/><rect x="16" y="92" width="15" height="3" rx="1.5"/></g>' +
        '<rect x="4" y="4" width="92" height="130" rx="3" fill="none" stroke="#8A6440" stroke-width="3"/>'
    },
    {
      id: 'plant', name: '몬스테라 화분', price: 24, note: '조용히 크는 것', x: 686, y: 446, s: .82, bh: 142,
      art: () => '<ellipse cx="50" cy="136" rx="30" ry="5" fill="#0B0806" opacity=".35"/>' +
        '<path d="M50 94V42" stroke="#5E7A57" stroke-width="3"/>' +
        '<path d="M50 76c-16-2-26-12-26-24 14-2 26 8 26 24z" fill="#6F8A66"/>' +
        '<path d="M50 62c16-2 26-12 26-24-14 1-26 10-26 24z" fill="#93A78D"/>' +
        '<path d="M50 50c-12-6-16-18-12-30 12 4 16 16 12 30z" fill="#93A78D"/>' +
        '<path d="M50 44c10-8 12-20 6-30-10 6-12 18-6 30z" fill="#6F8A66"/>' +
        '<path d="M30 94h40l-5 36a6 6 0 0 1-6 5H41a6 6 0 0 1-6-5z" fill="#C8714D"/>' +
        '<rect x="27" y="88" width="46" height="10" rx="3" fill="#B4613F"/>'
    },
    {
      id: 'headset', name: '스튜디오 헤드셋', price: 28, note: '세상 소리 잠깐 끄기', x: 506, y: 242, s: .62, bh: 94,
      art: () => '<circle cx="50" cy="6" r="3.4" fill="#E9A94F"/>' +
        '<path d="M18 60V44a32 32 0 0 1 64 0v16" fill="none" stroke="#CDBDA7" stroke-width="7" stroke-linecap="round"/>' +
        '<rect x="6" y="52" width="22" height="34" rx="9" fill="#33291F" stroke="#CDBDA7" stroke-width="3"/>' +
        '<rect x="72" y="52" width="22" height="34" rx="9" fill="#33291F" stroke="#CDBDA7" stroke-width="3"/>' +
        '<rect x="11" y="60" width="12" height="18" rx="6" fill="#E9A94F" opacity=".5"/>' +
        '<rect x="77" y="60" width="12" height="18" rx="6" fill="#E9A94F" opacity=".5"/>'
    },
    {
      id: 'lp', name: 'LP 턴테이블', price: 34, note: '바늘 떨어지는 소리', x: 476, y: 300, s: .84, bh: 88,
      art: () => '<ellipse cx="60" cy="84" rx="50" ry="5" fill="#0B0806" opacity=".35"/>' +
        '<rect x="10" y="48" width="100" height="34" rx="6" fill="#3B2E24"/>' +
        '<ellipse cx="52" cy="48" rx="42" ry="13" fill="#4C3B2D"/>' +
        '<ellipse cx="52" cy="46" rx="34" ry="10.5" fill="#15100C"/>' +
        '<ellipse cx="52" cy="46" rx="22" ry="6.6" fill="none" stroke="#F3E9DA" stroke-opacity=".12" stroke-width="1.2"/>' +
        '<ellipse cx="52" cy="46" rx="11" ry="3.6" fill="#E9A94F"/>' +
        '<circle cx="94" cy="26" r="5" fill="#CDBDA7"/>' +
        '<path d="M94 26l-6 12" stroke="#CDBDA7" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="98" cy="62" r="4" fill="#C8714D"/>' +
        '<rect x="18" y="66" width="24" height="4" rx="2" fill="#F3E9DA" opacity=".12"/>'
    },
    {
      id: 'cat', name: '고양이', price: 38, note: '먼저 와서 앉는 손님', x: 300, y: 452, s: .92, bh: 104,
      art: () => '<ellipse cx="54" cy="98" rx="32" ry="5" fill="#0B0806" opacity=".3"/>' +
        '<path d="M82 94c16-4 18-18 8-26" fill="none" stroke="#4E3D31" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M28 96c-4-24 6-38 22-38s26 14 22 38z" fill="#584437"/>' +
        '<circle cx="50" cy="46" r="22" fill="#584437"/>' +
        '<path d="M32 32l-5-18 17 9z" fill="#584437"/><path d="M68 32l5-18-17 9z" fill="#584437"/>' +
        '<path d="M35 30l-3-11 10 5z" fill="#C8714D" opacity=".55"/><path d="M65 30l3-11-10 5z" fill="#C8714D" opacity=".55"/>' +
        '<ellipse cx="50" cy="56" rx="12" ry="7.5" fill="#E4D3BC" opacity=".85"/>' +
        '<g fill="#E9A94F"><ellipse cx="41" cy="44" rx="3.4" ry="3.8"/><ellipse cx="59" cy="44" rx="3.4" ry="3.8"/></g>' +
        '<g fill="#1B1410"><ellipse cx="41" cy="44" rx="1.3" ry="3.1"/><ellipse cx="59" cy="44" rx="1.3" ry="3.1"/></g>' +
        '<path d="M50 52l-2.6 3.2h5.2z" fill="#C8714D"/>' +
        '<path d="M50 55.2v2M50 57.2c-2 1.8-4 1.6-5 .6M50 57.2c2 1.8 4 1.6 5 .6" stroke="#1B1410" stroke-opacity=".5" stroke-width="1.2" fill="none"/>' +
        '<g stroke="#E4D3BC" stroke-opacity=".4" stroke-width="1.2"><path d="M38 58h-13M38 62h-13M62 58h13M62 62h13"/></g>'
    },
    {
      id: 'neon', name: '네온사인', price: 42, note: '돌아오라고 켜두는 불', x: 318, y: 176, s: .85, bh: 84, bw: 180,
      art: () => '<path d="M90 78v6" stroke="#CDBDA7" stroke-opacity=".35" stroke-width="2"/>' +
        '<text x="90" y="58" text-anchor="middle" font-family="Noto Serif KR,Georgia,serif" font-size="48" font-weight="700" fill="none" stroke="#E9A94F" stroke-opacity=".22" stroke-width="12">AZIT 9</text>' +
        '<text x="90" y="58" text-anchor="middle" font-family="Noto Serif KR,Georgia,serif" font-size="48" font-weight="700" fill="#F4C57C" stroke="#FFF0D2" stroke-opacity=".45" stroke-width="1.2">AZIT 9</text>' +
        '<g fill="#F4C57C"><circle cx="16" cy="26" r="2.6"/><circle cx="168" cy="34" r="2"/></g>'
    },
    {
      id: 'board', name: '스케이트보드', price: 48, note: '퇴근길에 기대둔 것', x: 590, y: 458, s: .85, bh: 224,
      art: () => '<ellipse cx="52" cy="218" rx="28" ry="5" fill="#0B0806" opacity=".35"/>' +
        '<g transform="rotate(-7 50 112)">' +
        '<rect x="26" y="8" width="48" height="208" rx="24" fill="#C8714D"/>' +
        '<rect x="34" y="8" width="13" height="208" rx="6.5" fill="#D98A66" opacity=".55"/>' +
        '<rect x="26" y="8" width="48" height="208" rx="24" fill="none" stroke="#8E4A32" stroke-width="3"/>' +
        '<path d="M26 62h48M26 152h48" stroke="#F3E9DA" stroke-opacity=".22" stroke-width="3"/>' +
        '<circle cx="50" cy="35" r="5" fill="#3B2E24"/><circle cx="50" cy="189" r="5" fill="#3B2E24"/>' +
        '<rect x="14" y="44" width="14" height="8" rx="3" fill="#CDBDA7"/><rect x="72" y="44" width="14" height="8" rx="3" fill="#CDBDA7"/>' +
        '<rect x="14" y="172" width="14" height="8" rx="3" fill="#CDBDA7"/><rect x="72" y="172" width="14" height="8" rx="3" fill="#CDBDA7"/>' +
        '</g>'
    }
  ]
};
