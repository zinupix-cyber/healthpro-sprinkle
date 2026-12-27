// books on the shelf (Note & Books → Books). newest last; each gets a spine, a cover and a reading essay.
// cover: the motif drawn on the front (see js/books.js), colours for the spine and cover.
// cover.img: the real cover image, a path or { ko, en } (korean / english edition); falls back to the drawn cover.
// cover.spine: a photo of the real spine (shown on the shelf instead of the typeset one).
window.SITE_BOOKS = [
  {
    id: 'mans-search-for-meaning',
    title: { ko: '죽음의 수용소에서', en: 'Man’s Search for Meaning' },
    author: { ko: '빅터 프랭클', en: 'Viktor E. Frankl' },
    year: 1946,
    tag: { ko: '회고록 · 로고테라피', en: 'Memoir · Logotherapy' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'frankl' cover stays as the fallback)
    cover: { h: 0.914, sw: 0.487, ca: 0.714, motif: 'frankl', bg: '#26292a', bg2: '#141c23', ink: '#efe7d8', accent: '#ef8a2c',
      img: 'images/books/mans-search-for-meaning.webp', spine: 'images/books/mans-search-for-meaning-spine.webp' },
    essay: {
      ko: {
        lead: '철조망 안에서 한 정신과 의사가 끝까지 붙든 질문은 “왜 살아야 하는가”였습니다. 이 책은 그 질문에 대한 가장 조용하고 단단한 대답입니다.',
        pull: '바꿀 수 없는 상황 앞에서도, 그것을 대하는 태도만큼은 언제나 나의 선택이다.',
        sections: [
          { h: '책에 대하여', p: [
            '빅터 프랭클은 제2차 세계대전 동안 아우슈비츠를 비롯한 강제수용소에서 약 3년을 보냈습니다. 해방 뒤 그는 그 시간을 짧은 기간에 단숨에 써 내려갔고, 책은 두 부분으로 나뉩니다. 앞부분은 수용소에서의 경험, 뒷부분은 그 경험에서 길어 올린 그의 심리치료 이론인 로고테라피입니다.',
            '그는 고통을 미화하지 않습니다. 대신 모든 것을 빼앗긴 사람에게도 마지막까지 남는 것이 무엇인지를, 의사의 눈으로 담담하게 기록합니다.'
          ] },
          { h: '마지막 자유', p: [
            '프랭클이 수용소에서 발견한 것은, 사람에게서 모든 것을 빼앗을 수 있어도 단 하나, 주어진 상황에 어떤 태도로 응답할지 고르는 자유만은 빼앗을 수 없다는 사실이었습니다.',
            '그는 니체의 말을 빌려 이렇게 정리합니다. 살아야 할 ‘이유’를 가진 사람은 거의 어떤 ‘방식’의 삶도 견딜 수 있다고. 끝까지 버틴 사람은 가장 강한 사람이 아니라, 기다리는 사람이 있거나 끝내야 할 일이 남아 있던 사람이었습니다.'
          ] },
          { h: '의미에 이르는 세 갈래 길', p: [
            '로고테라피는 의미를 발견하는 길을 셋으로 봅니다. 무언가를 만들거나 해내는 일, 누군가를 사랑하거나 무언가를 깊이 경험하는 일, 그리고 피할 수 없는 고통 앞에서 취하는 태도.',
            '삶의 의미를 삶에게 묻는 것이 아니라, 삶이 매일 우리에게 던지는 질문에 행동으로 답하는 것이라는 대목에서 오래 머물렀습니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '오랫동안 제품을 만들며 가장 자주 던진 질문도 결국 “왜”였습니다. 기능의 목록보다 그 기능이 누군가의 하루에 어떤 의미가 되는지를 먼저 묻는 것. 프랭클의 문장들은 그 질문이 일의 기술이 아니라 삶의 태도라는 걸 다시 일깨워 줍니다.',
            '일이 막히고 상황을 바꿀 수 없을 때에도, 그 상황을 대하는 방식만큼은 내가 고를 수 있다는 것. 이 책이 제게 남긴 가장 실용적인 위로입니다.'
          ] },
          { h: '덮고 나서', p: [
            '이 책은 행복해지는 법을 말하지 않습니다. 다만 어떤 하루에도 의미를 잃지 않는 법을 말합니다. 힘든 시기마다 다시 꺼내 읽게 될 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'Behind the barbed wire, the question one psychiatrist held on to was simply: why go on living? This book is the quietest, most solid answer to it I know.',
        pull: 'Even when the situation cannot be changed, how I meet it is always mine to choose.',
        sections: [
          { h: 'About the book', p: [
            'Viktor Frankl spent about three years in concentration camps during the Second World War, Auschwitz among them. After liberation he wrote the book in a short, intense stretch. It has two parts: his experience in the camps, and the theory of therapy he drew from it, logotherapy.',
            'He never romanticises suffering. Instead, with a doctor’s calm eye, he records what remains in a person after everything else has been taken.'
          ] },
          { h: 'The last freedom', p: [
            'What Frankl found in the camps was that everything can be taken from a person except one thing: the freedom to choose how to respond to the situation in front of them.',
            'He sums it up by borrowing from Nietzsche: whoever has a “why” to live can bear almost any “how”. Those who held on were not the strongest, but the ones who had someone waiting, or work still left to finish.'
          ] },
          { h: 'Three roads to meaning', p: [
            'Logotherapy sees three ways to find meaning: by creating a work or doing a deed, by loving someone or deeply experiencing something, and by the attitude we take toward suffering we cannot avoid.',
            'I lingered over the idea that we should not ask life what it means, but answer, through what we do each day, the questions life puts to us.'
          ] },
          { h: 'Reading it as a designer', p: [
            'In years of making products, the question I have asked most is also “why”: before the feature list, what will this mean in someone’s day? Frankl reminds me that this question is not just a craft of work but a way of living.',
            'Even when work is stuck and the situation cannot change, how I meet it is still mine to choose. That is the most practical comfort this book has given me.'
          ] },
          { h: 'After the last page', p: [
            'This is not a book about how to be happy. It is about how not to lose meaning on any given day. I will keep taking it down from the shelf in hard seasons.'
          ] }
        ]
      }
    }
  },
  {
    id: 'to-me-worn-out-by-others-eyes',
    title: { ko: '타인의 시선을 의식해 힘든 나에게', en: 'To Me, Worn Out by Others’ Eyes' },
    author: { ko: '글배우', en: 'Geulbaewoo' },
    year: 2019,
    tag: { ko: '에세이 · 자존감 · 21세기북스', en: 'Essays · Self-esteem · 21st Century Books' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'gaze' cover stays as the fallback)
    cover: { h: 0.911, sw: 0.378, ca: 0.633, motif: 'gaze', bg: '#3591b1', bg2: '#2a7a96', ink: '#f3d64a', accent: '#f3d64a',
      img: 'images/books/to-me-worn-out-by-others-eyes.webp', spine: 'images/books/to-me-worn-out-by-others-eyes-spine.webp' },
    essay: {
      ko: {
        lead: '작은 말 한마디에 하루가 흔들리고, 하지도 않은 실수를 밤새 되감던 날들이 있습니다. 이 책은 그 피로가 어디서 오는지, 그리고 시선을 바깥에서 안으로 어떻게 돌려놓을 수 있는지 조용히 말해 줍니다.',
        pull: '남이 나를 어떻게 보는지보다, 내가 나를 어떻게 보는지가 하루의 온도를 정한다.',
        sections: [
          { h: '책에 대하여', p: [
            '글배우는 많은 사람의 고민을 들어 온 경험을 바탕으로, 자존감과 인간관계, 연애와 일에 관한 57편의 짧은 글을 엮었습니다. 책은 세 부분으로 나뉩니다. 타인의 시선을 의식해 힘든 나, 내 마음을 힘들게 하는 사람, 그리고 스스로 조절하기 어려울 만큼 생각이 많아질 때.',
            '긴 이론 대신 한두 쪽 분량의 글이 이어져, 지친 날 아무 페이지나 펼쳐도 그날에 필요한 한 문장을 만나게 되는 책입니다.'
          ] },
          { h: '시선은 바깥이 아니라 안에서', p: [
            '과도한 생각, 잦은 감정 기복, 작은 말에도 쉽게 다치는 마음. 저자는 그 뿌리를 타인의 시선을 의식하며 사는 습관에서 찾습니다.',
            '그런데 책을 읽다 보면 질문이 바뀝니다. “남들이 나를 어떻게 볼까”에서 “나는 나를 어떻게 바라보고 있나”로. 결국 나를 가장 오래, 가장 가까이에서 지켜보는 사람은 나 자신이라는 것을 알게 됩니다.'
          ] },
          { h: '관계의 적당한 거리', p: [
            '모든 사람에게 좋은 사람일 필요는 없다는 것, 나를 계속 힘들게 하는 관계라면 거리를 두는 것도 나를 지키는 일이라는 것. 당연해 보이지만 막상 실천하기 어려운 이야기들을 부드럽게, 그러나 분명하게 짚어 줍니다.',
            '상대를 바꾸려 애쓰기보다 나의 반응을 고르는 쪽이 훨씬 덜 지친다는 대목에서, 앞서 읽은 프랭클의 ‘마지막 자유’가 생활의 언어로 다시 들리는 듯했습니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '디자이너는 늘 평가받는 자리에 섭니다. 리뷰와 피드백, 숫자와 반응 속에서 일하다 보면 타인의 시선이 곧 나의 가치처럼 느껴질 때가 있습니다.',
            '이 책은 피드백을 판결이 아니라 정보로 듣는 연습, 그리고 남의 기준과 별개로 내가 지키고 싶은 기준 하나를 품고 일하는 태도를 떠올리게 했습니다. 시선을 의식하되, 시선에 휘둘리지 않는 것. 오래 일하기 위해 필요한 균형입니다.'
          ] },
          { h: '덮고 나서', p: [
            '이 책은 강해지라고 다그치지 않습니다. 대신 이미 충분히 애쓰고 있는 나를 먼저 알아봐 주라고 말합니다. 마음이 시끄러운 날, 침대 머리맡에 두고 한 편씩 꺼내 읽고 싶은 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'There were days when one small remark shook a whole day, and nights spent replaying mistakes I had not even made. This book quietly explains where that tiredness comes from, and how to turn the gaze from outside back to inside.',
        pull: 'How others see me matters less than how I see myself; that is what sets the temperature of a day.',
        sections: [
          { h: 'About the book', p: [
            'Drawing on years of listening to people’s worries, Geulbaewoo gathers 57 short pieces on self-esteem, relationships, love and work. The book has three parts: the self worn out by others’ eyes, the people who weigh on our hearts, and the times when our thoughts grow too many to manage.',
            'Instead of long theory, it offers pieces of a page or two, so that on a tired day you can open it anywhere and find the one sentence that day needs.'
          ] },
          { h: 'The gaze comes from within', p: [
            'Overthinking, swinging moods, a heart hurt by the smallest word: the author traces them back to a habit of living with other people’s eyes always in mind.',
            'As you read, the question shifts, from “how will they see me?” to “how am I looking at myself?” The one who watches us longest and most closely, it turns out, is ourselves.'
          ] },
          { h: 'The right distance', p: [
            'You do not have to be good to everyone; stepping back from a relationship that keeps hurting you is also a way of protecting yourself. Obvious on paper, hard in practice, and the book says it gently but clearly.',
            'Its point that choosing my own response tires me far less than trying to change the other person sounded like Frankl’s “last freedom”, retold in the language of everyday life.'
          ] },
          { h: 'Reading it as a designer', p: [
            'Designers always stand where they are judged. Working among reviews, feedback, numbers and reactions, other people’s eyes can start to feel like your worth.',
            'This book reminded me to hear feedback as information rather than a verdict, and to keep one standard of my own, apart from everyone else’s. To be aware of the gaze without being ruled by it: the balance you need to keep doing this work for a long time.'
          ] },
          { h: 'After the last page', p: [
            'It does not push you to be stronger. It asks you first to notice the self that is already trying hard enough. A book to keep by the bed and read one piece at a time on noisy days.'
          ] }
        ]
      }
    }
  },
  {
    id: 'how-to-win-friends',
    title: { ko: '데일 카네기 인간관계론', en: 'How to Win Friends and Influence People' },
    author: { ko: '데일 카네기', en: 'Dale Carnegie' },
    year: 1936,
    tag: { ko: '자기계발 · 인간관계 · 커뮤니케이션', en: 'Self-help · Relationships · Communication' },
    cover: { h: 0.92, motif: 'meet', bg: '#1f3b35', bg2: '#13241f', ink: '#f1ead9', accent: '#e8b25a' },
    essay: {
      ko: {
        lead: '사람을 움직이는 기술을 다룬 책처럼 보이지만, 다 읽고 나면 남는 것은 기술이 아니라 태도입니다. 상대를 진심으로 궁금해하는 사람에게 관계는 저절로 열린다는 것.',
        pull: '내 이야기를 들려주고 싶은 마음보다, 상대의 이야기를 듣고 싶은 마음이 먼저일 때 대화가 시작된다.',
        sections: [
          { h: '책에 대하여', p: [
            '1936년에 처음 나온 이 책은 데일 카네기가 성인 대상 화술·인간관계 강좌를 이끌며 모은 사례를 바탕으로 쓰였습니다. 비판하지 말 것, 진심으로 인정할 것, 상대의 관점에서 생각할 것처럼 단순한 원칙들을 수많은 일화로 보여 줍니다.',
            '거의 90년이 지난 지금도 꾸준히 읽히는 이유는, 원칙이 새롭기 때문이 아니라 우리가 그것을 너무 쉽게 잊기 때문일 것입니다.'
          ] },
          { h: '비난 대신 이해', p: [
            '카네기는 첫 원칙으로 비판하지도, 비난하지도, 불평하지도 말라고 말합니다. 비판은 상대를 방어적으로 만들고 스스로를 정당화하게 할 뿐, 행동을 바꾸지 못한다는 것입니다.',
            '대신 그는 상대가 왜 그렇게 행동했는지 이해하려 애쓰라고 합니다. 이해는 비판보다 어렵지만, 사람을 바꾸는 것은 언제나 이해 쪽이었습니다.'
          ] },
          { h: '관심이라는 가장 오래된 기술', p: [
            '사람들의 마음을 얻는 방법으로 그가 꼽는 것은 거창하지 않습니다. 진심으로 관심을 가질 것, 웃을 것, 이름을 기억할 것, 잘 들어 줄 것, 상대가 중요하다고 느끼게 할 것.',
            '논쟁에서 이기는 유일한 방법은 논쟁을 피하는 것이라는 말도 오래 남습니다. 이겨도 상대의 마음은 잃기 때문입니다. 내가 틀렸을 때는 빠르고 분명하게 인정하라는 조언도 함께.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '상대의 관점에서 생각하라는 원칙은 사용자 중심 설계의 오래된 다른 이름처럼 읽힙니다. 좋은 리뷰와 협업도 같습니다. 결과물을 지적하기보다 의도를 먼저 묻고, 잘된 점을 구체적으로 짚은 뒤에 다음을 이야기할 때 팀은 방어 대신 대화를 합니다.',
            '설득은 내 논리를 밀어붙이는 일이 아니라, 상대가 원하는 것과 내가 제안하는 것을 잇는 일이라는 점도 다시 배웠습니다.'
          ] },
          { h: '덮고 나서', p: [
            '처세술 책으로 읽으면 얄팍해지고, 태도에 관한 책으로 읽으면 깊어집니다. 오늘 만나는 한 사람에게 조금 더 궁금해하는 것, 그 작은 연습부터 다시 시작하게 하는 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'It looks like a book of techniques for moving people, but what stays with you is not technique. It is an attitude: relationships open on their own for someone who is genuinely curious about others.',
        pull: 'A conversation begins when wanting to hear their story comes before wanting to tell your own.',
        sections: [
          { h: 'About the book', p: [
            'First published in 1936, the book grew out of the courses in public speaking and human relations that Dale Carnegie taught to adults. Simple principles, such as do not criticise, give honest appreciation and see things from the other person’s point of view, are shown through story after story.',
            'Nearly ninety years on it is still read, perhaps not because the principles are new, but because we forget them so easily.'
          ] },
          { h: 'Understanding over blame', p: [
            'Carnegie’s first principle is to not criticise, condemn or complain. Criticism puts people on the defensive and makes them justify themselves; it rarely changes what they do.',
            'Instead he asks us to try to understand why people do what they do. Understanding is harder than criticism, but it is what actually changes people.'
          ] },
          { h: 'The oldest skill: interest', p: [
            'His ways of winning people over are not grand. Become genuinely interested in others, smile, remember names, be a good listener, and make the other person feel important.',
            'One line stays: the only way to get the best of an argument is to avoid it, because even when you win, you lose the person. And when you are wrong, admit it quickly and clearly.'
          ] },
          { h: 'Reading it as a designer', p: [
            'Seeing from the other person’s point of view reads like an older name for user-centred design. Reviews and collaboration work the same way: ask about the intent before pointing at the output, name what works specifically, and then talk about what is next, and a team talks instead of defending.',
            'It also reminded me that persuasion is not pushing my logic through. It is connecting what the other person wants with what I am proposing.'
          ] },
          { h: 'After the last page', p: [
            'Read as a book of tactics it turns thin; read as a book about attitude it deepens. It sends you back to a small practice: being a little more curious about the next person you meet.'
          ] }
        ]
      }
    }
  },
  {
    id: 'let-them',
    title: { ko: '렛뎀 이론', en: 'The Let Them Theory' },
    author: { ko: '멜 로빈스', en: 'Mel Robbins' },
    year: 2024,
    tag: { ko: '자기계발 · 관계 · 비즈니스북스', en: 'Self-help · Relationships · Hay House' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'release' cover stays as the fallback)
    cover: { h: 1, sw: 0.736, ca: 0.69, motif: 'release', bg: '#46b04e', bg2: '#3a9a42', ink: '#111', accent: '#f2e64a',
      img: 'images/books/let-them.webp', spine: 'images/books/let-them-spine.webp' },
    essay: {
      ko: {
        lead: '남의 말, 남의 기분, 남의 선택을 붙잡느라 하루를 다 써 버린 날이 있습니다. 이 책은 두 단어로 그 손을 풀어 줍니다. 내버려두라, 그리고 내가 할 일을 하라.',
        pull: '그들이 하게 두고(Let Them), 나는 나의 다음 행동을 고른다(Let Me).',
        sections: [
          { h: '책에 대하여', p: [
            '멜 로빈스는 팟캐스트와 SNS에서 큰 반향을 얻은 ‘렛뎀’이라는 생각을 한 권으로 풀어냈습니다. 타인의 기대와 말, 감정과 행동처럼 내가 통제할 수 없는 것에 에너지를 쏟는 일이 우리를 지치게 한다는 진단에서 출발합니다.',
            '책은 스트레스와 두려움, 타인의 평가, 비교, 그리고 관계라는 주제를 차례로 지나며 같은 질문을 반복해 던집니다. 지금 내가 붙잡고 있는 것은 내 것인가.'
          ] },
          { h: 'Let Them, 그리고 Let Me', p: [
            '이 이론은 두 단계입니다. 먼저 ‘그들이 하게 두라’. 친구가 나를 빼고 모여도, 동료가 나를 오해해도, 그것은 그들의 선택입니다. 그다음 ‘내가 하게 두라’. 그 상황에서 내가 할 수 있는 말과 행동을 스스로 고르는 것입니다.',
            '많은 사람이 앞부분만 기억하지만, 이 책의 무게는 뒷부분에 있습니다. 내버려두기는 체념이 아니라, 책임을 내 쪽으로 다시 가져오는 일입니다.'
          ] },
          { h: '바꿀 수 없는 사람, 바꿀 수 있는 나', p: [
            '로빈스는 다른 사람을 바꾸려는 시도가 오히려 관계를 상하게 한다고 말합니다. 사람은 압박이 아니라 스스로 원할 때 변하고, 내가 할 수 있는 것은 먼저 그렇게 살아 보이는 것뿐이라고.',
            '비교에 대해서도 같습니다. 누군가의 성취를 보며 흔들릴 때, 그것을 질투가 아니라 내가 원하는 것을 알려 주는 신호로 읽어 보라고 권합니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '리뷰와 협업에서 모든 의견을 내 쪽으로 끌어오려 할 때 가장 쉽게 지칩니다. 이 책은 내 결정의 범위와 남의 결정의 범위를 구분하라고 일러 줍니다. 이해관계자의 반응은 그들의 몫이고, 근거를 갖춘 다음 제안을 내놓는 것은 나의 몫입니다.',
            '팀을 이끌 때도 마찬가지입니다. 사람을 움직이려 애쓰기보다 원하는 일하는 방식을 먼저 보여 주는 편이 오래 갑니다.'
          ] },
          { h: '덮고 나서', p: [
            '아주 단순해서 오히려 매일 잊게 되는 책입니다. 마음이 남의 일에 붙잡혀 있다는 걸 알아챌 때마다 꺼내 쓰는 짧은 주문 하나를 남겨 줍니다.'
          ] }
        ]
      },
      en: {
        lead: 'Some days go entirely to holding on to other people’s words, moods and choices. This book loosens that grip with two words: let them, and then do what is yours to do.',
        pull: 'Let them do what they will, and let me choose my next move.',
        sections: [
          { h: 'About the book', p: [
            'Mel Robbins turned an idea that spread widely through her podcast and social media into a book. It starts from one diagnosis: we wear ourselves out spending energy on what we cannot control, such as other people’s expectations, words, feelings and actions.',
            'Moving through stress and fear, other people’s opinions, comparison and relationships, it keeps asking the same question: is what I am holding on to actually mine?'
          ] },
          { h: 'Let Them, then Let Me', p: [
            'The theory has two steps. First, let them. If friends meet without you or a colleague misreads you, that is their choice. Then, let me: choose for yourself what you will say and do next.',
            'Most people remember the first half, but the weight of the book is in the second. Letting go is not giving up; it brings responsibility back to your side.'
          ] },
          { h: 'People you can’t change, a self you can', p: [
            'Robbins argues that trying to change other people tends to damage the relationship. People change when they want to, not under pressure, and what you can do is live the change first.',
            'The same goes for comparison. When someone’s success unsettles you, she suggests reading it not as envy but as a signal of what you want.'
          ] },
          { h: 'Reading it as a designer', p: [
            'In reviews and collaboration, trying to own every opinion is the quickest way to burn out. The book asks you to separate the scope of your decisions from other people’s. Stakeholders’ reactions are theirs; bringing a well-reasoned next proposal is yours.',
            'Leading a team works the same way. Showing the way of working you want lasts longer than trying to push people into it.'
          ] },
          { h: 'After the last page', p: [
            'It is so simple that you forget it daily. What it leaves is a short phrase to reach for whenever you notice your mind caught up in someone else’s business.'
          ] }
        ]
      }
    }
  },
  {
    id: 'the-one-thing',
    title: { ko: '원씽', en: 'The ONE Thing' },
    author: { ko: '게리 켈러 · 제이 파파산', en: 'Gary Keller · Jay Papasan' },
    year: 2013,
    tag: { ko: '자기계발 · 집중 · 비즈니스북스', en: 'Self-help · Focus · Bard Press' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'domino' cover stays as the fallback)
    cover: { h: 0.926, sw: 0.575, ca: 0.69, motif: 'domino', bg: '#f0ece0', bg2: '#ddd8ca', ink: '#111', accent: '#c8323a',
      img: 'images/books/the-one-thing.webp', spine: 'images/books/the-one-thing-spine.webp' },
    essay: {
      ko: {
        lead: '할 일 목록이 길어질수록 정작 중요한 일은 뒤로 밀립니다. 이 책은 그 목록을 한 줄로 줄이는 질문 하나를 건넵니다.',
        pull: '그것을 함으로써 나머지 모든 일이 더 쉬워지거나 필요 없어지는, 내가 할 수 있는 단 하나의 일은 무엇인가?',
        sections: [
          { h: '책에 대하여', p: [
            '부동산 회사 켈러 윌리엄스를 키운 게리 켈러와 제이 파파산이 함께 쓴 책입니다. 큰 성과는 많은 일을 해낸 데서가 아니라, 가장 중요한 한 가지에 집중한 데서 나온다는 단순한 주장을 끝까지 밀고 갑니다.',
            '책은 우리가 믿는 여섯 가지 거짓말을 걷어 내는 데서 시작해, 초점 탐색 질문과 시간 블록이라는 실천 도구로 이어집니다.'
          ] },
          { h: '도미노 한 장', p: [
            '저자들은 도미노로 이야기를 엽니다. 도미노 한 장은 자기보다 조금 더 큰 도미노를 쓰러뜨릴 수 있고, 그 연쇄는 기하급수적으로 커집니다. 성공도 그렇게 순서대로 쌓인다는 것입니다.',
            '그러니 중요한 것은 모든 도미노를 한꺼번에 미는 일이 아니라, 지금 넘어뜨려야 할 첫 장을 찾는 일입니다.'
          ] },
          { h: '여섯 가지 거짓말', p: [
            '모든 일이 똑같이 중요하다, 멀티태스킹이 효율적이다, 성공은 철저한 자기 절제에서 온다, 의지력은 언제나 쓸 수 있다, 일과 삶은 완벽히 균형을 이뤄야 한다, 크게 생각하는 것은 위험하다.',
            '저자들은 이 믿음들이 집중을 흩뜨린다고 말합니다. 특히 의지력은 하루 동안 줄어드는 자원이니, 가장 중요한 일은 그것이 가장 많이 남아 있을 때 하라고 권합니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '프로젝트에는 늘 해야 할 화면과 요청이 넘칩니다. 이 책의 질문을 대입하면 우선순위가 다르게 보입니다. 이 문제 하나를 풀면 나머지 결정이 쉬워지는 지점, 예를 들어 핵심 사용 흐름이나 디자인 시스템의 기반 같은 것이 먼저입니다.',
            '하루의 첫 몇 시간을 그 한 가지에 묶어 두는 시간 블록도 실천해 볼 만합니다. 회의와 메시지에 먼저 내어 주면, 그 시간은 돌아오지 않으니까요.'
          ] },
          { h: '덮고 나서', p: [
            '새로운 생산성 도구가 아니라 덜어 내는 법을 가르치는 책입니다. 바쁘다는 느낌이 들 때마다 다시 그 질문으로 돌아가게 합니다. 지금, 단 하나는 무엇인가.'
          ] }
        ]
      },
      en: {
        lead: 'The longer the to-do list, the further the important work slips. This book hands you one question that shrinks the list to a single line.',
        pull: 'What’s the ONE Thing I can do such that by doing it everything else will be easier or unnecessary?',
        sections: [
          { h: 'About the book', p: [
            'Written by Gary Keller, who built the real estate company Keller Williams, with Jay Papasan, the book pushes one simple claim all the way: extraordinary results come not from doing many things but from focusing on the most important one.',
            'It starts by clearing away six lies we tend to believe, then moves to practical tools: the focusing question and time blocking.'
          ] },
          { h: 'One domino', p: [
            'The authors open with dominoes. A domino can knock over one a little larger than itself, and the chain grows geometrically. Success, they argue, builds the same way, in sequence.',
            'So the point is not to push every domino at once, but to find the first one that needs to fall now.'
          ] },
          { h: 'Six lies', p: [
            'Everything matters equally; multitasking is efficient; success needs a disciplined life; willpower is always on will-call; a balanced life is the goal; and big is bad.',
            'These beliefs scatter focus, the authors say. Willpower in particular runs down through the day, so do the most important work while you still have the most of it.'
          ] },
          { h: 'Reading it as a designer', p: [
            'A project always overflows with screens and requests. Put the book’s question to it and priorities shift: first comes the thing that makes every other decision easier, such as the core user flow or the foundations of a design system.',
            'Time blocking is worth trying too: tie the first hours of the day to that one thing. Give them to meetings and messages first, and they do not come back.'
          ] },
          { h: 'After the last page', p: [
            'It is not a new productivity tool but a lesson in subtraction. Whenever the day feels busy, it sends you back to the question: right now, what is the one thing?'
          ] }
        ]
      }
    }
  },
  {
    id: 'eight-words',
    title: { ko: '여덟 단어', en: 'Eight Words' },
    author: { ko: '박웅현', en: 'Park Woong-hyun' },
    year: 2013,
    tag: { ko: '인문 에세이 · 삶의 태도 · 북하우스', en: 'Humanities essays · Attitude to life · Bookhouse' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'eight' cover stays as the fallback)
    cover: { h: 0.887, sw: 0.586, ca: 0.667, motif: 'eight', bg: '#a4c6d2', bg2: '#3a3e3a', ink: '#211c15', accent: '#fbf6ea',
      img: 'images/books/eight-words.webp', spine: 'images/books/eight-words-spine.webp' },
    essay: {
      ko: {
        lead: '인생을 대하는 자세를 여덟 개의 단어로 정리한 책입니다. 정답을 주는 대신, 각자의 답을 찾을 때 붙잡을 기준을 건넵니다.',
        pull: '남의 기준이 아니라 내 안의 기준으로 나를 존중할 때, 비로소 나다운 선택을 할 수 있다.',
        sections: [
          { h: '책에 대하여', p: [
            '광고인 박웅현이 젊은 사람들과 나눈 강연을 엮은 책입니다. 『책은 도끼다』에서 읽는 법을 이야기했다면, 이 책에서는 그 읽기가 삶의 태도로 이어지는 방식을 이야기합니다.',
            '여덟 단어는 자존, 본질, 고전, 견(見), 현재, 권위, 소통, 인생입니다. 단어마다 그가 아끼는 책과 그림, 광고 현장의 경험이 함께 놓입니다.'
          ] },
          { h: '자존, 그리고 본질', p: [
            '첫 단어는 자존입니다. 기준점을 밖에 두지 말고 내 안에 두라는 것, 남과 비교하는 순간 나는 늘 부족해진다는 것입니다.',
            '본질은 그 자존을 지키는 방법처럼 읽힙니다. 유행처럼 변하는 것들 사이에서 변하지 않는 것을 붙잡는 일, 무엇이 핵심인지 끊임없이 묻는 일입니다.'
          ] },
          { h: '보는 법, 지금을 사는 법', p: [
            '그는 견(見)을 시간을 들여 깊이 보는 일이라고 설명합니다. 많이 보는 것보다 제대로 보는 것이, 익숙한 풍경에서 새로운 것을 발견하게 한다고.',
            '현재는 지금 이 순간에 충실하라는 단어입니다. 미래를 위해 오늘을 담보로 잡지 말고, 오늘의 점들이 나중에 이어진다고 믿으며 지금을 살라는 것입니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '본질과 견은 그대로 디자인의 언어입니다. 화면을 꾸미기 전에 이 서비스가 해결하려는 문제가 무엇인지 묻고, 익숙한 사용 흐름을 처음 보는 사람의 눈으로 다시 보는 것.',
            '권위에 대한 이야기도 남습니다. 직급이나 유명한 사례보다 근거와 맥락을 먼저 보라는 것. 리뷰 자리에서 가장 지키기 어렵고, 그래서 가장 중요한 태도입니다.'
          ] },
          { h: '덮고 나서', p: [
            '여덟 단어 모두를 기억하지 못해도 괜찮은 책입니다. 흔들릴 때 그중 한 단어만 떠올라도 다시 중심을 잡게 해 줍니다.'
          ] }
        ]
      },
      en: {
        lead: 'A book that sums up an attitude to life in eight words. Instead of answers, it hands you standards to hold on to while you find your own.',
        pull: 'Respect yourself by your own standard, not someone else’s, and only then can you make choices that are truly yours.',
        sections: [
          { h: 'About the book', p: [
            'Park Woong-hyun, a Korean advertising creative, collected talks he gave to young people. If his earlier book was about how to read, this one is about how that reading turns into an attitude to life.',
            'The eight words are self-respect, essence, classics, seeing, the present, authority, communication and life. Each comes with the books, paintings and advertising work he cares about.'
          ] },
          { h: 'Self-respect and essence', p: [
            'The first word is self-respect: keep your reference point inside, not outside, because the moment you compare yourself with others you always fall short.',
            'Essence reads like the way to protect it: holding on to what does not change among things that shift like fashion, and asking again and again what really matters.'
          ] },
          { h: 'How to see, how to live now', p: [
            'He describes seeing as looking deeply and taking time. Seeing properly, more than seeing a lot, is what lets you find something new in a familiar view.',
            'The present asks you to be faithful to this moment: not to mortgage today for the future, but to live now, trusting that today’s dots will connect later.'
          ] },
          { h: 'Reading it as a designer', p: [
            'Essence and seeing are the language of design itself: asking what problem a service is solving before dressing up the screen, and looking at a familiar flow through the eyes of someone seeing it for the first time.',
            'His words on authority stay with me too: look at evidence and context before titles or famous examples. It is the hardest attitude to keep in a review, and so the most important.'
          ] },
          { h: 'After the last page', p: [
            'You do not need to remember all eight words. When you are shaken, recalling just one of them is enough to find your centre again.'
          ] }
        ]
      }
    }
  },
  {
    id: 'originals',
    title: { ko: '오리지널스', en: 'Originals' },
    author: { ko: '애덤 그랜트', en: 'Adam Grant' },
    year: 2016,
    tag: { ko: '비즈니스 · 창의성 · 한국경제신문', en: 'Business · Creativity · Viking' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'odd' cover stays as the fallback)
    cover: { h: 1, sw: 0.892, ca: 0.68, motif: 'odd', bg: '#eeeade', bg2: '#d9d4c6', ink: '#1a1a1a', accent: '#d8302a',
      img: 'images/books/originals.webp', spine: 'images/books/originals-spine.webp' },
    essay: {
      ko: {
        lead: '세상을 바꾸는 사람은 처음부터 남다른 천재이거나 모든 것을 거는 모험가일 거라고 생각하기 쉽습니다. 이 책은 그 믿음을 하나씩 뒤집습니다.',
        pull: '독창성은 타고나는 재능이 아니라, 익숙한 것을 처음 보는 것처럼 다시 바라보는 선택에서 시작된다.',
        sections: [
          { h: '책에 대하여', p: [
            '조직심리학자 애덤 그랜트가 기존의 방식을 거스르며 새로운 것을 만든 사람들을 연구한 책입니다. 아이디어를 떠올리는 법보다, 그것을 알아보고 말하고 실현하는 과정을 다룹니다.',
            '기업가와 예술가, 사회 운동가의 사례와 연구를 오가며, 독창적인 사람들이 실제로는 생각보다 평범하게, 그리고 신중하게 움직였다는 사실을 보여 줍니다.'
          ] },
          { h: '모험가가 아닌 독창가', p: [
            '그랜트는 많은 독창가들이 한쪽에서 위험을 감수하는 대신 다른 쪽에서는 안정을 지켰다고 말합니다. 본업을 유지한 채 새 사업을 시작한 창업가들처럼, 위험을 균형 있게 나누는 것이 오히려 더 과감한 시도를 가능하게 한다는 것입니다.',
            '그는 익숙한 것을 낯설게 보는 감각을 뷔자데(vuja de)라고 부릅니다. 데자뷔의 반대, 여러 번 본 것을 처음 보는 것처럼 보는 능력입니다.'
          ] },
          { h: '양이 질을 만든다', p: [
            '위대한 작품을 남긴 사람들은 대부분 엄청나게 많은 작품을 남긴 사람들이기도 했습니다. 무엇이 통할지 미리 알 수 없으니, 많이 만들어야 좋은 것이 나올 확률도 높아진다는 것입니다.',
            '적당한 미루기가 창의성을 돕는다는 이야기도 흥미롭습니다. 일을 바로 끝내지 않고 잠시 열어 두면, 그 사이 생각이 더 다양한 방향으로 자란다고 합니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '시안을 하나만 깊게 파기보다 여러 개를 빠르게 만들어 보는 습관, 그리고 그중 무엇이 좋은지 판단할 때 나 자신보다 동료의 눈을 믿으라는 조언이 와닿았습니다. 만든 사람은 자기 아이디어를 과대평가하기 쉽기 때문입니다.',
            '새로운 제안을 할 때 약점을 먼저 꺼내 놓으라는 이야기도 남습니다. 방어 대신 신뢰를 얻는 방식이고, 리뷰 자리에서 실제로 대화의 결이 달라집니다.'
          ] },
          { h: '덮고 나서', p: [
            '독창성을 특별한 사람의 것이 아니라 연습할 수 있는 태도로 바꿔 놓는 책입니다. 오늘 익숙하게 지나친 것 하나를 처음 보는 것처럼 다시 보게 합니다.'
          ] }
        ]
      },
      en: {
        lead: 'It is easy to think the people who change the world are born geniuses or reckless risk-takers. This book overturns those beliefs one by one.',
        pull: 'Originality is not an inborn talent; it starts with choosing to look at the familiar as if for the first time.',
        sections: [
          { h: 'About the book', p: [
            'Organisational psychologist Adam Grant studies people who went against the grain to create something new. The book is less about coming up with ideas than about recognising them, voicing them and making them real.',
            'Moving between entrepreneurs, artists and activists, case studies and research, it shows that original people often moved more ordinarily, and more cautiously, than we imagine.'
          ] },
          { h: 'Originals, not gamblers', p: [
            'Grant argues that many originals took risks in one area while keeping things safe in another. Like founders who kept their day jobs while starting a business, balancing risk is what makes bolder attempts possible.',
            'He calls the sense of seeing the familiar as strange vuja de: the opposite of déjà vu, seeing something you have seen many times as if for the first time.'
          ] },
          { h: 'Quantity makes quality', p: [
            'Those who left great work behind were mostly those who left a great deal of work. Since you cannot know in advance what will land, making more raises the odds of making something good.',
            'His point that a little procrastination can help creativity is intriguing too: leave a task open instead of finishing it at once, and your thinking grows in more directions.'
          ] },
          { h: 'Reading it as a designer', p: [
            'The habit of making many options quickly rather than digging into one, and of trusting peers’ eyes over your own when judging them, struck home. Makers tend to overrate their own ideas.',
            'So did the advice to open a new proposal with its weaknesses. It earns trust instead of defensiveness, and in a review it genuinely changes the tone of the conversation.'
          ] },
          { h: 'After the last page', p: [
            'It turns originality from something for special people into an attitude you can practise. It makes you look again, as if for the first time, at one thing you walked past today.'
          ] }
        ]
      }
    }
  },
  {
    id: 'maurice-and-maralyn',
    title: { ko: '우리는 서로의 전부이자 지옥이었다', en: 'Maurice and Maralyn' },
    author: { ko: '소피 엘름허스트', en: 'Sophie Elmhirst' },
    year: 2024,
    tag: { ko: '논픽션 · 실화 · 필로틱', en: 'Non-fiction · True story · Chatto & Windus' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'adrift' cover stays as the fallback)
    cover: { h: 0.887, sw: 0.758, ca: 0.667, motif: 'adrift', bg: '#cfd0c9', bg2: '#0c252b', ink: '#1a1a1a', accent: '#f08a3c',
      img: 'images/books/maurice-and-maralyn.webp', spine: 'images/books/maurice-and-maralyn-spine.webp' },
    essay: {
      ko: {
        lead: '1973년, 고래와 부딪쳐 요트를 잃은 한 부부가 작은 구명정 위에서 118일을 버텼습니다. 바다 한가운데 남은 것은 몇 개의 통조림과 서로뿐이었습니다.',
        pull: '끝까지 버티게 한 것은 같은 마음이 아니라, 서로 다른 두 사람이 끝내 서로를 놓지 않았다는 사실이었다.',
        sections: [
          { h: '책에 대하여', p: [
            '영국 저널리스트 소피 엘름허스트가 모리스와 마릴린 베일리 부부의 실화를 다시 쓴 논픽션입니다. 두 사람은 집을 팔고 직접 손본 요트로 바다에 나섰다가, 태평양에서 향유고래와 부딪쳐 배를 잃습니다.',
            '구명정에서의 넉 달 가까운 표류는 지나가던 한국 원양어선에 구조되며 끝납니다. 책은 생존기이면서, 그보다 더 깊이 한 결혼에 관한 이야기입니다.'
          ] },
          { h: '서로 다른 두 사람', p: [
            '모리스는 꼼꼼하고 비관적이었고, 마릴린은 대담하고 낙천적이었습니다. 표류가 길어질수록 그 차이는 더 선명해집니다. 한 사람이 절망에 잠길 때 다른 한 사람은 돌아가서 하고 싶은 일들을 계획합니다.',
            '저자는 누가 옳았는지를 가리지 않습니다. 대신 서로를 견디기 어려워하면서도 끝내 서로에게 기대는 두 사람의 모습을 담담하게 따라갑니다.'
          ] },
          { h: '견디는 법', p: [
            '맨손으로 거북과 물고기를 잡고, 빗물을 모으고, 종이로 카드를 만들어 게임을 합니다. 살아남는 일은 거대한 용기보다 매일 반복되는 작은 일과에 가까웠습니다.',
            '그리고 구조 이후의 삶도 이어집니다. 극한의 시간을 함께 지나온 관계가 평범한 일상으로 돌아왔을 때 어떻게 달라지는지, 책은 그 뒤까지 놓치지 않습니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '오래 함께 일하는 팀도 결국 서로 다른 성향이 같은 배에 탄 관계입니다. 신중한 사람과 대담한 사람이 부딪치는 순간이 오히려 팀을 앞으로 나아가게 할 때가 있다는 것을 이 책은 극단적인 방식으로 보여 줍니다.',
            '위기에서 버티게 하는 것은 거창한 비전보다 반복할 수 있는 작은 루틴이라는 점도 남습니다. 큰 프로젝트가 표류할 때 다시 붙잡게 되는 것도 결국 매일의 작은 리듬이니까요.'
          ] },
          { h: '덮고 나서', p: [
            '사랑을 낭만이 아니라 함께 견디는 일로 다시 보게 하는 책입니다. 가장 가까운 사람이 가장 버거울 때도, 그 사람이 나를 버티게 한다는 역설을 오래 생각하게 합니다.'
          ] }
        ]
      },
      en: {
        lead: 'In 1973 a couple lost their yacht to a whale and survived 118 days on a tiny raft. In the middle of the ocean they had a few tins of food, and each other.',
        pull: 'What kept them going was not sharing one mind, but two very different people refusing to let go of each other.',
        sections: [
          { h: 'About the book', p: [
            'British journalist Sophie Elmhirst retells the true story of Maurice and Maralyn Bailey. They sold their house and set sail on a yacht they had fitted out themselves, until a sperm whale struck it in the Pacific and it sank.',
            'Nearly four months adrift ended when a passing Korean fishing boat picked them up. It is a survival story, and more deeply a story about a marriage.'
          ] },
          { h: 'Two different people', p: [
            'Maurice was meticulous and pessimistic; Maralyn was bold and optimistic. The longer they drifted, the sharper the difference became: while one sank into despair, the other planned what they would do once they got home.',
            'Elmhirst does not decide who was right. She quietly follows two people who find each other hard to bear, yet lean on each other to the end.'
          ] },
          { h: 'How to endure', p: [
            'They caught turtles and fish by hand, collected rainwater and made playing cards out of paper. Survival looked less like grand courage than like small routines repeated every day.',
            'And life goes on after the rescue. The book follows what happens to a relationship forged in extremity once it returns to ordinary days.'
          ] },
          { h: 'Reading it as a designer', p: [
            'A team that works together for years is also different temperaments in the same boat. The book shows, in the most extreme way, how the clash between the careful and the bold can be what moves a team forward.',
            'It also reminds me that in a crisis, repeatable small routines hold you up more than a grand vision. When a big project drifts, it is the small daily rhythm you reach for again.'
          ] },
          { h: 'After the last page', p: [
            'It makes you see love not as romance but as enduring together. It leaves you with the paradox that the person hardest to bear can be the one who keeps you afloat.'
          ] }
        ]
      }
    }
  },
  {
    id: 'the-secret',
    title: { ko: '시크릿', en: 'The Secret' },
    author: { ko: '론다 번', en: 'Rhonda Byrne' },
    year: 2006,
    tag: { ko: '자기계발 · 끌어당김의 법칙 · 살림Biz', en: 'Self-help · Law of attraction · Atria / Beyond Words' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'attract' cover stays as the fallback)
    cover: { h: 0.813, sw: 0.619, ca: 0.789, motif: 'attract', bg: '#7c1820', bg2: '#5a1018', ink: '#d9b45a', accent: '#d9b45a',
      img: 'images/books/the-secret.webp', spine: 'images/books/the-secret-spine.webp' },
    essay: {
      ko: {
        lead: '생각이 현실을 끌어당긴다는 한 문장으로 전 세계에 큰 반향을 일으킨 책입니다. 믿든 믿지 않든, 내가 하루 종일 무엇을 생각하며 사는지 돌아보게 만듭니다.',
        pull: '원하는 것을 분명히 그리고, 이미 가진 것에 감사하는 사람의 하루는 확실히 다르게 흘러간다.',
        sections: [
          { h: '책에 대하여', p: [
            '호주의 방송 제작자 론다 번이 같은 이름의 다큐멘터리와 함께 펴낸 책입니다. 끌어당김의 법칙, 즉 내가 집중하는 생각과 감정이 그와 닮은 일들을 삶으로 불러온다는 생각을 여러 사람의 이야기로 풀어냅니다.',
            '책은 세 단계를 제시합니다. 구하라, 믿어라, 받아라. 원하는 것을 분명히 정하고, 이미 이루어진 것처럼 느끼고, 그것이 올 때 받아들이라는 것입니다.'
          ] },
          { h: '감사와 시각화', p: [
            '이 책에서 가장 오래 남는 실천은 감사입니다. 이미 가진 것에 매일 감사하라는 권유는, 결핍에 맞춰져 있던 시선을 지금 있는 것으로 돌려놓습니다.',
            '또 하나는 시각화입니다. 원하는 모습을 구체적으로 그려 보는 일은 목표를 흐릿한 바람에서 손에 잡히는 장면으로 바꿔 줍니다.'
          ] },
          { h: '조심해서 읽을 부분', p: [
            '끌어당김의 법칙은 과학적으로 입증된 이론이 아니고, 이 책은 그 점에서 많은 비판을 받아 왔습니다. 생각만으로 모든 것이 이루어진다는 식으로 읽으면, 행동의 무게를 놓치거나 겪는 어려움을 모두 자기 탓으로 돌리게 될 수 있습니다.',
            '그래서 저는 이 책을 법칙이 아니라 태도에 관한 책으로 읽습니다. 무엇에 주의를 기울이느냐가 무엇을 보고 무엇을 시도하느냐를 바꾼다는 정도로요.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '디자인에서도 원하는 결과를 먼저 선명하게 그리는 일이 출발점입니다. 사용자가 어떤 순간에 어떤 감정을 느끼면 좋을지 구체적으로 떠올릴수록, 그 장면에 이르는 길이 보이기 시작합니다.',
            '다만 그림만으로는 아무것도 생기지 않는다는 것도 압니다. 선명한 목표와 끈질긴 실행이 함께일 때, 비로소 무언가가 끌려오듯 만들어집니다.'
          ] },
          { h: '덮고 나서', p: [
            '모두를 설득하는 책은 아니지만, 하루를 무엇으로 채우는지 점검하게 하는 책입니다. 불평 하나를 감사 하나로 바꿔 보는 작은 실험부터 해 보게 합니다.'
          ] }
        ]
      },
      en: {
        lead: 'A book that made waves around the world with one sentence: your thoughts attract your reality. Believe it or not, it makes you look at what you spend the day thinking about.',
        pull: 'The day of someone who pictures what they want clearly and is grateful for what they already have truly flows differently.',
        sections: [
          { h: 'About the book', p: [
            'Australian television producer Rhonda Byrne released the book alongside a documentary of the same name. It unpacks the law of attraction, the idea that the thoughts and feelings you focus on draw similar events into your life, through many people’s stories.',
            'It offers three steps: ask, believe, receive. Decide clearly what you want, feel as though it has already happened, and accept it when it comes.'
          ] },
          { h: 'Gratitude and visualisation', p: [
            'The practice that stays longest is gratitude. The invitation to be thankful every day for what you already have turns a gaze fixed on lack back toward what is here.',
            'The other is visualisation. Picturing what you want in detail turns a goal from a vague wish into a scene you can almost touch.'
          ] },
          { h: 'Read with care', p: [
            'The law of attraction is not a scientifically proven theory, and the book has been widely criticised for that. Read as “thinking alone makes anything happen”, it can make you underrate action, or blame yourself for every hardship you face.',
            'So I read it as a book about attitude rather than law: what you pay attention to changes what you see and what you try.'
          ] },
          { h: 'Reading it as a designer', p: [
            'In design too, picturing the outcome you want clearly is where you start. The more concretely you imagine what a user should feel at a given moment, the more the path to that moment comes into view.',
            'But I also know that a picture alone makes nothing. A clear goal together with persistent execution is when something gets made, as if drawn toward you.'
          ] },
          { h: 'After the last page', p: [
            'It will not persuade everyone, but it makes you check what you fill your days with. It starts you on a small experiment: trade one complaint for one thing to be grateful for.'
          ] }
        ]
      }
    }
  },
  {
    id: 'courage-to-be-disliked',
    title: { ko: '미움받을 용기', en: 'The Courage to Be Disliked' },
    author: { ko: '기시미 이치로 · 고가 후미타케', en: 'Ichiro Kishimi · Fumitake Koga' },
    year: 2013,
    tag: { ko: '심리 · 아들러 심리학 · 인플루엔셜', en: 'Psychology · Adlerian psychology · Atria' },
    // the real cover and spine, photographed from Steve's own copy (the drawn 'spot' cover stays as the fallback)
    cover: { h: 0.912, sw: 0.779, ca: 0.704, motif: 'spot', bg: '#8a8d94', bg2: '#6c6f76', ink: '#f4f1e8', accent: '#e8cf4a',
      img: 'images/books/courage-to-be-disliked.webp', spine: 'images/books/courage-to-be-disliked-spine.webp' },
    essay: {
      ko: {
        lead: '모든 사람에게 사랑받으려 애쓰다 지친 적이 있다면, 이 책의 제목만으로도 숨이 조금 트입니다. 자유롭게 산다는 것은 누군가에게 미움받을 수도 있음을 받아들이는 일이라고 말하니까요.',
        pull: '남의 기대를 채우려 사는 삶이 아니라, 내 과제를 내가 고르는 삶. 그 대가가 미움일지라도.',
        sections: [
          { h: '책에 대하여', p: [
            '철학자 기시미 이치로와 작가 고가 후미타케가 알프레드 아들러의 심리학을 풀어 쓴 책입니다. 세상이 복잡하다고 믿는 청년과, 세상은 단순하고 사람은 오늘부터 행복해질 수 있다고 말하는 철학자가 닷새 밤에 걸쳐 나누는 대화로 이루어져 있습니다.',
            '청년은 끝까지 반박하고, 철학자는 차분히 답합니다. 독자는 자연스럽게 청년의 자리에 앉아 자신의 반론을 하나씩 꺼내 보게 됩니다.'
          ] },
          { h: '원인이 아니라 목적', p: [
            '아들러는 과거의 경험이 지금의 나를 결정한다는 생각에 반대합니다. 우리는 과거에 떠밀려 사는 것이 아니라, 지금의 목적에 맞게 과거의 의미를 스스로 고른다는 것입니다.',
            '처음에는 차갑게 들리지만, 뒤집어 보면 희망적인 이야기입니다. 과거가 나를 정하지 않는다면, 지금부터 다르게 선택할 수 있으니까요.'
          ] },
          { h: '과제의 분리', p: [
            '책은 모든 고민이 결국 인간관계의 고민이라고 말합니다. 그리고 그 해법으로 과제의 분리를 제시합니다. 그 선택의 결과를 최종적으로 떠안는 사람이 누구인지 묻고, 남의 과제에는 함부로 들어가지 않으며 내 과제에는 누구도 들이지 않는 것.',
            '나를 어떻게 평가할지는 상대의 과제입니다. 인정받으려는 욕구를 내려놓을 때, 비로소 관계가 위아래가 아닌 옆으로 나란히 서게 됩니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '리뷰에서 모든 사람의 마음에 드는 시안을 만들려 하면 결국 아무에게도 선명하지 않은 결과가 나옵니다. 근거를 갖춘 제안을 내놓는 것은 나의 과제, 그것을 어떻게 받아들일지는 상대의 과제라고 구분하면 훨씬 단단하게 설득할 수 있습니다.',
            '칭찬도 꾸중도 아닌 고마움을 전하라는 이야기도 남습니다. 팀원을 평가하는 대신 기여에 고마움을 말할 때, 사람들은 위에서 내려다보는 시선이 아니라 옆에서 함께하는 동료를 느낍니다.'
          ] },
          { h: '덮고 나서', p: [
            '인생을 긴 선이 아니라 지금 이 순간이라는 점들의 연속으로 보라는 말로 책은 끝납니다. 언젠가를 위해 오늘을 미루지 말고, 지금 여기를 진지하게 춤추듯 살라는 것. 용기라는 단어가 조금 다르게 들리게 되는 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'If you have ever worn yourself out trying to be liked by everyone, the title alone lets you breathe a little. It says that living freely means accepting that someone may dislike you.',
        pull: 'Not a life lived to meet others’ expectations, but one where I choose my own tasks, even if the price is being disliked.',
        sections: [
          { h: 'About the book', p: [
            'Philosopher Ichiro Kishimi and writer Fumitake Koga unpack the psychology of Alfred Adler. The book is a dialogue over five nights between a young man who believes the world is complicated and a philosopher who says it is simple and that people can be happy starting today.',
            'The youth argues to the very end; the philosopher answers calmly. Readers naturally take the young man’s seat and bring out their own objections one by one.'
          ] },
          { h: 'Purpose, not cause', p: [
            'Adler rejects the idea that past experiences determine who we are. We are not pushed along by the past; we choose what our past means to suit our present goals.',
            'It sounds cold at first, but turned over it is hopeful: if the past does not decide who I am, I can choose differently from now on.'
          ] },
          { h: 'Separating tasks', p: [
            'The book says all problems are, in the end, problems of interpersonal relationships, and offers the separation of tasks as the answer: ask who ultimately bears the outcome of a choice, do not intrude on others’ tasks, and let no one intrude on yours.',
            'How others judge me is their task. When you let go of the need for recognition, relationships finally stand side by side rather than above and below.'
          ] },
          { h: 'Reading it as a designer', p: [
            'Try to make a design everyone in a review likes, and you end up with something clear to no one. Separating it, bringing a well-reasoned proposal is my task, how it is received is theirs, makes you far steadier in persuading.',
            'The idea of offering gratitude instead of praise or blame stays too. When you thank teammates for their contribution rather than grading them, they feel a colleague beside them, not a gaze from above.'
          ] },
          { h: 'After the last page', p: [
            'The book ends by asking us to see life not as a long line but as a series of dots, each one this moment. Do not postpone today for someday; live here and now in earnest, as if dancing. It makes the word courage sound a little different.'
          ] }
        ]
      }
    }
  },
  {
    id: 'hundred-year-old-man',
    title: { ko: '창문 넘어 도망친 100세 노인', en: 'The Hundred-Year-Old Man Who Climbed Out of the Window and Disappeared' },
    author: { ko: '요나스 요나손', en: 'Jonas Jonasson' },
    year: 2009,
    tag: { ko: '장편소설 · 스웨덴 · 열린책들', en: 'Novel · Sweden' },
    // the real jacket and spine, photographed from Steve's own copy
    cover: { h: 0.84, sw: 1.362, ca: 0.735, bg: '#8fcbd9', bg2: '#7cbccb', ink: '#141414', accent: '#d8352a',
      img: 'images/books/hundred-year-old-man.webp', spine: 'images/books/hundred-year-old-man-spine.webp' },
    essay: {
      ko: {
        lead: '백 번째 생일날, 축하 파티를 앞둔 노인이 슬리퍼 차림으로 요양원 창문을 넘어 사라집니다. 이 엉뚱한 첫 장면 하나로, 책은 한 사람의 백 년과 20세기 전체를 유쾌하게 가로지릅니다.',
        pull: '일어날 일은 결국 일어난다. 그러니 걱정은 내려놓고, 지금 눈앞의 일을 하면 된다.',
        sections: [
          { h: '책에 대하여', p: [
            '스웨덴 작가 요나스 요나손의 첫 장편소설입니다. 주인공 알란 칼손은 백 살 생일에 요양원을 빠져나와 우연히 갱단의 돈가방을 손에 넣고, 쫓고 쫓기는 소동 속에 길 위에서 새로운 동료들을 만납니다.',
            '현재의 도주극 사이사이로 알란의 지난 백 년이 펼쳐집니다. 폭약 기술 하나로 세계 곳곳을 떠돌던 그는 뜻하지 않게 20세기의 굵직한 역사 현장마다 끼어들고, 이름만 들어도 알 만한 지도자들과 마주칩니다.'
          ] },
          { h: '걱정하지 않는 사람', p: [
            '알란은 정치에도 이념에도 관심이 없습니다. 그가 원하는 건 맛있는 식사와 한 잔의 술, 그리고 쓸데없는 걱정을 하지 않는 것뿐입니다. 세상이 거창한 명분으로 들끓을 때도 그는 늘 담담하게 눈앞의 일을 합니다.',
            '그 무심함이 오히려 그를 살아남게 합니다. 일어날 일은 일어나게 되어 있다는 태도는 체념처럼 보이지만, 실은 통제할 수 없는 것에 마음을 쓰지 않는 단단함에 가깝습니다.'
          ] },
          { h: '역사를 비틀어 보는 웃음', p: [
            '전쟁과 냉전, 혁명 같은 무거운 사건들이 알란의 눈을 거치면 하나같이 우스꽝스러워집니다. 거대한 이념의 충돌도 결국 사람들의 고집과 오해, 우연이 만든 것이라는 듯이요.',
            '작가는 역사를 가볍게 다루면서도, 그 가벼움으로 권력과 명분의 허세를 날카롭게 꼬집습니다. 웃으며 읽다가 문득 씁쓸해지는 순간들이 이 책의 진짜 매력입니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '프로젝트에는 늘 통제할 수 없는 변수가 생깁니다. 일정이 바뀌고, 방향이 흔들리고, 예상 못 한 요청이 쏟아집니다. 그럴 때 알란처럼 지금 할 수 있는 다음 한 걸음에 집중하는 태도가 생각보다 큰 힘이 됩니다.',
            '또 하나, 나이가 시작을 막지 않는다는 것. 백 살에도 창문을 넘는 사람이 있다면, 새로운 도구와 방식을 배우는 일에 늦은 때란 없을 것입니다.'
          ] },
          { h: '덮고 나서', p: [
            '두꺼운 책인데도 가볍게 웃으며 끝까지 읽게 됩니다. 인생을 너무 심각하게 붙잡고 있을 때, 슬리퍼를 신고 창문을 넘는 한 노인을 떠올리게 하는 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'On his hundredth birthday, with the party about to start, an old man climbs out of his care home window in his slippers and disappears. From that single absurd opening, the book cheerfully crosses one man’s hundred years and the whole of the twentieth century.',
        pull: 'What will happen will happen. So set the worrying down and get on with what is in front of you.',
        sections: [
          { h: 'About the book', p: [
            'This is Swedish writer Jonas Jonasson’s first novel. On his hundredth birthday Allan Karlsson slips out of his care home, ends up with a gang’s suitcase of money by chance, and picks up new companions on the road while being chased.',
            'Between the scenes of the escape, Allan’s past century unfolds. Drifting around the world with nothing but a knack for explosives, he keeps stumbling into the great events of the twentieth century and meeting leaders whose names everyone knows.'
          ] },
          { h: 'A man who doesn’t worry', p: [
            'Allan has no interest in politics or ideology. All he wants is a good meal, a drink and not to worry about things that do not need worrying about. While the world seethes with grand causes, he calmly does whatever is in front of him.',
            'That indifference is what keeps him alive. The belief that what will happen will happen looks like resignation, but it is closer to a quiet strength: not spending your heart on what you cannot control.'
          ] },
          { h: 'Laughing history sideways', p: [
            'War, the Cold War, revolutions: seen through Allan’s eyes, every heavy event turns comic, as if even great clashes of ideology were made of stubbornness, misunderstanding and chance.',
            'Jonasson treats history lightly, and uses that lightness to puncture the swagger of power and causes. The moments when you laugh and then suddenly feel the sting are the book’s real charm.'
          ] },
          { h: 'Reading it as a designer', p: [
            'Projects always bring variables you cannot control: schedules shift, direction wobbles, unexpected requests pile up. At those moments, Allan’s habit of focusing on the next step you can actually take is worth more than it seems.',
            'And one more thing: age does not stop a beginning. If someone can climb out of a window at a hundred, it is never too late to learn new tools and ways of working.'
          ] },
          { h: 'After the last page', p: [
            'It is a thick book, yet you read it to the end laughing. When you are holding life too seriously, it brings to mind an old man in slippers climbing out of a window.'
          ] }
        ]
      }
    }
  },
  {
    id: 'i-decided-to-live-as-me',
    title: { ko: '나는 나로 살기로 했다', en: 'I Decided to Live as Me' },
    author: { ko: '김수현', en: 'Kim Suhyun' },
    year: 2016,
    tag: { ko: '에세이 · 글·그림 · 마음의숲', en: 'Illustrated essays' },
    // the real cover and spine, photographed from Steve's own copy
    cover: { h: 0.834, sw: 0.79, ca: 0.76, bg: '#968fa0', bg2: '#7d778a', ink: '#f1ecb8', accent: '#e9d64a',
      img: 'images/books/i-decided-to-live-as-me.webp', spine: 'images/books/i-decided-to-live-as-me-spine.webp' },
    essay: {
      ko: {
        lead: '냉담한 현실에서 어른살이를 위한 to do list. 표지의 이 한 줄처럼, 남의 기준에 맞추느라 지친 사람에게 이제는 나 자신으로 살아도 괜찮다고 말해 주는 그림 에세이입니다.',
        pull: '모두에게 좋은 사람이 될 필요는 없다. 나에게 먼저 좋은 사람이 되면 된다.',
        sections: [
          { h: '책에 대하여', p: [
            '일러스트레이터이자 작가인 김수현이 직접 쓰고 그린 에세이입니다. 짧은 글과 담백한 그림이 번갈아 이어져, 어느 페이지를 펼쳐도 부담 없이 읽을 수 있습니다.',
            '비교와 평가가 일상이 된 사회에서 자존감을 지키는 법, 관계에서 나를 잃지 않는 법, 불안한 마음을 다독이는 법을 친구에게 건네는 말처럼 풀어 놓습니다.'
          ] },
          { h: '남의 기준에서 한 걸음 물러나기', p: [
            '우리는 자주 다른 사람의 눈으로 자신을 봅니다. 남들만큼 벌어야 하고, 남들만큼 이뤄야 하고, 모두에게 좋은 사람이어야 한다고 믿습니다.',
            '책은 그 기준이 정말 내 것인지 묻습니다. 남과 비교하며 나를 깎아내리는 대신, 내가 무엇을 원하고 어떤 사람으로 살고 싶은지에 귀를 기울이자고 말합니다.'
          ] },
          { h: '어른이 된다는 것', p: [
            '어른이 된다는 건 모든 걸 혼자 감당하는 게 아니라, 나를 돌보는 법을 배우는 일에 가깝습니다. 싫은 건 싫다고 말하고, 지칠 땐 쉬어 가고, 나에게 상처 주는 관계에는 거리를 두는 것.',
            '거창한 결심보다 이런 작은 실천들이 쌓여 단단한 하루를 만든다는 이야기가, 표지의 to do list라는 말과 잘 맞닿아 있습니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '일을 하다 보면 모든 이해관계자를 만족시키려다 정작 중요한 방향을 잃을 때가 있습니다. 모두에게 좋은 디자인은 결국 누구에게도 선명하지 않은 디자인이 되기 쉽습니다.',
            '나의 기준을 세우고 지키는 일은 사람에게도, 제품에게도 필요합니다. 무엇을 하지 않을지 정하는 용기가 결국 정체성을 만든다는 점에서, 이 책은 일의 태도에도 닿아 있습니다.'
          ] },
          { h: '덮고 나서', p: [
            '쉽게 읽히지만 오래 남는 책입니다. 마음이 남의 시선에 휘둘린다고 느낄 때, 책장에서 꺼내 아무 페이지나 펼쳐 보게 되는 책입니다.'
          ] }
        ]
      },
      en: {
        lead: 'A to-do list for growing up in a cold world. As that line on the cover suggests, this illustrated essay collection tells anyone worn out by living up to other people’s standards that it is all right to live as yourself now.',
        pull: 'You do not have to be good to everyone. Be good to yourself first.',
        sections: [
          { h: 'About the book', p: [
            'Illustrator and writer Kim Suhyun both wrote and drew this book. Short pieces of writing alternate with plain, gentle drawings, so you can open it at any page and read without effort.',
            'In a society where comparison and judgement are part of daily life, it talks about keeping your self-esteem, not losing yourself in relationships and calming an anxious mind, all in the tone of a friend talking to you.'
          ] },
          { h: 'Stepping back from other people’s standards', p: [
            'We often see ourselves through other people’s eyes. We believe we must earn as much as others, achieve as much as others and be liked by everyone.',
            'The book asks whether those standards are really ours. Instead of putting yourself down by comparison, it suggests listening to what you want and to who you want to be.'
          ] },
          { h: 'What growing up means', p: [
            'Growing up is less about carrying everything alone and more about learning to look after yourself: saying no to what you do not want, resting when you are tired and keeping your distance from relationships that hurt you.',
            'The idea that small habits like these, more than grand resolutions, add up to steady days fits the to-do list on its cover well.'
          ] },
          { h: 'Reading it as a designer', p: [
            'At work, trying to satisfy every stakeholder can make you lose the direction that matters most. A design that pleases everyone easily becomes a design that is clear to no one.',
            'Setting your own standard and keeping it matters for people and for products alike. Because the courage to decide what not to do is what shapes an identity, the book speaks to how we work as well.'
          ] },
          { h: 'After the last page', p: [
            'It reads easily but stays with you. When you feel your mind being pushed around by other people’s eyes, it is the book you take off the shelf and open at any page.'
          ] }
        ]
      }
    }
  },
  {
    id: 'the-romantic-movement',
    title: { ko: '우리는 사랑일까', en: 'The Romantic Movement' },
    author: { ko: '알랭 드 보통', en: 'Alain de Botton' },
    year: 1994,
    tag: { ko: '장편소설 · 영국 · 은행나무', en: 'Novel · UK' },
    // the real jacket and spine, photographed from Steve's own copy
    cover: { h: 0.838, sw: 0.7, ca: 0.69, bg: '#b08a62', bg2: '#94724f', ink: '#1a1a1a', accent: '#c9c9c9',
      img: 'images/books/the-romantic-movement.webp', spine: 'images/books/the-romantic-movement-spine.webp' },
    essay: {
      ko: {
        lead: '평범한 연애 하나를 이렇게까지 들여다볼 수 있을까. 알랭 드 보통은 한 여자와 한 남자의 만남부터 끝까지를, 소설이면서 동시에 사랑에 관한 철학 노트처럼 써 내려갑니다.',
        pull: '사랑은 상대를 아는 일이기 전에, 사랑에 빠진 나를 알아 가는 일인지도 모른다.',
        sections: [
          { h: '책에 대하여', p: [
            '런던에 사는 앨리스는 늘 진짜 사랑을 기다리는 사람입니다. 그런 그녀 앞에 자신감 넘치고 매력적인 에릭이 나타나고, 두 사람은 연인이 됩니다.',
            '이야기 자체는 어디서나 볼 수 있는 연애입니다. 다른 점은 작가가 그 장면마다 멈춰 서서, 두 사람의 마음속에서 무슨 일이 일어나는지를 철학자와 심리학자의 눈으로 해부한다는 것입니다.'
          ] },
          { h: '사랑을 해부하는 소설', p: [
            '첫 만남의 설렘, 상대를 이상화하는 마음, 작은 말 한마디에 흔들리는 자존감, 그리고 점점 벌어지는 마음의 거리까지. 누구나 겪어 봤을 감정들이 도표와 철학자의 인용과 함께 하나씩 펼쳐집니다.',
            '분석적인데도 차갑지 않습니다. 오히려 너무 정확해서 읽다가 뜨끔해지고, 내 지난 연애가 떠올라 웃게 되는 순간이 많습니다.'
          ] },
          { h: '사랑받고 싶은 마음', p: [
            '앨리스가 원한 건 결국 있는 그대로의 자신을 이해받는 것이었습니다. 하지만 관계 속에서 그녀는 상대에게 맞추느라 점점 자신을 잃어 갑니다.',
            '책은 사랑이 상대를 바꾸는 일도, 나를 지우는 일도 아니라는 걸 조용히 보여 줍니다. 두 사람이 서로를 얼마나 사랑했는지보다, 서로를 얼마나 이해하려 했는지가 더 중요한 질문으로 남습니다.'
          ] },
          { h: '디자이너로서 다시 읽기', p: [
            '사용자를 이해한다고 믿는 순간이 가장 위험할 때가 있습니다. 내가 보고 싶은 모습을 상대에게 덧씌우는 건 연애에서도, 제품을 만들 때도 똑같이 일어납니다.',
            '감정을 관찰하고 이름 붙이고 구조로 정리하는 작가의 방식은, 사용자의 마음을 읽어 내는 리서치와 닮아 있습니다. 정확하게 보려는 노력이 결국 공감의 시작이라는 점에서요.'
          ] },
          { h: '덮고 나서', p: [
            '사랑을 설명하려 들수록 사랑은 더 복잡해지지만, 그 복잡함을 들여다보는 일이 꽤 다정하게 느껴지는 책입니다. 지금 누군가를 사랑하고 있거나, 사랑이 끝난 뒤라면 더 깊게 읽힐 거예요.'
          ] }
        ]
      },
      en: {
        lead: 'Can an ordinary love affair really be looked at this closely? Alain de Botton follows one woman and one man from meeting to ending, writing a novel that doubles as a philosophical notebook about love.',
        pull: 'Love may be less about getting to know the other person than about getting to know yourself in love.',
        sections: [
          { h: 'About the book', p: [
            'Alice, who lives in London, is always waiting for real love. Then confident, charming Eric appears, and the two become a couple.',
            'The story itself is a love affair you could find anywhere. What makes it different is that the author stops at every scene and dissects what is happening in their minds with the eyes of a philosopher and a psychologist.'
          ] },
          { h: 'A novel that dissects love', p: [
            'The thrill of a first meeting, the urge to idealise the other person, self-esteem shaken by one small remark, and the slowly widening distance between two hearts: feelings everyone has known unfold one by one, with diagrams and quotations from philosophers.',
            'It is analytical without being cold. If anything it is so accurate that it stings, and there are many moments when you laugh, remembering your own past relationships.'
          ] },
          { h: 'Wanting to be loved', p: [
            'What Alice wanted, in the end, was to be understood as she is. Yet inside the relationship she gradually loses herself trying to fit the other person.',
            'The book quietly shows that love is neither changing the other person nor erasing yourself. More than how much the two loved each other, the question that remains is how hard they tried to understand each other.'
          ] },
          { h: 'Reading it as a designer', p: [
            'The moment you believe you understand your users can be the most dangerous one. Laying the picture you want to see over another person happens in love and in product work alike.',
            'The author’s way of observing feelings, naming them and arranging them into structure resembles research that reads users’ minds, in the sense that the effort to see accurately is where empathy begins.'
          ] },
          { h: 'After the last page', p: [
            'The more you try to explain love, the more complicated it becomes, yet looking into that complexity feels surprisingly tender here. It will read more deeply if you are in love right now, or if a love has just ended.'
          ] }
        ]
      }
    }
  }
];
