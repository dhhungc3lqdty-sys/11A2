const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { performance } = require('perf_hooks');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// Phục vụ giao diện HTML, hình ảnh (public/images/) và nhạc nền (public/audio/)
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// CẤU HÌNH LUẬT CHƠI CHÍNH THỨC
// ==========================================
const GAME_CONFIG = Object.freeze({
  TIME_LIMIT_MS: 20000, // 20 giây = 20.000 ms
  POINTS_CORRECT: 5,
  POINTS_WRONG: 0,
  VALID_OPTIONS: ['A', 'B', 'C', 'D']
});

// ==========================================
// BỘ CÂU HỎI ĐỊA DANH XÃ, PHƯỜNG TỈNH LÀO CAI SAU SÁP NHẬP (HÌNH ẢNH + GỢI Ý)
// Bạn có thể thay ảnh vào thư mục public/images/ đúng theo tên file bên dưới
// ==========================================
const QUESTIONS = [
  {
    id: 1,
    imageUrl: "/images/q1_fansipan.jpg",
    hint: "Gợi ý: Địa danh du lịch nổi tiếng với đỉnh Fansipan 'Nóc nhà Đông Dương', Nhà thờ Đá cổ và chợ tình vùng cao.",
    question: "Địa danh nổi tiếng trong hình ảnh thuộc phường/xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Phường Sa Pa",
      B: "Xã Tả Van",
      C: "Xã Bản Hồ",
      D: "Xã Mường Bo"
    },
    correct: "A"
  },
  {
    id: 2,
    imageUrl: "/images/q2_dinh_hoang_a_tuong.jpg",
    hint: "Gợi ý: Nổi tiếng với Dinh thự Hoàng A Tưởng, chợ phiên vùng cao rực rỡ sắc màu và mùa hoa mận trắng.",
    question: "Công trình kiến trúc lịch sử trong ảnh nằm tại xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Si Ma Cai",
      B: "Xã Bắc Hà",
      C: "Xã Cốc Ly",
      D: "Xã Bảo Nhai"
    },
    correct: "B"
  },
  {
    id: 3,
    imageUrl: "/images/q3_cot_co_lung_po.jpg",
    hint: "Gợi ý: Nơi con sông Hồng chảy vào đất Việt, có Cột cờ Lũng Pô sừng sững nơi phên giậu Tổ quốc.",
    question: "Địa danh biên giới thiêng liêng này thuộc xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Y Tý",
      B: "Xã Trịnh Tường",
      C: "Xã A Mú Sung",
      D: "Xã Bát Xát"
    },
    correct: "C"
  },
  {
    id: 4,
    imageUrl: "/images/q4_den_thuong.jpg",
    hint: "Gợi ý: Khu vực cửa khẩu quốc tế sôi động, nơi tọa lạc Đền Thượng thờ Quốc công Tiết chế Hưng Đạo Đại Vương.",
    question: "Di tích lịch sử - văn hóa cấp quốc gia trong ảnh thuộc phường nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Phường Cam Đường",
      B: "Phường Lào Cai",
      C: "Phường Yên Bái",
      D: "Phường Nam Cường"
    },
    correct: "B"
  },
  {
    id: 5,
    imageUrl: "/images/q5_den_bao_ha.jpg",
    hint: "Gợi ý: Nổi tiếng với di tích Đền Ông Hoàng Bảy linh thiêng nằm bên bờ sông Hồng.",
    question: "Địa danh tâm linh nổi tiếng này thuộc xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Bảo Yên",
      B: "Xã Phúc Khánh",
      C: "Xã Bảo Hà",
      D: "Xã Tân An"
    },
    correct: "C"
  },
  {
    id: 6,
    imageUrl: "/images/q6_yty_san_may.jpg",
    hint: "Gợi ý: Vùng đất được mệnh danh là 'thiên đường săn mây', nổi tiếng với nhà trình tường của người Hà Nhì và rừng già nguyên sinh.",
    question: "Cảnh đẹp vùng cao trong ảnh thuộc xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Y Tý",
      B: "Xã Mường Hum",
      C: "Xã Dền Sáng",
      D: "Xã Bát Xát"
    },
    correct: "A"
  },
  {
    id: 7,
    imageUrl: "/images/q7_mucangchai.jpg",
    hint: "Gợi ý: Di tích quốc gia đặc biệt nổi tiếng với những thửa ruộng bậc thang Đồi Mâm Xôi, Đồi Móng Ngựa vàng óng mùa lúa chín.",
    question: "Danh thắng ruộng bậc thang tuyệt đẹp này gắn liền với xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Tú Lệ",
      B: "Xã Mù Cang Chải",
      C: "Xã Púng Luông",
      D: "Xã Khao Mang"
    },
    correct: "B"
  },
  {
    id: 8,
    imageUrl: "/images/q8_ho_thac_ba.jpg",
    hint: "Gợi ý: Được ví như 'Vịnh Hạ Long trên núi' với hơn 1.300 đảo xanh lớn nhỏ và nhà máy thủy điện đầu tiên của Việt Nam.",
    question: "Hồ nước nhân tạo nổi tiếng trong ảnh gắn liền với khu vực xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Yên Bình",
      B: "Xã Lục Yên",
      C: "Xã Văn Chấn",
      D: "Xã Trấn Yên"
    },
    correct: "A"
  },
  {
    id: 9,
    imageUrl: "/images/q9_muong_lo.jpg",
    hint: "Gợi ý: Cánh đồng lớn thứ hai vùng Tây Bắc ('Nhất Thanh, nhì Lò...'), nơi lưu giữ Nghệ thuật Xòe Thái - Di sản văn hóa phi vật thể đại diện của nhân loại.",
    question: "Vùng đất văn hóa đặc sắc này thuộc phường nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Phường Cầu Thia",
      B: "Phường Nghĩa Lộ",
      C: "Phường Trung Tâm",
      D: "Phường Âu Lâu"
    },
    correct: "B"
  },
  {
    id: 10,
    imageUrl: "/images/q10_ta_van.jpg",
    hint: "Gợi ý: Bản du lịch cộng đồng yên bình nằm giữa thung lũng Mường Hoa, nổi tiếng với cầu Mây, suối Mường Hoa và bản sắc người Giáy, Mông, Dao.",
    question: "Địa danh du lịch cộng đồng trong ảnh thuộc xã nào của tỉnh Lào Cai sau sáp nhập?",
    options: {
      A: "Xã Tả Phìn",
      B: "Xã Tả Van",
      C: "Xã Bản Xèo",
      D: "Xã Ngũ Chỉ Sơn"
    },
    correct: "B"
  }
];

