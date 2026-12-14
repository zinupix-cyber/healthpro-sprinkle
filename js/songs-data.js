// songs for the floating player. lyrics: [start sec, end sec, "line", optional { en: "gloss" }]; an empty line is a breath between verses.
window.SITE_SONGS = [
  {
    id: 'that-day',
    hidden: true, // kept on file, off the player for now
    title: { ko: '그날의 나에게', en: 'To Me, On That Day' },
    artist: 'Steve Choo',
    src: 'audio/songs/that-day.mp3',
    mr: 'audio/songs/that-day-mr.mp3', // instrumental, for singing along
    dur: '3:01',
    // timings tapped by Steve with ?sync
    lyrics: [
      [2.99, 13.21, "음- 음- 음-"],
      [0, 0, ""],
      [13.36, 16.52, "퇴근길 지하철 창가에 비친"],
      [16.67, 19.8, "문득 낯설어진 얼굴을 봅니다"],
      [19.95, 23.06, "흐릿한 유리 너머 번지는 불빛에"],
      [23.21, 26.32, "어린 날의 내가 서 있네요"],
      [26.47, 29.35, "세상 모든 걸 다 가질 것처럼"],
      [29.5, 32.65, "두 주먹 쥐고 달려왔는데"],
      [32.8, 35.94, "어느새 내 두 손에 남은 건"],
      [36.09, 39.12, "바랜 영수증과 깊어진 침묵뿐"],
      [0, 0, ""],
      [39.27, 42.09, "다들 이렇게 살아가는 거라고"],
      [42.24, 45.18, "괜찮은 척 고개를 끄덕여 봐도"],
      [45.33, 47.98, "불 꺼진 방안 구석에 홀로 누우면"],
      [48.13, 51.24, "끝내 삼키지 못한 한숨이 흘러나와요"],
      [0, 0, ""],
      [51.39, 55.03, "그때의 나에게 무슨 말을 할까요"],
      [55.18, 58.18, "네가 꿈꿨던 내일에 와 있다고"],
      [58.33, 61.76, "환하게 웃으며 말할 수 있을까요"],
      [61.91, 63.86, "할 수 있을까요"],
      [64.01, 67.74, "어른이 되면 모든 걸 알 줄 알았는데"],
      [67.89, 70.24, "아직도 나는 길 잃은 아이처럼"],
      [70.39, 74.32, "찬 바람 부는 길 위를 서성이다"],
      [74.47, 90.16, "오늘도 그렇게 하루를 보냈네요"],
      [0, 0, ""],
      [90.31, 96.48, "달력 위의 동그라미는 늘어가고 (우-)"],
      [96.63, 103.11, "기다리던 내일은 어제가 되어 가죠 (우-)"],
      [103.26, 106.15, "기다리던 내일은 어제가 되어 가죠"],
      [106.3, 109.35, "누군가의 기대에 나를 맞추느라"],
      [109.5, 112.83, "정작 내 마음은 돌아보지 못했죠"],
      [112.98, 115.2, "오- 돌아보지 못해요"],
      [0, 0, ""],
      [115.35, 118.92, "그때의 나에게 무슨 말을 할까요"],
      [119.07, 122.14, "네가 꿈꿨던 내일에 와 있다고"],
      [122.29, 125.66, "환하게 웃으며 말할 수 있을까요"],
      [125.81, 127.71, "할 수 있을까요"],
      [127.86, 131.34, "어른이 되면 모든 걸 알 줄 알았는데"],
      [131.49, 134.22, "아직도 나는 길 잃은 아이처럼"],
      [134.37, 137.22, "찬 바람 부는 길 위를 서성이다"],
      [137.37, 141.69, "오늘도 그렇게 하루를 보냈네요"],
      [0, 0, ""],
      [141.84, 143.94, "그래도 작은 불빛 단 하나쯤은"],
      [144.09, 146.58, "아직 내 안에 남아 있기를"],
      [146.73, 148.54, "조금은 늦어도 괜찮아"],
      [148.69, 150.39, "잠시 멈춰 서도 괜찮다고"],
      [150.54, 153.52, "그 시절 네가 사랑했던 꿈처럼"],
      [153.67, 155.71, "다시 나를 믿어 볼 수 있기를"],
      [155.86, 157.41, "잊고 지냈던 나의 이름을"],
      [157.56, 159.99, "다시 따뜻하게 불러 볼 수 있기를"],
      [0, 0, ""],
      [160.14, 164.82, "수고했어 오늘 하루도 참 잘 견뎌왔어"],
      [164.97, 168.01, "지금 이대로도 어린 날의 내가 조용히 다가와"],
      [168.16, 170.88, "내 어깨에 작은 손을 얹고 괜찮다고"],
      [171.03, 177.03, "이제 괜찮다고 그토록 듣고 싶던 말을 건넵니다"]
    ]
  },
  {
    id: 'tilted-umbrella',
    hidden: true, // kept on file, off the player for now
    title: { ko: '기울어진 우산', en: 'The Tilted Umbrella' },
    artist: 'Steve Choo',
    src: 'audio/songs/tilted-umbrella.mp3',
    dur: '2:59',
    // no instrumental yet, so the vocal control stays hidden for this song.
    // timings tapped by Steve with ?sync
    lyrics: [
      [3.79, 9.87, "우산은 늘 내 쪽으로 기울어 있었어"],
      [10.02, 14.13, "네가 젖는 줄도 모르고 나는 웃었어"],
      [14.28, 16.86, "고맙단 말 한마디 안 했던가"],
      [0, 0, ""],
      [17.01, 19.74, "비 오는 날이면 넌 늘 말이 없었지"],
      [19.89, 23.24, "우산 하나 나눠 쓰고 걷던 그 길"],
      [23.39, 26.2, "나는 젖지 않아서 몰랐어"],
      [26.35, 29.72, "네 한쪽 어깨가 얼마나 차가웠는지"],
      [0, 0, ""],
      [29.87, 33.33, "늦은 밤 데리러 간다던 그날"],
      [33.48, 36.44, "괜찮다고 웃으며 끊어버린 나"],
      [36.59, 39.35, "그 골목 그 가로등 아래서"],
      [39.5, 42.93, "몇 번이나 넌 날 기다렸을까"],
      [0, 0, ""],
      [43.08, 48.6, "다 지나고 나서야 보여"],
      [48.75, 56.01, "사랑은 늘 조용한 쪽에 서 있었다는 걸"],
      [0, 0, ""],
      [56.16, 62.82, "우산은 늘 내 쪽으로 기울어 있었어"],
      [62.97, 67.57, "네가 젖는 줄도 모르고 나는 웃었어"],
      [67.72, 70.74, "고맙단 말 한마디 안 했던가"],
      [70.89, 76.11, "이제야 비 속에 혼자 서 보고 아네"],
      [76.26, 78.11, "너였구나"],
      [78.26, 83.12, "내 봄의 전부 너였구나"],
      [0, 0, ""],
      [83.27, 86.48, "이제는 우산을 혼자 쓰는데"],
      [86.63, 89.89, "자꾸만 한쪽으로 기울어져"],
      [90.04, 92.9, "아무도 없는 빈자리 쪽으로"],
      [93.05, 97.07, "습관처럼 너처럼"],
      [0, 0, ""],
      [97.22, 103.08, "혹시 어디선가 또 비를 만나면"],
      [103.23, 110.04, "누군가 네 쪽으로 우산을 기울여 주길"],
      [110.19, 113.35, "내가 못 해준 만큼"],
      [113.5, 117.18, "아니 그보다 조금 더"],
      [117.33, 123.24, "따뜻하게 젖지 않게"],
      [0, 0, ""],
      [123.39, 129.26, "우산은 늘 내 쪽으로 기울어 있었어"],
      [129.41, 134.1, "네가 없는 줄 알면서도 또 그래요"],
      [134.25, 137.32, "늦어버린 고맙단 말 대신에"],
      [137.47, 142.68, "오늘도 빈자리를 덮어줄게"],
      [142.83, 145.56, "너였구나"],
      [145.71, 165.04, "내 봄의 전부 너였구나"],
      [0, 0, ""],
      [165.19, 171.19, "비가 그치면 나도 조금은 괜찮아질까"]
    ]
  },
  {
    id: 'the-quiet-pull',
    fx: 'vine', // the background motion its cover was drawn from; a tap on the cover switches to it
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'The Quiet Pull', en: 'The Quiet Pull' },
    desc: { ko: '가장 큰 힘은 소리 없이 당깁니다.', en: 'The strongest forces pull without a sound.' },
    artist: 'Steve Choo',
    src: 'audio/songs/the-quiet-pull.mp3',
    dur: '2:40',
    // an instrumental: no lyrics, so the lyric view lets the background motion keep time with the music
    lyrics: []
  },
  {
    id: 'glass-city-overdrive',
    fx: 'city',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Glass City Overdrive', en: 'Glass City Overdrive' },
    desc: { ko: '투명한 도시일수록 더 빠르게 달립니다. 숨길 것이 없으니까요.', en: 'The clearer the city, the faster it runs: it has nothing to hide.' },
    artist: 'Steve Choo',
    src: 'audio/songs/glass-city-overdrive.mp3',
    dur: '2:59',
    lyrics: [] // instrumental: the background motion keeps time with the music
  },
  {
    id: 'paperwork-sunlight',
    fx: 'gumball',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Paperwork Sunlight', en: 'Paperwork Sunlight' },
    desc: { ko: '서류 더미 위에도 오후의 햇살은 공평하게 내려앉습니다.', en: 'Afternoon light lands on paperwork as kindly as on anything else.' },
    artist: 'Steve Choo',
    src: 'audio/songs/paperwork-sunlight.mp3',
    dur: '2:30',
    lyrics: [] // instrumental: the background motion keeps time with the music
  },
  {
    id: 'velvet-gravity',
    fx: 'flux',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Velvet Gravity', en: 'Velvet Gravity' },
    desc: { ko: '부드러운 것일수록 더 오래 붙잡습니다.', en: 'The softest things hold on the longest.' },
    artist: 'Steve Choo',
    src: 'audio/songs/velvet-gravity.mp3',
    dur: '2:27',
    lyrics: [] // instrumental: the background motion keeps time with the music
  },
  {
    id: 'neon-slipstream',
    fx: 'face',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Neon Slipstream', en: 'Neon Slipstream' },
    desc: { ko: '빛의 흐름 속에서 얼굴은 잠시 지나가는 무늬일 뿐입니다.', en: 'In a stream of light, a face is only a pattern passing through.' },
    artist: 'Steve Choo',
    src: 'audio/songs/neon-slipstream.mp3',
    dur: '2:54',
    lyrics: [] // instrumental: the background motion keeps time with the music
  },
  {
    id: 'iron-horizon',
    fx: 'needle',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Iron Horizon', en: 'Iron Horizon' },
    desc: { ko: '흩어진 의지도 결국 하나의 중심으로 모입니다.', en: 'Scattered will, in the end, gathers to a single centre.' },
    artist: 'Steve Choo',
    src: 'audio/songs/iron-horizon.mp3',
    dur: '2:43',
    lyrics: [] // instrumental
  },
  {
    id: 'blackwater-meridian',
    fx: 'shadow',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Blackwater Meridian', en: 'Blackwater Meridian' },
    desc: { ko: '어둠 속에서는 부딪히는 순간만이 빛이 됩니다.', en: 'In the dark, only the moment of impact turns into light.' },
    artist: 'Steve Choo',
    src: 'audio/songs/blackwater-meridian.mp3',
    dur: '2:37',
    lyrics: [] // instrumental
  },
  {
    id: 'racing-the-spectrum',
    fx: 'ribbon',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Racing The Spectrum', en: 'Racing The Spectrum' },
    desc: { ko: '속도는 색을 지우지 않습니다. 오히려 펼쳐 놓습니다.', en: 'Speed does not erase colour; it spreads it out.' },
    artist: 'Steve Choo',
    src: 'audio/songs/racing-the-spectrum.mp3',
    dur: '2:54',
    lyrics: [] // instrumental
  },
  {
    id: 'looming-horizon',
    fx: 'globe',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Looming Horizon', en: 'Looming Horizon' },
    desc: { ko: '세상은 둥글어서, 멀리 있는 것도 이미 다가오고 있습니다.', en: 'The world is round: what seems far is already on its way.' },
    artist: 'Steve Choo',
    src: 'audio/songs/looming-horizon.mp3',
    dur: '3:02',
    lyrics: [] // instrumental
  },
  {
    id: 'the-weight-of-the-current',
    fx: 'wave',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'The Weight Of The Current', en: 'The Weight Of The Current' },
    desc: { ko: '흐름에도 무게가 있습니다. 그래서 파도가 됩니다.', en: 'Even a current has weight; that is how it becomes a wave.' },
    artist: 'Steve Choo',
    src: 'audio/songs/the-weight-of-the-current.mp3',
    dur: '2:56',
    lyrics: [] // instrumental
  },
  {
    id: 'gravity-well',
    fx: 'sprinkle',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Gravity Well', en: 'Gravity Well' },
    desc: { ko: '무너지는 것도 질서의 또 다른 이름입니다.', en: 'Falling apart is just another name for order.' },
    artist: 'Steve Choo',
    src: 'audio/songs/gravity-well.mp3',
    dur: '2:49',
    lyrics: [] // instrumental
  },
  {
    id: 'pressure-at-depth',
    fx: 'diamond',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Pressure at Depth', en: 'Pressure at Depth' },
    desc: { ko: '깊이 눌릴수록 더 맑게 빛납니다.', en: 'The deeper the pressure, the clearer the shine.' },
    artist: 'Steve Choo',
    src: 'audio/songs/pressure-at-depth.mp3',
    dur: '2:49',
    lyrics: [] // instrumental
  },
  {
    id: 'under-the-iron-press',
    fx: 'needle',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Under the Iron Press', en: 'Under the Iron Press' },
    desc: { ko: '짓눌린 시간 속에서도 방향은 사라지지 않습니다.', en: 'Even under the press, direction never disappears.' },
    artist: 'Steve Choo',
    src: 'audio/songs/under-the-iron-press.mp3',
    dur: '2:55',
    lyrics: [] // instrumental
  },
  {
    id: 'beneath-the-surface-tide',
    fx: 'liquid',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Beneath the Surface Tide', en: 'Beneath the Surface Tide' },
    desc: { ko: '고요한 수면 아래에서 가장 많은 일이 일어납니다.', en: 'The most happens beneath a quiet surface.' },
    artist: 'Steve Choo',
    src: 'audio/songs/beneath-the-surface-tide.mp3',
    dur: '2:52',
    lyrics: [] // instrumental
  },
  {
    id: 'glass-and-velvet',
    fx: 'diamond',
    loop: true, // the cover moves: images/covers/<id>.mp4
    title: { ko: 'Glass and Velvet', en: 'Glass and Velvet' },
    desc: { ko: '깨지기 쉬운 것과 부드러운 것은 시간을 다르게 견딥니다.', en: 'The fragile and the soft endure time in different ways.' },
    artist: 'Steve Choo',
    src: 'audio/songs/glass-and-velvet.mp3',
    dur: '2:38',
    lyrics: [] // instrumental
  }
];
