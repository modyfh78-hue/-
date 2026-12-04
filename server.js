const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const safeUrl = (req.url || '/').split('?')[0];
  const filePath = path.join(__dirname, 'public', safeUrl === '/' ? 'index.html' : safeUrl);
  const ext = path.extname(filePath);
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8'
  };

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('الصفحة غير موجودة');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

const wss = new WebSocket.Server({ server });

const INITIAL_QUESTIONS = [
  { id: 1, cat: 'معلومات عامة', q: 'ما هو أعمق محيط في العالم؟', opts: ['المحيط الأطلسي', 'المحيط الهادئ', 'المحيط الهندي', 'المحيط المتجمد'], ans: 1 },
  { id: 2, cat: 'معلومات عامة', q: 'كم عدد ألوان قوس المطر التقليدية؟', opts: ['5', '6', '7', '8'], ans: 2 },
  { id: 3, cat: 'معلومات عامة', q: 'ما هي عاصمة اليابان؟', opts: ['أوساكا', 'كيوتو', 'طوكيو', 'ناغويا'], ans: 2 },
  { id: 4, cat: 'معلومات عامة', q: 'أي دولة تُعرف بأرض الشمس المشرقة؟', opts: ['كوريا الجنوبية', 'اليابان', 'تايلاند', 'الصين'], ans: 1 },
  { id: 5, cat: 'معلومات عامة', q: 'ما هو أطول نهر في العالم؟', opts: ['نهر الأمازون', 'نهر النيل', 'نهر الفرات', 'نهر الدانوب'], ans: 1 },
  { id: 6, cat: 'معلومات عامة', q: 'كم عدد أيام السنة الكبيسة؟', opts: ['364', '365', '366', '367'], ans: 2 },
  { id: 7, cat: 'معلومات عامة', q: 'ما هي أكبر قارة من حيث المساحة؟', opts: ['أفريقيا', 'أوروبا', 'أمريكا الشمالية', 'آسيا'], ans: 3 },
  { id: 8, cat: 'معلومات عامة', q: 'ما هو المعدن السائل في درجة حرارة الغرفة؟', opts: ['الزئبق', 'الرصاص', 'النحاس', 'الألمنيوم'], ans: 0 },
  { id: 9, cat: 'معلومات عامة', q: 'كم عدد لاعبي فريق كرة القدم الأساسيين في الملعب؟', opts: ['9', '10', '11', '12'], ans: 2 },
  { id: 10, cat: 'معلومات عامة', q: 'ما هي العملة الرسمية للمملكة المتحدة؟', opts: ['اليورو', 'الجنيه الإسترليني', 'الدولار', 'الفرنك'], ans: 1 },
  { id: 11, cat: 'تاريخ وجغرافيا', q: 'في أي قارة تقع دولة البرازيل؟', opts: ['أمريكا الشمالية', 'أمريكا الجنوبية', 'أوروبا', 'أفريقيا'], ans: 1 },
  { id: 12, cat: 'تاريخ وجغرافيا', q: 'ما هو المضيق الذي يفصل بين آسيا وأوروبا في تركيا؟', opts: ['مضيق هرمز', 'مضيق البوسفور', 'مضيق جبل طارق', 'مضيق باب المندب'], ans: 1 },
  { id: 13, cat: 'تاريخ وجغرافيا', q: 'ما هي أصغر دولة في العالم من حيث المساحة؟', opts: ['موناكو', 'سان مارينو', 'الفاتيكان', 'ليختنشتاين'], ans: 2 },
  { id: 14, cat: 'تاريخ وجغرافيا', q: 'أين تقع أهرامات الجيزة؟', opts: ['الأردن', 'مصر', 'تونس', 'المغرب'], ans: 1 },
  { id: 15, cat: 'تاريخ وجغرافيا', q: 'ما هو البحر الذي يقع بين الأردن وفلسطين؟', opts: ['البحر الأحمر', 'البحر الميت', 'البحر الأسود', 'بحر قزوين'], ans: 1 },
  { id: 16, cat: 'تاريخ وجغرافيا', q: 'ما هي عاصمة إيطاليا؟', opts: ['ميلانو', 'نابولي', 'روما', 'فينيسيا'], ans: 2 },
  { id: 17, cat: 'تاريخ وجغرافيا', q: 'أي دولة تمتلك أطول ساحل في العالم؟', opts: ['أستراليا', 'روسيا', 'كندا', 'إندونيسيا'], ans: 2 },
  { id: 18, cat: 'تاريخ وجغرافيا', q: 'ما هو اسم الصحراء الكبرى في شمال أفريقيا؟', opts: ['صحراء جوبي', 'الصحراء الكبرى', 'صحراء كالاهاري', 'صحراء موهافي'], ans: 1 },
  { id: 19, cat: 'تاريخ وجغرافيا', q: 'في أي مدينة توجد ساعة بيغ بن؟', opts: ['باريس', 'لندن', 'برلين', 'مدريد'], ans: 1 },
  { id: 20, cat: 'تاريخ وجغرافيا', q: 'ما هي أكبر جزيرة في العالم؟', opts: ['مدغشقر', 'جرينلاند', 'سومطرة', 'آيسلندا'], ans: 1 },
  { id: 21, cat: 'علوم وتقنية', q: 'ما هو الكوكب المعروف بالكوكب الأحمر؟', opts: ['الزهرة', 'المريخ', 'المشتري', 'زحل'], ans: 1 },
  { id: 22, cat: 'علوم وتقنية', q: 'ما هو الرمز الكيميائي للذهب؟', opts: ['Ag', 'Au', 'Fe', 'Gd'], ans: 1 },
  { id: 23, cat: 'علوم وتقنية', q: 'كم عدد كواكب المجموعة الشمسية؟', opts: ['7', '8', '9', '10'], ans: 1 },
  { id: 24, cat: 'علوم وتقنية', q: 'ما هو الغاز الأكثر وفرة في الغلاف الجوي للأرض؟', opts: ['الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون', 'الهيليوم'], ans: 1 },
  { id: 25, cat: 'علوم وتقنية', q: 'ماذا يعني اختصار HTTP في الويب؟', opts: ['HyperText Transfer Protocol', 'High Transfer Text Program', 'Hyperlink Terminal Type Protocol', 'Host Transfer Text Process'], ans: 0 },
  { id: 26, cat: 'علوم وتقنية', q: 'ما هو العضو المسؤول عن ضخ الدم في جسم الإنسان؟', opts: ['الرئة', 'الكبد', 'القلب', 'الكلية'], ans: 2 },
  { id: 27, cat: 'علوم وتقنية', q: 'ما هي أسرع حركة في الكون المعروفة؟', opts: ['سرعة الصوت', 'سرعة الضوء', 'سرعة الرياح', 'سرعة الجاذبية'], ans: 1 },
  { id: 28, cat: 'علوم وتقنية', q: 'أي جهاز يُستخدم لقياس الزلازل؟', opts: ['البارومتر', 'السيزموغراف', 'الترمومتر', 'الهيدرومتر'], ans: 1 },
  { id: 29, cat: 'علوم وتقنية', q: 'ما هو العنصر الأساسي في تكوين الماس؟', opts: ['السيليكون', 'الكربون', 'الكبريت', 'الحديد'], ans: 1 },
  { id: 30, cat: 'علوم وتقنية', q: 'كم عدد البتات في البايت الواحد؟', opts: ['4', '8', '16', '32'], ans: 1 },
  { id: 31, cat: 'رياضة وثقافة', q: 'كم مرة فازت البرازيل بكأس العالم لكرة القدم؟', opts: ['3', '4', '5', '6'], ans: 2 },
  { id: 32, cat: 'رياضة وثقافة', q: 'أين أُقيمت أول بطولة كأس عالم لكرة القدم؟', opts: ['إيطاليا', 'الأوروغواي', 'فرنسا', 'البرازيل'], ans: 1 },
  { id: 33, cat: 'رياضة وثقافة', q: 'كم عدد أشواط مباراة كرة القدم القياسية؟', opts: ['شوط واحد', 'شوطان', 'ثلاثة أشواط', 'أربعة أشواط'], ans: 1 },
  { id: 34, cat: 'رياضة وثقافة', q: 'في أي رياضة يُستخدم مصطلح "إيس" و"ديوس"؟', opts: ['كرة السلة', 'التنس', 'السباحة', 'الملاكمة'], ans: 1 },
  { id: 35, cat: 'رياضة وثقافة', q: 'كم عدد حلقات الشعار الأولمبي؟', opts: ['4', '5', '6', '7'], ans: 1 }
];