// ==========================================
// BỘ MÁY QUẢN LÝ TRẠNG THÁI TRÊN RAM
// ==========================================
class GameManager {
  constructor() {
    this.questions = QUESTIONS;
    this.resetGame();
  }

  resetGame() {
    if (this.timer) clearTimeout(this.timer);
    this.state = {
      status: 'WAITING',        // WAITING | QUESTION | RESULT | FINAL
      currentQuestionIndex: -1,
      questionStartPerf: 0,
      players: new Map(),       // playerId -> { playerId, name, score, totalCorrectTimeMs, correctCount, connected, socketId }
      currentAnswers: new Map() // playerId -> { answer, responseTimeMs }
    };
    this.timer = null;
  }

  joinPlayer(playerId, name, socketId) {
    if (this.state.players.has(playerId)) {
      const existing = this.state.players.get(playerId);
      existing.connected = true;
      existing.socketId = socketId;
      if (name && name.trim()) existing.name = name.trim().slice(0, 35);
      return existing;
    }

    const newPlayer = {
      playerId,
      name: (name || 'Thí sinh').trim().slice(0, 35),
      score: 0,
      totalCorrectTimeMs: 0,
      correctCount: 0,
      connected: true,
      socketId
    };
    this.state.players.set(playerId, newPlayer);
    return newPlayer;
  }

