import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileBarChart2, Download, ExternalLink, Clock, Users, Bookmark, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { LANGUAGES, formatRelativeTime } from '../utils/languages';
import { openPrintablePDFReport } from '../utils/pdfReport';

const ReportsPage = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/rooms')
      .then(({ data }) => {
        if (active) setRooms(data.rooms || []);
      })
      .catch(() => toast.error('Could not load interview reports.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadReport = async (roomId) => {
    setDownloadingId(roomId);
    try {
      const { data } = await api.get(`/rooms/${roomId}`);
      const r = data.room;
      const langName = LANGUAGES[r.language]?.name || r.language;
      const sc = r.scorecard || {};
      const report = `# ${r.title}
- **Room ID:** #${r.roomId}
- **Language:** ${langName}
- **Participants:** ${(r.participants || []).map((p) => p.name).join(', ') || '—'}
- **Exported:** ${new Date().toLocaleString()}

## Shared Problem Notes
${r.notes || '_No notes recorded._'}

## Final Code (${langName})
\`\`\`${r.language}
${r.code || ''}
\`\`\`

## Interviewer Evaluation Scorecard
- **Problem Solving:** ${sc.problemSolving || 0}/5
- **Code Quality:** ${sc.codeQuality || 0}/5
- **Communication:** ${sc.communication || 0}/5
- **Time & Space Complexity:** ${sc.complexity || 0}/5
- **Recommendation:** ${sc.recommendation || 'pending'}
- **Summary:** ${sc.summary || '_No feedback summary recorded._'}

## Snapshots Saved: ${(r.snapshots || []).length}
`;
      const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codemate360-report-${r.roomId}.md`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded report for #${r.roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not export report.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
              <FileBarChart2 size={12} /> Session Reports
            </span>
            <h1 className="cm-page-title">Performance Reports</h1>
            <p className="cm-page-subtitle">
              Download Markdown interview reports built from real saved rooms, code, notes, and scorecards.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="card empty-state">
            <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto 12px' }} />
            <p>Loading reports...</p>
          </div>
        ) : rooms.length === 0 ? (
          <div className="card empty-state">
            <FileBarChart2 size={32} color="#64748b" style={{ margin: '0 auto' }} />
            <h3>No session reports yet</h3>
            <p>Conduct an interview room and your downloadable report will appear here automatically.</p>
          </div>
        ) : (
          <div className="sessions-grid animate-fade-up animate-delay-1">
            {rooms.map((room) => {
              const langMeta = LANGUAGES[room.language] || LANGUAGES.javascript;
              return (
                <article key={room.roomId} className="card session-card">
                  <div
                    className="session-card-accent"
                    style={{ background: 'var(--accent-gradient)' }}
                  />
                  <div className="session-card-top">
                    <div>
                      <div className="session-title">{room.title}</div>
                      <div className="session-code">#{room.roomId}</div>
                    </div>
                    <span className="badge badge-success">{langMeta.name}</span>
                  </div>

                  <div className="session-meta">
                    <span>
                      <Users size={13} /> {room.participantCount} member{room.participantCount === 1 ? '' : 's'}
                    </span>
                    <span>
                      <Bookmark size={13} /> {room.snapshotCount} snapshot{room.snapshotCount === 1 ? '' : 's'}
                    </span>
                    <span>
                      <Clock size={13} /> {formatRelativeTime(room.lastActivityAt)}
                    </span>
                  </div>

                  <div className="session-actions">
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={downloadingId === room.roomId}
                        onClick={async () => {
                          try {
                            const { data } = await api.get(`/rooms/${room.roomId}`);
                            const r = data.room;
                            const ok = openPrintablePDFReport({
                              title: r.title,
                              roomId: r.roomId,
                              languageName: LANGUAGES[r.language]?.name || r.language,
                              status: r.status,
                              participants: r.participants || [],
                              notes: r.notes || '',
                              code: r.code || '',
                              scorecard: r.scorecard || {},
                              messages: r.messages || [],
                              snapshots: r.snapshots || [],
                            });
                            if (!ok) toast.error('Allow pop-ups to print/save PDF.');
                          } catch {
                            toast.error('Could not generate PDF report.');
                          }
                        }}
                      >
                        <Printer size={13} /> PDF
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={downloadingId === room.roomId}
                        onClick={() => handleDownloadReport(room.roomId)}
                      >
                        {downloadingId === room.roomId ? (
                          <span className="spinner" />
                        ) : (
                          <Download size={13} />
                        )}
                        .md
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/room/${room.roomId}`)}
                    >
                      <ExternalLink size={13} /> Open
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </AppLayout>
  );
};

export default ReportsPage;