const BARRA_WORDS = [
  { word: 'البيتزا', hint: 'أكل وطعام' },
  { word: 'الملعب', hint: 'مكان رياضي' },
  { word: 'المطار', hint: 'سفر وطيران' },
  { word: 'المدرسة', hint: 'دراسة وتعليم' },
  { word: 'القهوة', hint: 'مشروب صباحي' },
  { word: 'السينما', hint: 'أفلام وشاشة' },
  { word: 'المستشفى', hint: 'طب وعلاج' },
  { word: 'الشاطئ', hint: 'بحر وصيف' },
  { word: 'الحديقة', hint: 'أشجار وهواء' },
  { word: 'الفندق', hint: 'إقامة وسفر' },
  { word: 'المكتبة', hint: 'كتب وقراءة' },
  { word: 'القطار', hint: 'مواصلات وسكة' },
  { word: 'السوق', hint: 'شراء وباعة' },
  { word: 'الجبل', hint: 'مرتفعات وطبيعة' },
  { word: 'المتحف', hint: 'آثار وتاريخ' }
];

const rooms = new Map();
let nextQuestionId = INITIAL_QUESTIONS.length + 1;

function createRoom(roomId) {
  return {
    id: roomId,
    players: [],
    mode: 'challenge30',
    selectedCat: 'الكل',
    questions: INITIAL_QUESTIONS.map(q => ({ ...q })),
    usedQuestionIds: [],
    currentQuestion: null,
    questionTimer: null,
    timeLeft: 30,
    barra: {
      active: false,
      hint: '',
      secretWord: '',
      outsiderId: null,
      votes: {},
      round: 0
    }
  };
}

function broadcast(room, payload) {
  const data = JSON.stringify(payload);
  room.players.forEach(p => {
    if (p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(data);
    }
  });
}

function getPublicPlayers(room) {
  return [...room.players]
    .sort((a, b) => b.score - a.score)
    .map(p => ({
      id: p.id,
      name: p.name,
      score: p.score
    }));
}

function getPoolByCategory(room) {
  if (room.selectedCat === 'الكل') return room.questions;
  return room.questions.filter(q => q.cat === room.selectedCat);
}

function pickNextQuestion(room) {
  const pool = getPoolByCategory(room);
  const effectivePool = pool.length ? pool : room.questions;
  const unusedInPool = effectivePool.filter(q => !room.usedQuestionIds.includes(q.id));

  if (unusedInPool.length === 0) {
    const poolIds = effectivePool.map(q => q.id);
    room.usedQuestionIds = room.usedQuestionIds.filter(id => !poolIds.includes(id));
  }

  const available = effectivePool.filter(q => !room.usedQuestionIds.includes(q.id));
  const chosen = available[Math.floor(Math.random() * available.length)];
  room.usedQuestionIds.push(chosen.id);
  return { chosen, remaining: available.length - 1 };
}

function startChallengeQuestion(room) {
  clearInterval(room.questionTimer);
  const { chosen: q, remaining } = pickNextQuestion(room);
  room.currentQuestion = {
    ...q,
    answeredBy: {}
  };
  room.timeLeft = 30;

  broadcast(room, {
    type: 'challenge_question',
    question: {
      id: q.id,
      cat: q.cat,
      q: q.q,
      opts: q.opts
    },
    timeLeft: room.timeLeft,
    remainingQuestions: remaining,
    players: getPublicPlayers(room)
  });

  room.questionTimer = setInterval(() => {
    room.timeLeft -= 1;
    broadcast(room, {
      type: 'timer_tick',
      timeLeft: room.timeLeft
    });

    if (room.timeLeft <= 0) {
      clearInterval(room.questionTimer);
      broadcast(room, {
        type: 'challenge_reveal',
        correctIndex: room.currentQuestion.ans,
        players: getPublicPlayers(room)
      });
    }
  }, 1000);
}

function startBarraRound(room) {
  clearInterval(room.questionTimer);
  if (room.players.length < 3) {
    broadcast(room, {
      type: 'error',
      message: 'لعبة برا السالفة تحتاج 3 لاعبين على الأقل داخل الغرفة.'
    });
    return;
  }

  const item = BARRA_WORDS[Math.floor(Math.random() * BARRA_WORDS.length)];
  const outsider = room.players[Math.floor(Math.random() * room.players.length)];

  room.barra = {
    active: true,
    hint: item.hint,
    secretWord: item.word,
    outsiderId: outsider.id,
    votes: {},
    round: room.barra.round + 1
  };

  room.players.forEach(p => {
    if (p.ws.readyState === WebSocket.OPEN) {
      const isOutsider = p.id === outsider.id;
      p.ws.send(JSON.stringify({
        type: 'barra_start',
        round: room.barra.round,
        hint: item.hint,
        role: isOutsider ? 'outsider' : 'insider',
        secretWord: isOutsider ? null : item.word,
        players: getPublicPlayers(room)
      }));
    }
  });
}

wss.on('connection', (ws) => {
  const playerId = 'p_' + Math.random().toString(36).slice(2, 8);
  let currentRoom = null;

  ws.send(JSON.stringify({ type: 'connected', playerId }));

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'join_room') {
      const roomCode = String(msg.roomCode || '').trim().toUpperCase();
      const playerName = String(msg.playerName || 'لاعب').trim().slice(0, 20);
      if (!roomCode) return;

      if (currentRoom) {
        currentRoom.players = currentRoom.players.filter(p => p.id !== playerId);
        broadcast(currentRoom, { type: 'room_update', players: getPublicPlayers(currentRoom) });
      }

      if (!rooms.has(roomCode)) {
        rooms.set(roomCode, createRoom(roomCode));
      }
      const room = rooms.get(roomCode);
      currentRoom = room;

      room.players.push({
        id: playerId,
        name: playerName,
        score: 0,
        ws
      });

      const pool = getPoolByCategory(room);
      const remaining = pool.filter(q => !room.usedQuestionIds.includes(q.id)).length;

      ws.send(JSON.stringify({
        type: 'joined_room',
        roomCode,
        playerId,
        selectedCat: room.selectedCat,
        remainingQuestions: remaining,
        players: getPublicPlayers(room)
      }));

      broadcast(room, {
        type: 'room_update',
        players: getPublicPlayers(room)
      });
    }

    if (!currentRoom) return;

    if (msg.type === 'set_category') {
      currentRoom.selectedCat = String(msg.category || 'الكل');
      const pool = getPoolByCategory(currentRoom);
      const remaining = pool.filter(q => !currentRoom.usedQuestionIds.includes(q.id)).length;
      broadcast(currentRoom, {
        type: 'category_updated',
        selectedCat: currentRoom.selectedCat,
        remainingQuestions: remaining
      });
    }

    if (msg.type === 'add_question') {
      const qText = String(msg.q || '').trim();
      const cat = String(msg.cat || 'معلومات عامة').trim();
      const opts = Array.isArray(msg.opts) ? msg.opts.map(o => String(o || '').trim()).filter(Boolean) : [];
      const ans = Number(msg.ans);

      if (!qText || opts.length < 2 || ans < 0 || ans >= opts.length) {
        ws.send(JSON.stringify({ type: 'error', message: 'أدخل السؤال وخيارين على الأقل وحدد رقم الإجابة الصحيحة.' }));
        return;
      }

      const newQ = {
        id: nextQuestionId++,
        cat,
        q: qText,
        opts,
        ans
      };
      currentRoom.questions.push(newQ);

      const pool = getPoolByCategory(currentRoom);
      const remaining = pool.filter(q => !currentRoom.usedQuestionIds.includes(q.id)).length;

      broadcast(currentRoom, {
        type: 'question_added',
        totalQuestions: currentRoom.questions.length,
        remainingQuestions: remaining
      });
    }

    if (msg.type === 'start_challenge') {
      currentRoom.mode = 'challenge30';
      startChallengeQuestion(currentRoom);
    }

    if (msg.type === 'answer_challenge') {
      const q = currentRoom.currentQuestion;
      if (!q || currentRoom.timeLeft <= 0) return;
      if (q.answeredBy[playerId]) return;

      q.answeredBy[playerId] = true;
      const player = currentRoom.players.find(p => p.id === playerId);
      const isCorrect = Number(msg.optionIndex) === q.ans;

      if (isCorrect && player) {
        player.score += 10 + Math.max(0, Math.floor(currentRoom.timeLeft / 3));
      }

      ws.send(JSON.stringify({
        type: 'answer_result',
        isCorrect,
        score: player ? player.score : 0
      }));

      broadcast(currentRoom, {
        type: 'scores_update',
        players: getPublicPlayers(currentRoom)
      });
    }

    if (msg.type === 'start_barra') {
      currentRoom.mode = 'barra';
      startBarraRound(currentRoom);
    }

    if (msg.type === 'vote_barra') {
      if (!currentRoom.barra.active) return;
      const targetId = String(msg.targetId || '');
      currentRoom.barra.votes[playerId] = targetId;

      if (Object.keys(currentRoom.barra.votes).length >= currentRoom.players.length) {
        const tally = {};
        Object.values(currentRoom.barra.votes).forEach(id => {
          tally[id] = (tally[id] || 0) + 1;
        });

        let suspectedId = null;
        let maxVotes = 0;
        for (const [id, count] of Object.entries(tally)) {
          if (count > maxVotes) {
            maxVotes = count;
            suspectedId = id;
          }
        }

        const caughtOutsider = suspectedId === currentRoom.barra.outsiderId;
        currentRoom.players.forEach(p => {
          if (!caughtOutsider && p.id === currentRoom.barra.outsiderId) {
            p.score += 15;
          } else if (caughtOutsider && p.id !== currentRoom.barra.outsiderId) {
            p.score += 10;
          }
        });

        currentRoom.barra.active = false;
        broadcast(currentRoom, {
          type: 'barra_result',
          caughtOutsider,
          outsiderId: currentRoom.barra.outsiderId,
          secretWord: currentRoom.barra.secretWord,
          players: getPublicPlayers(currentRoom)
        });
      }
    }
  });

  ws.on('close', () => {
    if (!currentRoom) return;
    currentRoom.players = currentRoom.players.filter(p => p.id !== playerId);
    if (currentRoom.players.length === 0) {
      clearInterval(currentRoom.questionTimer);
      rooms.delete(currentRoom.id);
    } else {
      broadcast(currentRoom, {
        type: 'room_update',
        players: getPublicPlayers(currentRoom)
      });
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
                                                       