  markDisconnected(socketId) {
    for (const player of this.state.players.values()) {
      if (player.socketId === socketId) {
        player.connected = false;
        break;
      }
    }
  }

  startNextQuestion(onTimeUpCallback) {
    const nextIndex = this.state.currentQuestionIndex + 1;
    if (nextIndex >= this.questions.length) {
      this.state.status = 'FINAL';
      return null;
    }

    if (this.timer) clearTimeout(this.timer);

    this.state.currentQuestionIndex = nextIndex;
    this.state.status = 'QUESTION';
    this.state.currentAnswers.clear();
    this.state.questionStartPerf = performance.now();

    const q = this.questions[nextIndex];

    this.timer = setTimeout(() => {
      const summary = this.finishCurrentQuestion();
      if (onTimeUpCallback) onTimeUpCallback(summary);
    }, GAME_CONFIG.TIME_LIMIT_MS);

    return {
      questionNumber: nextIndex + 1,
      totalQuestions: this.questions.length,
      timeLimitMs: GAME_CONFIG.TIME_LIMIT_MS,
      imageUrl: q.imageUrl || null,
      hint: q.hint || '',
      question: q.question,
      options: q.options
    };
  }

  submitAnswer(playerId, answer) {
    if (this.state.status !== 'QUESTION') return { accepted: false, reason: 'OUT_OF_PHASE' };
    if (!this.state.players.has(playerId)) return { accepted: false, reason: 'PLAYER_NOT_FOUND' };
    if (!GAME_CONFIG.VALID_OPTIONS.includes(answer)) return { accepted: false, reason: 'INVALID_OPTION' };
    if (this.state.currentAnswers.has(playerId)) return { accepted: false, reason: 'ALREADY_SUBMITTED' };

    const elapsedMs = Math.round(performance.now() - this.state.questionStartPerf);
    if (elapsedMs < 0 || elapsedMs > GAME_CONFIG.TIME_LIMIT_MS) {
      return { accepted: false, reason: 'TIME_EXPIRED' };
    }

    this.state.currentAnswers.set(playerId, { answer, responseTimeMs: elapsedMs });

    return {
      accepted: true,
      responseTimeMs: elapsedMs,
      totalAnswered: this.state.currentAnswers.size
    };
  }

  finishCurrentQuestion() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    this.state.status = 'RESULT';
    const currentQ = this.questions[this.state.currentQuestionIndex];
    const correctOption = currentQ.correct;
    const optionCounts = { A: 0, B: 0, C: 0, D: 0 };
    const playerResults = new Map();

    for (const [playerId, player] of this.state.players.entries()) {
      const submission = this.state.currentAnswers.get(playerId);

      if (submission) {
        optionCounts[submission.answer]++;
        const isCorrect = submission.answer === correctOption;

        if (isCorrect) {
          player.score += GAME_CONFIG.POINTS_CORRECT;
          player.totalCorrectTimeMs += submission.responseTimeMs;
          player.correctCount += 1;
          playerResults.set(playerId, {
            status: 'CORRECT',
            pointsEarned: GAME_CONFIG.POINTS_CORRECT,
            responseTimeMs: submission.responseTimeMs,
            totalScore: player.score,
            totalCorrectTimeMs: player.totalCorrectTimeMs
          });
        } else {
          playerResults.set(playerId, {
            status: 'WRONG',
            pointsEarned: GAME_CONFIG.POINTS_WRONG,
            responseTimeMs: submission.responseTimeMs,
            totalScore: player.score,
            totalCorrectTimeMs: player.totalCorrectTimeMs
          });
        }
      } else {
        playerResults.set(playerId, {
          status: 'SKIPPED',
          pointsEarned: GAME_CONFIG.POINTS_WRONG,
          responseTimeMs: null,
          totalScore: player.score,
          totalCorrectTimeMs: player.totalCorrectTimeMs
        });
      }
    }

