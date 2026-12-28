const { getModels } = require('../config/db');
const Session = require('../models/Session');

const avgScoreFromCard = (card) => {
  if (!card) return null;
  const vals = [card.problemSolving, card.codeQuality, card.communication, card.complexity]
    .map((n) => Number(n || 0))
    .filter((v) => v > 0);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
};

// GET /api/dashboard/summary — real analytics & candidates list from MongoDB
const getDashboardSummary = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const userId = req.user._id;

    const rooms = await Room.find({
      $or: [{ host: userId }, { 'participants.user': userId }],
    })
      .sort({ lastActivityAt: -1 })
      .populate('host', 'name email avatarColor');

    let archivedSessions = [];
    try {
      archivedSessions = await Session.find({ hostId: userId }).sort({ endedAt: -1 }).limit(100);
    } catch {
      archivedSessions = [];
    }

    const totalInterviews = rooms.length;
    const completedInterviews = rooms.filter((r) => r.status === 'ended').length;
    const activeInterviews = rooms.filter((r) => r.status !== 'ended').length;
    const totalSnapshots = rooms.reduce((sum, r) => sum + (r.snapshots?.length || 0), 0);
    const totalExecutions = rooms.reduce((sum, r) => sum + (r.executions?.length || 0), 0);

    // Real average coding score across rated rooms/scorecards
    const scores = rooms
      .map((r) => avgScoreFromCard(r.scorecard))
      .filter((s) => s !== null);
    const avgCodingScore = scores.length
      ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
      : null;

    // Language breakdown
    const langCounts = {};
    rooms.forEach((r) => {
      const k = r.language || 'javascript';
      langCounts[k] = (langCounts[k] || 0) + 1;
    });
    const languageBreakdown = Object.entries(langCounts)
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);

    // Unique candidates list derived from real room participants
    const candidateMap = new Map();
    rooms.forEach((r) => {
      const rScore = avgScoreFromCard(r.scorecard);
      const rec = r.scorecard?.recommendation || 'pending';
      (r.participants || []).forEach((p) => {
        if (p.user && String(p.user) === String(userId) && r.participants.length > 1) return;
        const key = (p.email || p.name || '').toLowerCase().trim();
        if (!key) return;
        const existing = candidateMap.get(key) || {
          name: p.name || 'Candidate',
          email: p.email || '',
          role: p.role || 'candidate',
          avatarColor: p.avatarColor || '#22d3ee',
          sessions: 0,
          lastActive: r.lastActivityAt || r.createdAt,
          lastRoomId: r.roomId,
          lastRoomTitle: r.title,
          scores: [],
          recommendation: 'pending',
        };
        existing.sessions += 1;
        if (rScore !== null) existing.scores.push(rScore);
        if (rec && rec !== 'pending') existing.recommendation = rec;
        if (new Date(r.lastActivityAt || 0) > new Date(existing.lastActive || 0)) {
          existing.lastActive = r.lastActivityAt;
          existing.lastRoomId = r.roomId;
          existing.lastRoomTitle = r.title;
        }
        candidateMap.set(key, existing);
      });
    });

    const candidates = Array.from(candidateMap.values())
      .map((c) => ({
        name: c.name,
        email: c.email,
        role: c.role,
        avatarColor: c.avatarColor,
        sessions: c.sessions,
        lastActive: c.lastActive,
        lastRoomId: c.lastRoomId,
        lastRoomTitle: c.lastRoomTitle,
        avgScore: c.scores.length
          ? Number((c.scores.reduce((a, b) => a + b, 0) / c.scores.length).toFixed(1))
          : null,
        recommendation: c.recommendation,
      }))
      .sort((a, b) => new Date(b.lastActive || 0) - new Date(a.lastActive || 0));

    // Recent real activities
    const recentActivities = rooms.slice(0, 8).map((r) => ({
      id: r.roomId,
      roomId: r.roomId,
      title: r.title,
      language: r.language,
      status: r.status || 'active',
      timestamp: r.lastActivityAt || r.createdAt,
      participantCount: r.participants?.length || 0,
      executionCount: r.executions?.length || 0,
    }));

    res.status(200).json({
      stats: {
        totalInterviews,
        completedInterviews,
        activeInterviews,
        totalSnapshots,
        totalExecutions,
        archivedSessions: archivedSessions.length,
        avgCodingScore,
      },
      languageBreakdown,
      candidates,
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };
