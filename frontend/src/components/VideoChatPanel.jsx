import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  X,
  MessageSquare,
  Users,
  Volume2,
  MonitorUp,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const RemoteVideoTile = ({ peer }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && peer.stream) {
      videoRef.current.srcObject = peer.stream;
    }
  }, [peer.stream]);

  return (
    <div className="video-tile">
      {peer.stream ? (
        <video ref={videoRef} autoPlay playsInline className="video-el" />
      ) : (
        <div className="video-avatar-fallback">
          <span
            className="avatar"
            style={{
              backgroundColor: peer.color || '#a78bfa',
              width: 44,
              height: 44,
              fontSize: 16,
              border: 'none',
            }}
          >
            {(peer.name || 'G').slice(0, 2).toUpperCase()}
          </span>
        </div>
      )}
      <div className="video-tile-overlay">
        <span>{peer.name || 'Guest'}</span>
        <Volume2 size={11} />
      </div>
    </div>
  );
};

const VideoChatPanel = ({
  socket,
  roomId,
  currentUser,
  participantCount = 1,
  onClose,
  onOpenChat,
}) => {
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const pcsRef = useRef({}); // socketId -> RTCPeerConnection

  const [hasMedia, setHasMedia] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [peers, setPeers] = useState({}); // socketId -> { name, color, stream }

  useEffect(() => {
    if (!socket || !roomId) return;
    let mounted = true;

    const createPC = (remoteSocketId, name, color) => {
      if (pcsRef.current[remoteSocketId]) return pcsRef.current[remoteSocketId];
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcsRef.current[remoteSocketId] = pc;

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('video-ice', { to: remoteSocketId, candidate: e.candidate });
        }
      };

      pc.ontrack = (e) => {
        const [stream] = e.streams;
        setPeers((prev) => ({
          ...prev,
          [remoteSocketId]: {
            name: name || prev[remoteSocketId]?.name || 'Guest',
            color: color || prev[remoteSocketId]?.color || '#a78bfa',
            stream,
          },
        }));
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          delete pcsRef.current[remoteSocketId];
        }
      };

      return pc;
    };

    const handlePeerJoined = async ({ socketId, name, color }) => {
      try {
        const pc = createPC(socketId, name, color);
        setPeers((prev) => ({
          ...prev,
          [socketId]: { name, color, stream: prev[socketId]?.stream || null },
        }));
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('video-offer', { to: socketId, offer });
      } catch (err) {
        console.warn('Video offer failed:', err.message);
      }
    };

    const handleOffer = async ({ from, offer, name, color }) => {
      try {
        const pc = createPC(from, name, color);
        setPeers((prev) => ({
          ...prev,
          [from]: { name, color, stream: prev[from]?.stream || null },
        }));
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('video-answer', { to: from, answer });
      } catch (err) {
        console.warn('Video answer failed:', err.message);
      }
    };

    const handleAnswer = async ({ from, answer }) => {
      const pc = pcsRef.current[from];
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      } catch (err) {
        console.warn('Set remote answer failed:', err.message);
      }
    };

    const handleIce = async ({ from, candidate }) => {
      const pc = pcsRef.current[from];
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.warn('Add ICE candidate failed:', err.message);
      }
    };

    const handlePeerLeft = ({ socketId }) => {
      if (pcsRef.current[socketId]) {
        pcsRef.current[socketId].close();
        delete pcsRef.current[socketId];
      }
      setPeers((prev) => {
        const next = { ...prev };
        delete next[socketId];
        return next;
      });
    };

    socket.on('video-peer-joined', handlePeerJoined);
    socket.on('video-offer', handleOffer);
    socket.on('video-answer', handleAnswer);
    socket.on('video-ice', handleIce);
    socket.on('video-peer-left', handlePeerLeft);

    const startMedia = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera/mic not supported in this browser.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setHasMedia(true);
      } catch {
        setHasMedia(false);
        setCamOn(false);
        toast('Camera/mic unavailable — joined Video panel in avatar mode.', { icon: '🎙️' });
      }
      socket.emit('video-join', { roomId });
    };

    startMedia();

    return () => {
      mounted = false;
      socket.emit('video-leave', { roomId });
      socket.off('video-peer-joined', handlePeerJoined);
      socket.off('video-offer', handleOffer);
      socket.off('video-answer', handleAnswer);
      socket.off('video-ice', handleIce);
      socket.off('video-peer-left', handlePeerLeft);

      Object.values(pcsRef.current).forEach((pc) => pc.close());
      pcsRef.current = {};

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
    };
  }, [socket, roomId]);

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleScreenShare = async () => {
    if (sharing) {
      // Restore camera track
      const camTrack = localStreamRef.current?.getVideoTracks()[0];
      Object.values(pcsRef.current).forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender && camTrack) sender.replaceTrack(camTrack);
      });
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setSharing(false);
      toast('Stopped screen sharing');
      return;
    }

    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        toast.error('Screen sharing is not supported in this browser.');
        return;
      }
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];
      Object.values(pcsRef.current).forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) sender.replaceTrack(screenTrack);
      });
      if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
      setSharing(true);
      toast.success('Screen sharing started!');

      screenTrack.onended = () => {
        const camTrack = localStreamRef.current?.getVideoTracks()[0];
        Object.values(pcsRef.current).forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
          if (sender && camTrack) sender.replaceTrack(camTrack);
        });
        if (localVideoRef.current && localStreamRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
        setSharing(false);
      };
    } catch {
      toast('Screen share cancelled');
    }
  };

  const peerList = Object.entries(peers);

  return (
    <div className="video-float-card" role="region" aria-label="Video chat">
      <div className="video-float-header">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="live-dot" />
          Video chat
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          style={{ width: 22, height: 22, padding: 0 }}
          onClick={onClose}
          title="Close video chat"
        >
          <X size={13} />
        </button>
      </div>

      <div className="video-tiles-grid">
        {/* Local User Tile */}
        <div className="video-tile">
          {hasMedia && camOn ? (
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="video-el mirrored"
            />
          ) : (
            <div className="video-avatar-fallback">
              <span
                className="avatar"
                style={{
                  backgroundColor: currentUser?.avatarColor || '#10b981',
                  width: 44,
                  height: 44,
                  fontSize: 16,
                  border: 'none',
                }}
              >
                {(currentUser?.name || 'Y').slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          <div className="video-tile-overlay">
            <span>{currentUser?.name?.split(' ')[0] || 'You'}</span>
            {micOn ? <Volume2 size={11} /> : <MicOff size={11} color="#f87171" />}
          </div>
        </div>

        {/* Remote Video Peers */}
        {peerList.length > 0 ? (
          peerList.map(([id, peer]) => <RemoteVideoTile key={id} peer={peer} />)
        ) : (
          <div className="video-tile waiting">
            <span style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: 8 }}>
              Waiting for peer video...
            </span>
          </div>
        )}
      </div>

      <div className="video-controls-bar" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <button
          type="button"
          className={`video-ctrl-btn ${!micOn ? 'off' : ''}`}
          onClick={toggleMic}
          title={micOn ? 'Mute mic' : 'Unmute mic'}
        >
          {micOn ? <Mic size={14} /> : <MicOff size={14} />}
          <span>{micOn ? 'Mute' : 'Muted'}</span>
        </button>

        <button
          type="button"
          className={`video-ctrl-btn ${!camOn ? 'off' : ''}`}
          onClick={toggleCam}
          title={camOn ? 'Turn camera off' : 'Turn camera on'}
        >
          {camOn ? <Video size={14} /> : <VideoOff size={14} />}
          <span>Cam</span>
        </button>

        <button
          type="button"
          className={`video-ctrl-btn ${sharing ? 'off' : ''}`}
          onClick={toggleScreenShare}
          title={sharing ? 'Stop screen share' : 'Share screen'}
        >
          <MonitorUp size={14} />
          <span>{sharing ? 'Stop' : 'Share'}</span>
        </button>

        <button
          type="button"
          className="video-ctrl-btn"
          onClick={onOpenChat}
          title="Open chat panel"
        >
          <MessageSquare size={14} />
          <span>Chat</span>
        </button>

        <div className="video-ctrl-btn" style={{ cursor: 'default' }} title="Participants in room">
          <Users size={14} />
          <span>{participantCount}</span>
        </div>
      </div>
    </div>
  );
};

export default VideoChatPanel;