    return {
      questionNumber: this.state.currentQuestionIndex + 1,
      totalQuestions: this.questions.length,
      correctOption,
      optionCounts,
      playerResults,
      leaderboard: this.getLeaderboard(),
      isLastQuestion: this.state.currentQuestionIndex === this.questions.length - 1
    };
  }

  // Xếp hạng: Tổng điểm giảm dần -> Tổng thời gian trả lời đúng tăng dần (có đồng hạng)
  getLeaderboard() {
    const list = Array.from(this.state.players.values());

    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.totalCorrectTimeMs - b.totalCorrectTimeMs;
    });

    let currentRank = 1;
    return list.map((player, index) => {
      if (index > 0) {
        const prev = list[index - 1];
        const isTie =
          player.score === prev.score &&
          player.totalCorrectTimeMs === prev.totalCorrectTimeMs;
        if (!isTie) currentRank = index + 1;
      }

      return {
        rank: currentRank,
        playerId: player.playerId,
        name: player.name,
        score: player.score,
        correctCount: player.correctCount,
        totalCorrectTimeMs: player.totalCorrectTimeMs,
        formattedTime: `${(player.totalCorrectTimeMs / 1000).toFixed(3)}s`
      };
    });
  }

  getPlayerList() {
    return Array.from(this.state.players.values()).map((p) => ({
      playerId: p.playerId,
      name: p.name,
      connected: p.connected
    }));
  }
}

const game = new GameManager();

// ==========================================
// LUỒNG SOCKET.IO THỜI GIAN THỰC
// ==========================================
io.on('connection', (socket) => {
  socket.on('admin:join', () => {
    socket.join('admin-room');
    socket.emit('admin:sync', {
      status: game.state.status,
      totalQuestions: game.questions.length,
      players: game.getPlayerList(),
      leaderboard: game.getLeaderboard()
    });
  });

  socket.on('admin:nextQuestion', () => {
    const questionPayload = game.startNextQuestion((summary) => {
      io.to('admin-room').emit('admin:questionEnded', {
        questionNumber: summary.questionNumber,
        totalQuestions: summary.totalQuestions,
        correctOption: summary.correctOption,
        optionCounts: summary.optionCounts,
        leaderboard: summary.leaderboard,
        isLastQuestion: summary.isLastQuestion
      });

      for (const [playerId, result] of summary.playerResults.entries()) {
        const player = game.state.players.get(playerId);
        if (player && player.connected) {
          io.to(player.socketId).emit('player:questionResult', {
            correctOption: summary.correctOption,
            ...result
          });
        }
      }
    });

    if (questionPayload) {
      io.emit('game:newQuestion', questionPayload);
    } else {
      io.emit('game:finalLeaderboard', game.getLeaderboard());
    }
  });

  socket.on('admin:finishGame', () => {
    game.state.status = 'FINAL';
    io.emit('game:finalLeaderboard', game.getLeaderboard());
  });

  socket.on('admin:resetGame', () => {
    game.resetGame();
    io.emit('game:reset');
    io.to('admin-room').emit('admin:sync', {
      status: game.state.status,
      totalQuestions: game.questions.length,
      players: [],
      leaderboard: []
    });
  });

  socket.on('player:join', ({ playerId, name }) => {
    const player = game.joinPlayer(playerId, name, socket.id);
    socket.emit('player:joined', {
      playerId: player.playerId,
      name: player.name,
      score: player.score,
      status: game.state.status
    });
    io.to('admin-room').emit('admin:playersUpdated', game.getPlayerList());
  });

  socket.on('player:submitAnswer', ({ playerId, answer }) => {
    const ack = game.submitAnswer(playerId, answer);
    socket.emit('player:answerAck', ack);

    if (ack.accepted) {
      io.to('admin-room').emit('admin:answerProgress', {
        answered: ack.totalAnswered,
        totalPlayers: game.state.players.size
      });
    }
  });

  socket.on('disconnect', () => {
    game.markDisconnected(socket.id);
    io.to('admin-room').emit('admin:playersUpdated', game.getPlayerList());
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server chạy tại: http://localhost:${PORT}`);
  console.log(`Trang MC / Quản trị: http://localhost:${PORT}/admin.html`);
});
